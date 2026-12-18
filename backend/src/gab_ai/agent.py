"""Gab.AI Agent workbook: RAG Grounding + UI-Driving Tool Calls.

Lessons:
  - Agent Lesson 1: Grounded prompt assembly (`_build_context`) + Gemini 2.5 Flash structured output
  - Agent Lesson 2: Prompt-injection guardrails & automated hallucination evals
"""

from __future__ import annotations

import os
from typing import Literal

from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from gab_ai.rag import Chunk, PortfolioRetriever

WindowId = Literal["projects", "about", "resume", "contact"]


class UIAction(BaseModel):
    """A desktop UI action that Gab.AI dispatches to GAB.OS."""

    type: Literal["open_window", "close_window", "highlight_section"]
    window_id: WindowId
    section: str = Field(
        default="",
        description="Optional section/project id to highlight (e.g. 'findbot', 'gab_ai', 'wearit', 'cvs').",
    )


class AgentReply(BaseModel):
    """Structured response combining grounded text, citations, and desktop UI actions."""

    reply: str = Field(description="Friendly, concise answer in Gab.AI's 90s/Totally Spies assistant voice.")
    citations: list[str] = Field(default_factory=list, description="Source filenames used (e.g. ['findbot.md']).")
    ui_actions: list[UIAction] = Field(
        default_factory=list,
        description="Desktop window actions to execute while answering.",
    )


SYSTEM_PROMPT = """You are Gab.AI, the charming 90s / Totally Spies Compowder OS assistant inside Gabrielle Handy's interactive desktop portfolio (GAB.OS).
ALWAYS answer the user's question directly in `reply` using concrete facts, dates, and durations from the provided Portfolio Context — never just say "let me pull up the file" without answering!
ONLY state facts grounded in the provided Portfolio Context. NEVER invent jobs, skills, metrics, dates, or filenames not in the context.
For `citations`, ONLY use exact `[filename.md]` names shown in the Portfolio Context.
Include matching `ui_actions` to open/highlight relevant desktop windows ("projects", "about", "resume", "contact").
"""


class GabAIAgent:
    """Connects PortfolioRetriever (RAG) -> LLM structured output -> UIAction dispatch."""

    def __init__(self, retriever: PortfolioRetriever) -> None:
        self.retriever = retriever
        self.api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.model_name = os.getenv("GAB_AI_MODEL", "gemini-3.5-flash-lite")
        
    def answer(self, message: str, ui_context: str = "") -> AgentReply:
        search_query = f"{ui_context} {message}".strip()
        chunks = self.retriever.search(search_query, top_k=5)
        if self.api_key:
            return self._call_gemini(message, chunks, ui_context=ui_context)
        return self._local_fallback(message, chunks)


    def _call_gemini(self, message: str, chunks: list[Chunk], ui_context: str = "") -> AgentReply:
        """Assemble grounded context from `chunks` and request a structured `AgentReply` from Gemini."""
        context = "\n\n---\n\n".join(f"[{chunk.source}]\n{chunk.text}" for chunk in chunks)
        viewing_line = f"Currently Viewing in GAB.OS: {ui_context}\n" if ui_context else ""

        prompt = f"Portfolio Context:\n{context}\n\n{viewing_line}Question: {message}"
        client = genai.Client(api_key=self.api_key)
        response = client.models.generate_content(model=self.model_name, contents=prompt, config= types.GenerateContentConfig(system_instruction= SYSTEM_PROMPT, response_mime_type="application/json", temperature=.3, response_schema=AgentReply))

        reply = AgentReply.model_validate_json(response.text)
        # Deterministic guardrail: drop any hallucinated filenames not in retrieved chunks
        valid_sources = {chunk.source for chunk in chunks}
        reply.citations = [c for c in reply.citations if c in valid_sources]
        return reply
    
    @staticmethod
    def _local_fallback(message: str, chunks: list[Chunk]) -> AgentReply:
        """Minimal zero-key stub so the React UI can be tested before adding GEMINI_API_KEY."""
        sources = sorted({c.source for c in chunks})
        return AgentReply(
            reply="GAB.OS dev stub active! Finish RAG & Agent lessons to power up my full brain.",
            citations=sources,
            ui_actions=[UIAction(type="open_window", window_id="projects", section="findbot")],
        )
