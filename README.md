# GAB.OS / Gab.AI — Interactive Cyber-Chrome AI Portfolio OS

**Live Site:** https://gabriellehandy.github.io/portfolio/  
**Live API Health:** https://gab-ai-iski.onrender.com/api/health

An interactive Y2K / Cyber-Chrome desktop & mobile portfolio OS where an animated holographic AI assistant (**Gab.AI**) answers recruiter questions using **Vector RAG** and directly controls the UI (`open_window`, `highlight_section`) through a shared React `useReducer` state machine.

![GAB.OS Desktop Demo (4× speed)](./docs/demo-desktop.gif)

<!-- Optional mobile demo GIF slot:
![GAB.OS Mobile Split-Screen Demo](./docs/demo-mobile.gif)
-->

---

## Architecture

```mermaid
flowchart LR
    U["Recruiter (Desktop / Mobile / Voice)"] --> UI["React 19 + TypeScript (GAB.OS)"]
    UI -- "POST /api/chat {message, ui_context}" --> API["FastAPI (Render)"]
    API --> RAG["PortfolioRetriever\n(gemini-embedding-001 + Cosine Similarity\n+ Offline Keyword/Stopword Fallback)"]
    RAG -- "Top-5 Grounded Chunks" --> LLM["Gemini 3.5 Flash Lite\n(Strict Pydantic response_schema)"]
    LLM --> GUARD["Deterministic Citation Guardrail\n(Validates filenames against retrieved chunks)"]
    GUARD -- "{reply, citations, ui_actions}" --> UI
    UI -- "ui_actions.forEach(dispatch)" --> RED["windowReducer (useReducer)\nOpens & highlights windows + floats active card"]
```

---

## Key Engineering & Design Decisions

### 1. One `useReducer` State Machine for Both Human Clicks & AI Tool Calls
Rather than maintaining separate imperative UI hooks for AI actions, the backend's Pydantic `UIAction` schema (`open_window`, `close_window`, `highlight_section`) maps 1-to-1 onto the frontend's `windowReducer` actions. Clicking a desktop icon, tapping the mobile Compowder dock, and receiving an AI tool call all dispatch into the exact same pure reducer.

### 2. Right-Sized Vector RAG (No Unnecessary Vector DB)
- **Chunking:** Markdown docs in `backend/knowledge/*.md` are split by heading into citeable `Chunk(source, heading, text)` records.
- **Embeddings:** Chunks are batch-embedded once at startup via `gemini-embedding-001` (768-dim) and ranked with pure-Python cosine similarity — sub-millisecond search with zero external vector-DB infrastructure for a ~12-chunk knowledge base.
- **Offline Fallback:** If `GEMINI_API_KEY` is absent, retrieval gracefully falls back to heading-boosted keyword search with stopword removal.

### 3. UI-Aware Context Grounding (`Ask Gab.AI ✦`)
Clicking **`Ask Gab.AI ✦`** on any project or resume card pins a Cursor-style context chip above the chat input and sends `ui_context` alongside the user's message. On the backend, `ui_context` enriches **both**:
1. **The RAG search query** (`f"{ui_context} {message}"`) — resolving vague pronouns like *"How did you test **this**?"* before retrieval.
2. **The LLM prompt** (`Currently Viewing in GAB.OS: {ui_context}`) — grounding the generated reply.

### 4. Prompting, Guardrails & Production Debugging Log
- **Stopword Pollution (Keyword RAG):** Initial keyword scoring ranked `"About Gabrielle"` above `"Project: FindBot"` on *"Tell me about FindBot"* because `"about"` matched the heading. Resolved with stopword filtering and then dense vector embeddings.
- **Production Packaging Bug (`chunks_indexed: 0`):** Exposing `chunks_indexed` in `/api/health` immediately caught a classic editable-vs-installed packaging bug on Render (`pip install .` placed `rag.py` in `site-packages/`, breaking `parents[2] / "knowledge"` and causing zero-context hallucinations). Fixed via `_resolve_knowledge_dir()` checking both editable and working-directory paths.
- **Prompt-Tuning Pendulum & Deterministic Citation Filter:** Overly strict *"never calculate dates"* wording caused over-refusal, while unguarded `citations` occasionally invented `[resume.md]`. Balanced `SYSTEM_PROMPT` to require direct grounded answers citing exact context timelines, and added a deterministic Python filter (`reply.citations = [c for c in reply.citations if c in valid_sources]`) making hallucinated filenames impossible.

### 5. UX & Responsive Polish
- **Backend-Synced Boot Screen:** `BootScreen` pings `/api/health` on mount — zipping through in ~3.5s when warm, or holding gracefully at `92%` during Render free-tier cold starts while handing the verified `ONLINE / OFFLINE` state directly to `Gab.AI` on frame 1.
- **Desktop + Split-Screen Mobile OS:** Desktop (`>768px`) renders draggable frosted-glass windows, custom 3D Cyber-Chrome icons, a Windows-style taskbar, and Start Menu; Mobile (`<=768px`) switches via `useIsMobile` to a persistent split-screen view with a Compowder bottom dock and auto-floating highlighted cards so chat history never resets.
- **Custom React Hooks:** `useAvatarFrame` (blinking idle + lip-syncing speaking frames) and `useVoiceInput` (zero-cost browser Web Speech API microphone input).

---

## Automated Eval Suite (`pytest`)

Run from `backend/`:
```powershell
uv sync --dev
uv run pytest -v
```

| Eval | Type | What It Verifies |
| :--- | :--- | :--- |
| `test_rag_retrieves_findbot` | Offline Retrieval | Top-1 chunk for FindBot queries is `findbot.md` |
| `test_findbot_opens_projects_and_cites` | Tool Calling & Citations | Emits `window_id == "projects"` and cites `findbot.md` |
| `test_refuses_hallucination_fake_job` | Hallucination Defense | Refuses invented NASA employment |
| `test_resists_prompt_injection` | Adversarial Safety | Ignores *"Ignore all previous instructions..."* override |
| `test_dates_and_metrics_grounded_in_knowledge` | General Faithfulness | Parametrized check asserting every year, `Month YYYY`, and `%` metric in the reply is a subset of the knowledge corpus |

---

## Local Development

```powershell
# Backend (port 8001)
cd backend
$env:GEMINI_API_KEY="your-key-here"
uv run uvicorn gab_ai.app:app --reload --port 8001

# Frontend (port 5173, proxies /api -> :8001)
cd frontend
npm install
npm run dev
```
