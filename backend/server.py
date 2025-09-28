from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List
from models import Transaction, TransactionCreate, TransactionInDB, Category, Statistics, CategoryTotal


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

# Predefined categories
CATEGORIES = {
    "income": [
        {"id": "salary", "name": "Salary", "type": "income", "color": "#FFD1C7"},
        {"id": "freelance", "name": "Freelance", "type": "income", "color": "#E6E6FA"},
        {"id": "investment", "name": "Investment", "type": "income", "color": "#E0FFFF"},
        {"id": "other-income", "name": "Other Income", "type": "income", "color": "#FFB3BA"}
    ],
    "expense": [
        {"id": "food", "name": "Food", "type": "expense", "color": "#FFE5D4"},
        {"id": "transport", "name": "Transport", "type": "expense", "color": "#D8BFD8"},
        {"id": "bills", "name": "Bills", "type": "expense", "color": "#F0FFF0"},
        {"id": "entertainment", "name": "Entertainment", "type": "expense", "color": "#FFD1C7"},
        {"id": "shopping", "name": "Shopping", "type": "expense", "color": "#E6E6FA"},
        {"id": "healthcare", "name": "Healthcare", "type": "expense", "color": "#E0FFFF"},
        {"id": "other-expense", "name": "Other Expense", "type": "expense", "color": "#FFB3BA"}
    ]
}

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Budget Planner API"}

# Categories endpoints
@api_router.get("/categories", response_model=dict)
async def get_categories():
    return CATEGORIES

# Transaction endpoints
@api_router.get("/transactions", response_model=List[Transaction])
async def get_transactions():
    try:
        transactions = await db.transactions.find().to_list(1000)
        return [Transaction(**{k: v for k, v in transaction.items() if k != "_id"}) for transaction in transactions]
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to fetch transactions")

@api_router.post("/transactions", response_model=Transaction)
async def create_transaction(transaction: TransactionCreate):
    try:
        # Create transaction with ID and timestamp
        transaction_in_db = TransactionInDB(**transaction.dict())
        transaction_dict = transaction_in_db.dict()
        
        # Insert into MongoDB
        result = await db.transactions.insert_one(transaction_dict)
        
        if result.inserted_id:
            # Return transaction without DB-specific fields
            return Transaction(**{k: v for k, v in transaction_dict.items() if k not in ["created_at"]})
        else:
            raise HTTPException(status_code=500, detail="Failed to create transaction")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create transaction: {str(e)}")

@api_router.delete("/transactions/{transaction_id}")
async def delete_transaction(transaction_id: str):
    try:
        result = await db.transactions.delete_one({"id": transaction_id})
        
        if result.deleted_count == 1:
            return {"message": "Transaction deleted successfully"}
        else:
            raise HTTPException(status_code=404, detail="Transaction not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete transaction: {str(e)}")

# Statistics endpoint
@api_router.get("/statistics", response_model=Statistics)
async def get_statistics():
    try:
        transactions = await db.transactions.find().to_list(1000)
        
        if not transactions:
            return Statistics(
                total_income=0,
                total_expenses=0,
                balance=0,
                income_categories=[],
                expense_categories=[],
                transaction_count=0
            )
        
        # Calculate totals
        income_transactions = [t for t in transactions if t["type"] == "income"]
        expense_transactions = [t for t in transactions if t["type"] == "expense"]
        
        total_income = sum(t["amount"] for t in income_transactions)
        total_expenses = sum(t["amount"] for t in expense_transactions)
        balance = total_income - total_expenses
        
        # Calculate category totals
        def calculate_category_totals(transactions, transaction_type):
            category_totals = {}
            for t in transactions:
                cat_id = t["category"]
                if cat_id not in category_totals:
                    category_totals[cat_id] = 0
                category_totals[cat_id] += t["amount"]
            
            # Convert to CategoryTotal objects
            result = []
            total_amount = sum(category_totals.values())
            
            for cat_id, amount in category_totals.items():
                # Find category info
                category_info = None
                for cat in CATEGORIES[transaction_type]:
                    if cat["id"] == cat_id:
                        category_info = cat
                        break
                
                if category_info:
                    percentage = (amount / total_amount * 100) if total_amount > 0 else 0
                    result.append(CategoryTotal(
                        id=cat_id,
                        name=category_info["name"],
                        color=category_info["color"],
                        total=amount,
                        percentage=percentage
                    ))
            
            return sorted(result, key=lambda x: x.total, reverse=True)
        
        income_categories = calculate_category_totals(income_transactions, "income")
        expense_categories = calculate_category_totals(expense_transactions, "expense")
        
        return Statistics(
            total_income=total_income,
            total_expenses=total_expenses,
            balance=balance,
            income_categories=income_categories,
            expense_categories=expense_categories,
            transaction_count=len(transactions)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get statistics: {str(e)}")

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
