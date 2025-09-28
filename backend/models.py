from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

# Transaction model
class TransactionBase(BaseModel):
    amount: float = Field(..., gt=0, description="Transaction amount must be greater than 0")
    category: str = Field(..., min_length=1, description="Category is required")
    type: str = Field(..., pattern="^(income|expense)$", description="Type must be income or expense")
    description: str = Field("", description="Optional description")
    date: str = Field(..., description="Date in YYYY-MM-DD format")

class TransactionCreate(TransactionBase):
    pass

class Transaction(TransactionBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))

class TransactionInDB(Transaction):
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Category model
class Category(BaseModel):
    id: str
    name: str
    type: str = Field(..., pattern="^(income|expense)$")
    color: str

# Statistics model
class CategoryTotal(BaseModel):
    id: str
    name: str
    color: str
    total: float
    percentage: float

class Statistics(BaseModel):
    total_income: float
    total_expenses: float
    balance: float
    income_categories: List[CategoryTotal]
    expense_categories: List[CategoryTotal]
    transaction_count: int