"""RAG (Retrieval-Augmented Generation) workbook for Gab.AI.

Lessons:
  - RAG Lesson 1: Chunking markdown docs into clean, citeable `Chunk`s (`_index_doc`)
  - RAG Lesson 2: Scoring & ranking chunks for a user query (`search`)
  - RAG Lesson 3: Upgrading to dense vector embeddings + cosine similarity
"""

from __future__ import annotations

from dataclasses import dataclass
from google import genai
from google.genai import types
import math
import os
from pathlib import Path
import re


def _resolve_knowledge_dir() -> Path:
    """Locate knowledge/*.md in both editable local dev and non-editable pip installs (Render)."""
    candidates = [
        Path(__file__).resolve().parents[2] / "knowledge",  # editable / local src layout
        Path.cwd() / "knowledge",                           # Render working dir (backend/)
        Path.cwd() / "backend" / "knowledge",               # repo root working dir
    ]
    for path in candidates:
        if path.is_dir() and any(path.glob("*.md")):
            return path
    return candidates[0]


KNOWLEDGE_DIR = _resolve_knowledge_dir()


@dataclass(frozen=True)
class Chunk:
    source: str   # filename, e.g. "findbot.md" (used for grounded citations!)
    heading: str  # section title, e.g. "Project: FindBot"
    text: str     # section content

STOPWORDS = {"a", "an", "the", "is", "are", "of", "in", "to", "for", "and", "or", "on", "with", "me", "my", "tell", "about", "what", "how", "do", "does", "you", "your"}
def _tokenize(text: str) -> set[str]:
    """Lowercase alphanumeric word tokens (provided helper)."""
    return set(re.findall(r"[a-z0-9]+", text.lower())) - STOPWORDS

def _cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)

class PortfolioRetriever:
    """Indexes backend/knowledge/*.md and retrieves top-k relevant chunks."""

    def __init__(self, knowledge_dir: Path = KNOWLEDGE_DIR) -> None:
        self.chunks: list[Chunk] = []
        self.embeddings: list[list[float]] = []
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.client = genai.Client(api_key=api_key) if api_key else None

        if knowledge_dir.is_dir():
            for path in sorted(knowledge_dir.glob("*.md")):
                self._index_doc(path.name, path.read_text(encoding="utf-8"))

        if self.client and self.chunks:
            res = self.client.models.embed_content(
                model="gemini-embedding-001",
                contents=[c.text for c in self.chunks],
                config=types.EmbedContentConfig(output_dimensionality=768)
            )
            self.embeddings=[embedding.values for embedding in res.embeddings]
    
    def _index_doc(self, source: str, raw: str) -> None:
        """Split `raw` markdown into sections and append `Chunk(source, heading, text)` to `self.chunks`."""
        splitParts = re.split(r"\n(?=#+\s)", raw.strip())

        for part in splitParts:
            lines= [line for line in part.strip().splitlines() if line.strip()] 
            if not lines:
                continue
            partHeading = lines[0].lstrip("# ").strip()
            partText = "\n".join(lines)
            self.chunks.append(Chunk(source = source, heading = partHeading, text=partText ))


    def search(self, query: str, top_k: int = 3) -> list[Chunk]:
        """Score every chunk in `self.chunks` against `query` and return the top `top_k`."""
        if not self.client or not self.embeddings:
            return self.keyword_search(query=query, top_k=top_k)
        
        res = self.client.models.embed_content(
        model="gemini-embedding-001",
        contents=query,
        config=types.EmbedContentConfig(output_dimensionality=768))
        query_vectors= res.embeddings[0].values
        scored_chunks= [(_cosine_similarity(query_vectors,chunk_vectors),chunk)
                        for chunk,chunk_vectors in zip(self.chunks, self.embeddings)]
        
        scored_chunks.sort(key=lambda scored: scored[0], reverse=True)

        if scored_chunks:
            return [chunk for score, chunk in scored_chunks[:top_k]]  
        else:
            return self.keyword_search(query=query, top_k=top_k) 

    def keyword_search(self, query, top_k=3):
        query_tokens = _tokenize(query)
        if not query_tokens:
            return self.chunks[:top_k]

        scored_chunks: list[tuple[int, Chunk]] = []
        for chunk in self.chunks:
            content_overlap = len(query_tokens & _tokenize(chunk.text))
            heading_overlap = len(query_tokens & _tokenize(chunk.heading))

            score = content_overlap + (2 * heading_overlap)
            if score > 0:
                scored_chunks.append((score, chunk))

        scored_chunks.sort(key=lambda scored: scored[0], reverse=True)

        return [chunk for score, chunk in scored_chunks[:top_k]] if scored_chunks else self.chunks[:top_k]