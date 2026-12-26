# Arnav Tomar — Portfolio

React/Vite site with a Gemini chatbot served by FastAPI.

## Run locally

    cd backend && pip install -r requirements.txt
    cp .env.example .env            # add GEMINI_API_KEY
    uvicorn app.main:app --reload

    cd frontend && npm ci && npm run dev

## Deploy

| Where  | Variable         | Value                |
|--------|------------------|----------------------|
| Vercel | `VITE_API_URL`   | Render backend URL   |
| Render | `GEMINI_API_KEY` | your key             |
| Render | `GEMINI_MODEL`   | `gemini-3.8-flash`   |
| Render | `FRONTEND_URL`   | Vercel site URL      |

## Update content

- Projects: edit `frontend/src/data/projects.json`, then `python scripts/sync_projects.py`.
- Chatbot facts: `backend/app/data/knowledge/`.
- Resume: replace `frontend/public/Resume_Arnav.pdf`.

## Checks

    cd frontend && npm run lint && npm run build
    cd backend && pip install -r requirements-dev.txt && python -m pytest
    python scripts/sync_projects.py --check
