"""
backend/routes/chat.py — Chatbot Endpoint
B.L.A.S.T. System | SIP Analyzer
"""

import sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from fastapi import APIRouter, HTTPException
from backend.schemas import ChatRequest, ChatResponse, ChatMessage
from tools.ai_chatbot import chat

router = APIRouter(prefix="/api", tags=["Chat"])


@router.post("/chat", response_model=ChatResponse)
async def chatbot(request: ChatRequest):
    """
    SEBI-compliant AI chatbot powered by Groq Llama.
    LLM is called for every message.
    """
    try:
        history_dicts = [{"role": m.role, "content": m.content} for m in request.history]
        user_dict     = request.user_profile.model_dump() if request.user_profile else None

        reply, updated_history = chat(
            user_message = request.message,
            history      = history_dicts,
            user_profile = user_dict,
            top_fund     = request.top_fund
        )

        return ChatResponse(
            reply           = reply,
            updated_history = [ChatMessage(role=m["role"], content=m["content"]) for m in updated_history]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")
