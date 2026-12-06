from fastapi import APIRouter, HTTPException

from services.context_manager import session_store

router = APIRouter()


@router.get("/profile/{session_id}")
async def get_profile(session_id: str):
    session = session_store.get(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found.")
    return {"session_id": session_id, "profile": session.profile.model_dump()}
