<<<<<<< HEAD
# AI-Powered Interactive Resume & Portfolio Assistant

A generic, LLM-powered web app: upload any candidate's resume PDF, and it
dynamically builds a structured profile and a grounded chatbot that answers
recruiter questions using only that resume — nothing hardcoded, nothing
invented.

## Architecture

```
User uploads PDF  →  backend extracts text (pypdf)
                   →  LLM structures it into a CandidateProfile (Pydantic)
                   →  profile stored in a new, isolated session
                   →  frontend displays the profile (Portfolio page)
                   →  user asks a question in the chat
                   →  backend builds a grounded prompt (profile + recent
                      history + question) and streams the LLM's answer
                      back over SSE, token by token
```

```
backend/
  main.py                   FastAPI app, CORS, route registration
  llm_client.py             builds the Groq client from GROQ_API_KEY
  routes/
    upload.py                POST /upload
    chat.py                   POST /chat (streaming), POST /chat/clear
    profile.py                 GET /profile/{session_id}
  services/
    pdf_extractor.py          PDF -> raw text (pypdf)
    profile_extractor.py      raw text -> validated CandidateProfile (LLM)
    chatbot.py                grounded prompt + streaming answer (LLM)
    context_manager.py        in-memory session store (profile + history)
  schemas/
    resume.py                  CandidateProfile / Experience / Project models
    chat.py                     request/response models
  prompts/
    system_prompts.py          the two system prompts, kept out of the code

frontend/
  src/
    pages/            Landing.tsx, Portfolio.tsx, Chat.tsx
    components/       UploadBox, ProfileSections, ChatPanel, FloatingChatButton
    services/api.ts   fetch calls to the backend, incl. the SSE stream reader
    context/          SessionContext — holds session_id + profile client-side
```

**Session isolation:** every successful upload creates a brand-new
`session_id` server-side with its own profile and its own (empty) chat
history. The frontend overwrites its stored `session_id` on each upload, so
a new resume's data can never mix with a previous one's — there is nothing
to "clear" because nothing is reused.

**Context management:** the backend keeps the last 3 user/assistant turns
per session and includes them in the prompt, so a follow-up like "explain
the second one" resolves against what was just said.

**Streaming:** `/chat` returns `text/event-stream`; the frontend reads the
response body as a stream and appends each token to the chat bubble as it
arrives, instead of waiting for the full answer.

## Prerequisites

- Python 3.11+
- Node.js 18+
- A free Groq API key — console.groq.com → API Keys → Create API Key

## Running it locally

**Backend**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then paste your real GROQ_API_KEY into .env
uvicorn main:app --reload        # http://127.0.0.1:8000
```

**Frontend** (separate terminal)
```bash
cd frontend
npm install
cp .env.example .env             # defaults to http://127.0.0.1:8000, fine as-is
npm run dev                      # http://127.0.0.1:5173
```

Open `http://127.0.0.1:5173`, upload a resume PDF, and the portfolio +
chat flow follows automatically.

## What's been verified vs. what still needs your machine

This was built and tested in a cloud sandbox that is network-blocked from
reaching `api.groq.com` (confirmed directly — `curl` to it returns a
gateway 403 regardless of the key used). So everything **not** requiring a
live LLM call has been tested end-to-end here:

- PDF upload validation (rejects non-PDF files, empty files, oversized files)
- `pdf_extractor.py` actually extracting text from a real resume
- Session creation/lookup/404 handling, `/chat` rejecting an unknown session
- The full frontend build (`tsc` + `vite build`, zero errors)
- Every page rendered and screenshotted with Playwright: Landing (incl. the
  drag-and-drop error state), the Portfolio page with a full mock profile,
  the Chat page with suggested questions, and the chat's own error-handling
  path (confirmed a lingering empty bubble bug and fixed it)

**Needs a real run on your machine** (or anywhere that can reach Groq):
resume → structured profile extraction, and the actual grounded chat
answers/streaming/refusal behavior. Run the steps above with your key, try
both the provided resumes, and a few questions including one the resume
can't answer (e.g. "what's the candidate's salary expectation?") to confirm
the fixed refusal line appears. If anything errors, send me the terminal
output — the previous iteration of this project got debugged exactly that way.

## Known limitations (semester-project scope, by design)

- Sessions live in an in-memory Python dict — they reset when the backend
  restarts, and there's no multi-process/multi-worker sharing. Fine for a
  demo; would need Redis or a DB for anything beyond that.
- No retrieval/embeddings — the whole profile is passed directly in the
  prompt, as specified. Fine for one resume's worth of data; would need
  chunking + retrieval if profiles got much larger.
- No auth — anyone with the URL can upload and chat. Out of scope per the
  project brief.
=======
# AI_resume_parser_FOLIO
>>>>>>> bf95bf3a8bd49c90b63e882fb72fbab6d83a014f
