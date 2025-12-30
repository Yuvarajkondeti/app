from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ['JWT_SECRET']
EMERGENT_LLM_KEY = os.environ['EMERGENT_LLM_KEY']

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    created_at: str

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    user_id: str
    role: str
    content: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SendMessageRequest(BaseModel):
    session_id: str
    message: str

class MoodEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    mood: str
    note: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MoodEntryCreate(BaseModel):
    mood: str
    note: Optional[str] = None

class JournalEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class JournalEntryCreate(BaseModel):
    title: str
    content: str

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return user_id
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

@api_router.get("/")
async def root():
    return {"message": "Mental Health Chatbot API"}

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt())
    
    user = {
        "id": str(uuid.uuid4()),
        "email": user_data.email,
        "name": user_data.name,
        "password": hashed_password.decode('utf-8'),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user)
    
    token = jwt.encode(
        {"user_id": user["id"], "exp": datetime.now(timezone.utc) + timedelta(days=30)},
        JWT_SECRET,
        algorithm="HS256"
    )
    
    return {"token": token, "user": {"id": user["id"], "email": user["email"], "name": user["name"]}}

@api_router.post("/auth/login")
async def login(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not bcrypt.checkpw(login_data.password.encode('utf-8'), user["password"].encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = jwt.encode(
        {"user_id": user["id"], "exp": datetime.now(timezone.utc) + timedelta(days=30)},
        JWT_SECRET,
        algorithm="HS256"
    )
    
    return {"token": token, "user": {"id": user["id"], "email": user["email"], "name": user["name"]}}

@api_router.get("/auth/me")
async def get_me(user_id: str = Depends(get_current_user)):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@api_router.get("/chat/sessions", response_model=List[ChatSession])
async def get_sessions(user_id: str = Depends(get_current_user)):
    sessions = await db.chat_sessions.find({"user_id": user_id}, {"_id": 0}).sort("updated_at", -1).to_list(100)
    for session in sessions:
        if isinstance(session.get('created_at'), str):
            session['created_at'] = datetime.fromisoformat(session['created_at'])
        if isinstance(session.get('updated_at'), str):
            session['updated_at'] = datetime.fromisoformat(session['updated_at'])
    return sessions

@api_router.post("/chat/session")
async def create_session(user_id: str = Depends(get_current_user)):
    session = ChatSession(
        user_id=user_id,
        title="New Conversation"
    )
    
    session_dict = session.model_dump()
    session_dict['created_at'] = session_dict['created_at'].isoformat()
    session_dict['updated_at'] = session_dict['updated_at'].isoformat()
    
    await db.chat_sessions.insert_one(session_dict)
    return session

@api_router.get("/chat/session/{session_id}/messages", response_model=List[ChatMessage])
async def get_messages(session_id: str, user_id: str = Depends(get_current_user)):
    session = await db.chat_sessions.find_one({"id": session_id, "user_id": user_id}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    messages = await db.chat_messages.find({"session_id": session_id}, {"_id": 0}).sort("timestamp", 1).to_list(1000)
    for msg in messages:
        if isinstance(msg.get('timestamp'), str):
            msg['timestamp'] = datetime.fromisoformat(msg['timestamp'])
    return messages

@api_router.post("/chat/send")
async def send_message(request: SendMessageRequest, user_id: str = Depends(get_current_user)):
    session = await db.chat_sessions.find_one({"id": request.session_id, "user_id": user_id}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    user_message = ChatMessage(
        session_id=request.session_id,
        user_id=user_id,
        role="user",
        content=request.message
    )
    
    user_msg_dict = user_message.model_dump()
    user_msg_dict['timestamp'] = user_msg_dict['timestamp'].isoformat()
    await db.chat_messages.insert_one(user_msg_dict)
    
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=request.session_id,
        system_message="You are a compassionate mental health support assistant. Your role is to provide empathetic, non-judgmental support to individuals seeking mental health guidance. Listen actively, validate feelings, offer coping strategies, and encourage professional help when needed. Never provide medical diagnoses or replace professional mental health care. Always be supportive, understanding, and encouraging. If someone expresses thoughts of self-harm or suicide, provide crisis resources immediately."
    ).with_model("openai", "gpt-5.2")
    
    message = UserMessage(text=request.message)
    ai_response = await chat.send_message(message)
    
    ai_message = ChatMessage(
        session_id=request.session_id,
        user_id=user_id,
        role="assistant",
        content=ai_response
    )
    
    ai_msg_dict = ai_message.model_dump()
    ai_msg_dict['timestamp'] = ai_msg_dict['timestamp'].isoformat()
    await db.chat_messages.insert_one(ai_msg_dict)
    
    await db.chat_sessions.update_one(
        {"id": request.session_id},
        {"$set": {"updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    if session.get('title') == 'New Conversation' and request.message:
        title = request.message[:50] if len(request.message) > 50 else request.message
        await db.chat_sessions.update_one(
            {"id": request.session_id},
            {"$set": {"title": title}}
        )
    
    return {"user_message": user_message, "ai_message": ai_message}

@api_router.post("/mood/track", response_model=MoodEntry)
async def track_mood(entry: MoodEntryCreate, user_id: str = Depends(get_current_user)):
    mood_entry = MoodEntry(
        user_id=user_id,
        mood=entry.mood,
        note=entry.note
    )
    
    entry_dict = mood_entry.model_dump()
    entry_dict['timestamp'] = entry_dict['timestamp'].isoformat()
    
    await db.mood_entries.insert_one(entry_dict)
    return mood_entry

@api_router.get("/mood/history", response_model=List[MoodEntry])
async def get_mood_history(user_id: str = Depends(get_current_user)):
    entries = await db.mood_entries.find({"user_id": user_id}, {"_id": 0}).sort("timestamp", -1).to_list(1000)
    for entry in entries:
        if isinstance(entry.get('timestamp'), str):
            entry['timestamp'] = datetime.fromisoformat(entry['timestamp'])
    return entries

@api_router.post("/journal/create", response_model=JournalEntry)
async def create_journal(entry: JournalEntryCreate, user_id: str = Depends(get_current_user)):
    journal = JournalEntry(
        user_id=user_id,
        title=entry.title,
        content=entry.content
    )
    
    journal_dict = journal.model_dump()
    journal_dict['created_at'] = journal_dict['created_at'].isoformat()
    
    await db.journal_entries.insert_one(journal_dict)
    return journal

@api_router.get("/journal/list", response_model=List[JournalEntry])
async def get_journals(user_id: str = Depends(get_current_user)):
    journals = await db.journal_entries.find({"user_id": user_id}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for journal in journals:
        if isinstance(journal.get('created_at'), str):
            journal['created_at'] = datetime.fromisoformat(journal['created_at'])
    return journals

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()