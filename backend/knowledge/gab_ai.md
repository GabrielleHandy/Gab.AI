# Project: GAB.OS / Gab.AI — Interactive AI Portfolio OS
- **Role:** Creator & Full-Stack AI Engineer
- **Tech Stack:** React 19, TypeScript, Vite, Python, FastAPI, Pydantic, Gemini 3.5 Flash Lite, `gemini-embedding-001`, Web Audio API, Web Speech API, pytest
- **Overview:** A Cyber-Chrome retro-futuristic desktop portfolio where an animated holographic AI assistant (`Gab.AI`) answers recruiter questions using Vector RAG and directly controls the desktop UI (`open_window`, `highlight_section`) through a shared React `useReducer` state machine.

## Architecture & Engineering Highlights
- **Vector RAG Pipeline:** Markdown documents in `backend/knowledge/*.md` are chunked by heading, batch-embedded at startup with `gemini-embedding-001` (768-dim), and ranked via pure-Python cosine similarity with automatic offline keyword+stopword fallback.
- **UI-Driving Structured Tool Calls:** FastAPI returns a strict Pydantic `AgentReply` (`reply`, `citations`, `ui_actions`) enforced via Gemini `response_schema`, which the React frontend dispatches straight into `windowReducer` so the same state machine powers both human clicks and AI actions.
- **Custom React Hooks & Polish:** Built custom hooks for frame-animated blinking/talking hologram states (`useAvatarFrame`) and zero-cost browser voice input (`useVoiceInput` via Web Speech API), plus a CRT glitch/typewriter boot sequence with synthesized Web Audio API sound effects.
- **Automated AI Evals:** Verified with `pytest` evals covering offline RAG retrieval, tool-calling/citation accuracy, hallucination refusal (fake NASA job), and adversarial prompt-injection resistance (4/4 passing).
