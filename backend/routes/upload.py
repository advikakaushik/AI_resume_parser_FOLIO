from fastapi import APIRouter, File, HTTPException, UploadFile

from llm_client import get_client_and_model
from schemas.chat import UploadResponse
from services.context_manager import session_store
from services.pdf_extractor import PdfExtractionError, extract_text_from_pdf
from services.profile_extractor import ProfileExtractionError, extract_profile

router = APIRouter()

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


@router.post("/upload", response_model=UploadResponse)
async def upload_resume(file: UploadFile = File(...)):
    if file.content_type not in ("application/pdf", "application/x-pdf"):
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(file_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="File is too large (max 10 MB).")

    try:
        resume_text = extract_text_from_pdf(file_bytes)
    except PdfExtractionError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    client, model = get_client_and_model()
    try:
        profile = extract_profile(resume_text, client, model)
    except ProfileExtractionError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        # Covers LLM API errors (auth, network, rate limit) without leaking
        # internals to the client.
        raise HTTPException(
            status_code=502, detail=f"The AI service could not process this resume: {exc}"
        ) from exc

    # A brand-new session every upload — this is what guarantees a new
    # resume's data can never mix with a previous one's.
    session = session_store.create_session(profile)

    return UploadResponse(session_id=session.session_id, profile=profile.model_dump())
