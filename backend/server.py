from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, timezone
import jwt
import bcrypt


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()
SECRET_KEY = os.environ.get("JWT_SECRET", "your-secret-key-here")
ALGORITHM = "HS256"


# Define Models
class UserBase(BaseModel):
    email: EmailStr
    name: str
    department: str
    role: str = "staff"  # staff or admin

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class ShiftBase(BaseModel):
    date: str  # YYYY-MM-DD format
    start_time: str  # HH:MM format
    end_time: str  # HH:MM format
    department: str
    requirements: str
    pay_rate: float

class ShiftCreate(ShiftBase):
    pass

class Shift(ShiftBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    assigned_to: Optional[str] = None
    assigned_to_name: Optional[str] = None
    status: str = "available"  # available or taken
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# Helper functions
def verify_password(plain_password, hashed_password):
    # Convert string password to bytes if needed
    if isinstance(plain_password, str):
        plain_password = plain_password.encode('utf-8')
    if isinstance(hashed_password, str):
        hashed_password = hashed_password.encode('utf-8')
    
    # Truncate password to 72 bytes for bcrypt compatibility
    plain_password = plain_password[:72]
    
    return bcrypt.checkpw(plain_password, hashed_password)

def get_password_hash(password):
    # Convert to bytes and truncate to 72 bytes for bcrypt compatibility
    if isinstance(password, str):
        password = password.encode('utf-8')
    password = password[:72]
    
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password, salt).decode('utf-8')

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(days=7)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    
    user_doc = await db.users.find_one({"email": email})
    if user_doc is None:
        raise credentials_exception
    
    return User(**user_doc)

def prepare_for_mongo(data):
    """Convert datetime objects to ISO strings for MongoDB storage"""
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
    return data


# Authentication Routes
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Hash password
    hashed_password = get_password_hash(user_data.password)
    
    # Create user
    user_dict = user_data.dict()
    user_dict.pop("password")
    user_obj = User(**user_dict)
    
    # Store in DB
    user_doc = user_obj.dict()
    user_doc["password"] = hashed_password
    user_doc = prepare_for_mongo(user_doc)
    
    await db.users.insert_one(user_doc)
    
    # Create token
    access_token = create_access_token(data={"sub": user_obj.email})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_obj
    }

@api_router.post("/auth/login", response_model=Token)
async def login(user_credentials: UserLogin):
    # Find user
    user_doc = await db.users.find_one({"email": user_credentials.email})
    if not user_doc or not verify_password(user_credentials.password, user_doc["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    user_obj = User(**user_doc)
    
    # Create token
    access_token = create_access_token(data={"sub": user_obj.email})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_obj
    }


# Shift Management Routes
@api_router.post("/shifts", response_model=Shift)
async def create_shift(shift_data: ShiftCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can create shifts"
        )
    
    shift_obj = Shift(**shift_data.dict())
    shift_doc = prepare_for_mongo(shift_obj.dict())
    
    await db.shifts.insert_one(shift_doc)
    return shift_obj

@api_router.get("/shifts", response_model=List[Shift])
async def get_shifts(current_user: User = Depends(get_current_user)):
    shifts = await db.shifts.find().to_list(1000)
    return [Shift(**shift) for shift in shifts]

@api_router.get("/shifts/available", response_model=List[Shift])
async def get_available_shifts(current_user: User = Depends(get_current_user)):
    shifts = await db.shifts.find({"status": "available"}).to_list(1000)
    return [Shift(**shift) for shift in shifts]

@api_router.post("/shifts/{shift_id}/pickup")
async def pickup_shift(shift_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role != "staff":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only staff can pick up shifts"
        )
    
    # Check if shift exists and is available
    shift_doc = await db.shifts.find_one({"id": shift_id})
    if not shift_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shift not found"
        )
    
    if shift_doc["status"] != "available":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Shift is not available"
        )
    
    # Update shift
    await db.shifts.update_one(
        {"id": shift_id},
        {
            "$set": {
                "assigned_to": current_user.id,
                "assigned_to_name": current_user.name,
                "status": "taken"
            }
        }
    )
    
    return {"message": "Shift picked up successfully"}

@api_router.get("/my-shifts", response_model=List[Shift])
async def get_my_shifts(current_user: User = Depends(get_current_user)):
    shifts = await db.shifts.find({"assigned_to": current_user.id}).to_list(1000)
    return [Shift(**shift) for shift in shifts]

@api_router.delete("/shifts/{shift_id}")
async def delete_shift(shift_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can delete shifts"
        )
    
    result = await db.shifts.delete_one({"id": shift_id})
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shift not found"
        )
    
    return {"message": "Shift deleted successfully"}

@api_router.get("/")
async def root():
    return {"message": "Georgia Regional Hospital Shift Scheduler API"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()