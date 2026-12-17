# Project: FindBot — 100% Local Visual Search Robot
- **Repo:** https://github.com/GabrielleHandy/findbot
- **Stack:** Python, FastAPI, WebSockets, MuJoCo 3D Physics Sim, Pydantic Structured Outputs, Ollama (`qwen2.5vl:7b`), llama.cpp (`qwen3.6-35b`), pytest, PWA.
- **What it does:** A privacy-first indoor search robot that explores cluttered rooms, sends candidate photos with bounding boxes for human-in-the-loop confirmation ("No, it's smaller"), rewrites search queries to avoid recency bias, and activates Beacon Mode (chime + LED) when confirmed.
- **Key Engineering & Evals:**
  - Built a headless MuJoCo eval harness (`evals/run_eval.py`) with ground-truth distance grading and an interactive Trace Viewer + Run A vs. Run B comparison UI.
  - Experiment 1 (7B baseline): 33.3% success, 8.83 avg steps, 4.67s/step — traces revealed coffee-table overhang stalls and pan_tilt loops.
  - Experiment 2 (7B + v2 Conditional 360° Scan + Odometry Stall Detection): 33.3% success, 7.33 avg steps, 3.58s/step — eliminated control loops and isolated 7B perception on minimalist shapes.
  - Experiment 3 (35B `qwen3.6-35b` vs 7B): 66.7% strict success (100% visual find rate, 0 timeouts), 3.67 avg steps, 21.08s/step — quantified the 5.9x latency vs. 2x accuracy tradeoff on 8GB VRAM.
  - Experiment 4 (7B + detailed MuJoCo object geometry): 50.0% success, 5.83 avg steps, 3.35s/step — yellow notebook flipped from 12-step timeout to 3-step success (5.2s).
