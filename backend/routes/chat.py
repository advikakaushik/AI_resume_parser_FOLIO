import json

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from llm_client import get_client_and_model
from schemas.chat import ChatRequest
from services.chatbot import stream_answer
from services.context_manager import session_store

router = APIRouter()


def _sse_event(data: dict) -> str:
    return f"data: {json.dumps(data)}\n\n"


@router.post("/chat")
async def chat(request: ChatRequest):
    session = session_store.get(request.session_id)
    if session is None:
        raise HTTPException(
            status_code=404,
            detail="Session not found. Upload a resume first (or it may have expired).",
        )
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    client, model = get_client_and_model()

    def event_generator():
        full_answer_parts: list[str] = []
        try:
            for token in stream_answer(
                client, model, session.profile, session.history, request.question
            ):
                full_answer_parts.append(token)
                yield _sse_event({"type": "token", "content": token})
        except Exception as exc:
            yield _sse_event({"type": "error", "content": f"The AI service failed: {exc}"})
            return

        full_answer = "".join(full_answer_parts)
        session.add_turn(request.question, full_answer)
        yield _sse_event({"type": "done"})

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.post("/chat/clear")
async def clear_chat(session_id: str):
    if session_store.get(session_id) is None:
        raise HTTPException(status_code=404, detail="Session not found.")
    session_store.clear(session_id)
    return {"status": "cleared"}
