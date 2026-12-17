# Project: WearIt (React Native / Expo)
- **Stack:** React Native, Expo, TypeScript, Claude API, on-device Gemma, structured prompt engineering.
- **What it does:** Mobile AI wardrobe/styling app engineered for reliability even when cloud AI services fail or go offline.
- **Key AI Architecture:** Architected a three-tier AI fallback chain (Claude API primary → on-device Gemma fallback → graceful degradation) paired with structured prompt engineering and a defensive response parser so the app never crashes on malformed LLM output or network outages.
