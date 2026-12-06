from pydantic import BaseModel


class ChatRequest(BaseModel):
    session_id: str
    question: str


class ChatMessage(BaseModel):
    role: str  # "user" | "assistant"
    content: str


class UploadResponse(BaseModel):
    session_id: str
    profile: dict
