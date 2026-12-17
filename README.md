# Gab.AI (`GAB.OS`) — 90s / Totally Spies AI Portfolio OS

An interactive 90s/Y2K retro desktop portfolio where **Gab.AI** (an AI agent powered by RAG + UI-driving multi-tool calling) interacts with icons, opens windows, highlights benchmark tables, and answers recruiter questions with grounded citations.

## Structure
- `frontend/` — React + TypeScript + Vite (`GAB.OS` boot screen, glossy retro desktop, `useReducer` window manager, animated `Gab.AI` assistant)
- `backend/` — Python FastAPI RAG + Gemini 2.5 Flash multi-tool calling server (with zero-key local fallback for instant dev testing)
- `backend/knowledge/` — Markdown knowledge base (FindBot benchmarks, AI Tutor, About/Resume placeholders)

## Quickstart

### 1. Start the Backend (Terminal 1)
```powershell
cd backend
uv sync
uv run uvicorn gab_ai.app:app --reload --port 8001
```
*(Optional: set `$env:GEMINI_API_KEY="your-key"` to switch from the local dev fallback to live Gemini 2.5 Flash!)*

### 2. Start the React Frontend (Terminal 2)
```powershell
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** and watch `GAB.OS` boot up!
