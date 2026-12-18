"""FastAPI server for Gab.AI (GAB.OS)."""

from __future__ import annotations

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from gab_ai.agent import AgentReply, GabAIAgent
from gab_ai.rag import PortfolioRetriever

_origins = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if o.strip()
]

app = FastAPI(title="Gab.AI Portfolio Agent API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

retriever = PortfolioRetriever()
agent = GabAIAgent(retriever=retriever)


class ChatRequest(BaseModel):
    message: str
    ui_context: str = ""


@app.get("/api/health")
def health() -> dict[str, object]:
    return {
        "ok": True,
        "mode": "gemini" if agent.api_key else "local_fallback",
        "model": agent.model_name if agent.api_key else "grounded-local-dev",
        "chunks_indexed": len(retriever.chunks),
    }


@app.post("/api/chat", response_model=AgentReply)
def chat(req: ChatRequest) -> AgentReply:
    return agent.answer(req.message, ui_context=req.ui_context)
