from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import json
from reward_engine import RewardEngine


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Initialize reward engine
reward_engine = RewardEngine()

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class RecommendRequest(BaseModel):
    merchant: str
    amount: float
    category: Optional[str] = None
    userId: Optional[str] = None
    userCards: Optional[List[str]] = None
    pageTitle: Optional[str] = ''

class LinkAccountRequest(BaseModel):
    userId: str
    publicToken: Optional[str] = None
    accountType: str = 'lava_sandbox'

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "PROJECT_NAME Credit Card Advisor API"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Credit Card Recommendation Endpoints
@api_router.post("/recommend")
async def recommend_card(request: RecommendRequest):
    """
    Recommend best credit card for a transaction
    Returns: Best card recommendation with breakdown and all alternatives
    """
    try:
        recommendation = reward_engine.recommend_best_card(
            merchant=request.merchant,
            amount=request.amount,
            category=request.category,
            user_cards=request.userCards,
            page_title=request.pageTitle or ''
        )
        return recommendation
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/promos")
async def get_promos():
    """
    Get all active promotions and rotating categories
    Returns: Current quarter promos, rotating categories, and limited-time offers
    """
    return reward_engine.promos

@api_router.get("/cards")
async def get_all_cards():
    """
    Get all available credit cards
    Returns: List of all cards with reward structures
    """
    return reward_engine.cards

@api_router.post("/link/sandbox")
async def link_account_sandbox(request: LinkAccountRequest):
    """
    Mock Lava sandbox account linking
    In production, this would integrate with Lava API to link bank accounts
    and fetch actual credit cards
    
    For MVP: Returns mock cards that will be added to user's wallet
    """
    # TODO: Replace with actual Lava API integration
    # Steps for production:
    # 1. Exchange publicToken for access_token via Lava API
    # 2. Fetch linked credit cards from user's financial institution
    # 3. Store tokenized card metadata (no card numbers)
    # 4. Return linked cards
    
    # Mock response - simulate successful linking
    mock_linked_cards = [
        {
            "id": "card-001",
            "issuer": "Chase",
            "product": "Sapphire Reserve",
            "lastFour": "4242",
            "network": "Visa"
        },
        {
            "id": "card-003",
            "issuer": "Citi",
            "product": "Double Cash",
            "lastFour": "8888",
            "network": "Mastercard"
        }
    ]
    
    return {
        "success": True,
        "userId": request.userId,
        "accountType": request.accountType,
        "linkedCards": mock_linked_cards,
        "message": "Successfully linked cards via Lava sandbox (mocked)"
    }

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