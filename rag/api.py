import logging
import os
import secrets
from typing import Literal

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from main import ask

logger = logging.getLogger("uvicorn.error")

INTERNAL_KEY = os.environ["RAG_INTERNAL_KEY"] # refuse to start without it

app = FastAPI(title="T2C RAG service")

def check_key(x_internal_key: str = Header(default="")):
    if not secrets.compare_digest(x_internal_key.encode(), INTERNAL_KEY.encode()):
        raise HTTPException(status_code=401, detail="Not allowed")

class ChatRequest(BaseModel):
    question: str = Field(min_length=2, max_length=500)
    role: Literal["user", "inspector", "admin"]

class ChatResponse(BaseModel):
    answer: str
    sources: list[str]

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/chat", response_model=ChatResponse, dependencies=[Depends(check_key)])
def chat(body: ChatRequest):
    try:
        return ask(body.question, body.role)
    except Exception:
        logger.exception("RAG chain failed")
        raise HTTPException(status_code=503, detail="The assistant is unavailable right now")


