from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from routes import chat, profile, upload  # noqa: E402  (after load_dotenv)

app = FastAPI(title="AI-Powered Interactive Resume & Portfolio Assistant")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(chat.router)
app.include_router(profile.router)


@app.get("/")
def home():
    return {"message": "Resume & Portfolio Assistant API is running."}


@app.get("/health")
def health():
    return {"status": "ok"}
