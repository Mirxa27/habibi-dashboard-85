from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel


class Message(BaseModel):
    role: str  # user, assistant, system
    content: str
    created_at: Optional[str] = None


class Conversation(BaseModel):
    id: UUID
    user_id: UUID
    title: Optional[str] = None
    messages: List[Message]
    created_at: str
    updated_at: str
    
    class Config:
        from_attributes = True


class ConversationCreate(BaseModel):
    title: Optional[str] = None
    initial_message: str


class ConversationUpdate(BaseModel):
    title: Optional[str] = None


class MessageCreate(BaseModel):
    content: str


class SaraResponse(BaseModel):
    message: Message
    context: Optional[Dict[str, Any]] = None
    suggested_actions: Optional[List[str]] = None


class SaraContextQuery(BaseModel):
    user_id: UUID
    query: str
    context_type: Optional[str] = None  # property, booking, financial, etc.