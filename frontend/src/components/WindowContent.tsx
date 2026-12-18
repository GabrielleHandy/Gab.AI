import { useState } from "react";
import type { WindowAction, WindowId } from "../types/os";
import { GabAIChat } from "./GabAIChat";

interface WindowContentProps {
  windowId: WindowId;
  highlighted?: string;
  initialApiOnline?: boolean | null;
  pinnedContext?: string | null;
  onPinContext?: (context: string | null) => void;
  onAction: (action: WindowAction) => void;
}

/** Recruiter-ready portfolio views powered by Gabby's real resume & projects. */
export function WindowContent({
  windowId,
  highlighted,
  initialApiOnline,
  pinnedContext,
  onPinContext,
  onAction,
}: WindowContentProps) {
  const [copied, setCopied] = useState(false);
  const [showSheet, setShowSheet] = useState(false);

  switch (windowId) {
    case "gab_ai":
      return (
        <GabAIChat
          onAction={onAction}
          initialApiOnline={initialApiOnline ?? null}
          pinnedContext={pinnedContext ?? null}
          onClearContext={() => onPinContext?.(null)}
        />
      );

    case "projects": {
      const projectCards = [
        {
          id: "findbot",
          node: (
            <div key="findbot" className={`section-card ${highlighted === "findbot" ? "highlighted" : ""}`}>
              <div className="card-head">
                <h3>FindBot — 100% Local Visual Search Robot</h3>
                <button
                  type="button"
                  className="action-link"
                  onClick={() => onPinContext?.("Project: FindBot (100% Local Visual Search Robot)")}
                >
                  Ask Gab.AI ✦
                </button>
              </div>
              <p className="card-copy">
                Privacy-first indoor search rover with MuJoCo 3D sim, FastAPI/WebSockets PWA, local VLMs
                (Qwen2.5-VL / Qwen3.6-35B), human-in-the-loop refinement, and an automated eval harness
                (<strong>66.7% strict success / 100% visual find rate</strong>).
              </p>
              <div className="pill-row">
                <a
                  href="https://gabriellehandy.github.io/findbot/"
                  target="_blank"
                  rel="noreferrer"
                  className="tech-pill pill-link"
                >
                  Live Replay ↗
                </a>
                <a
                  href="https://github.com/GabrielleHandy/findbot"
                  target="_blank"
                  rel="noreferrer"
                  className="tech-pill pill-link"
                >
                  GitHub ↗
                </a>
                <a
                  href="https://github.com/GabrielleHandy/findbot/blob/main/evals/EXPERIMENT_LOG.md"
                  target="_blank"
                  rel="noreferrer"
                  className="tech-pill pill-link"
                >
                  Eval Log ↗
                </a>
                {["Python", "MuJoCo", "FastAPI", "Local VLMs"].map((t) => (
                  <span key={t} className="tech-pill">{t}</span>
                ))}
              </div>
            </div>
          ),
        },
        {
          id: "gab_ai",
          node: (
            <div key="gab_ai" className={`section-card ${highlighted === "gab_ai" ? "highlighted" : ""}`}>
              <div className="card-head">
                <h3>GAB.OS / Gab.AI — Interactive AI Portfolio OS</h3>
                <button
                  type="button"
                  className="action-link"
                  onClick={() => onPinContext?.("Project: GAB.OS / Gab.AI Interactive Portfolio OS")}
                >
                  Ask Gab.AI ✦
                </button>
              </div>
              <p className="card-copy">
                This desktop! Vector RAG (<code>gemini-embedding-001</code> + cosine similarity), Gemini
                structured UI tool-calling, custom React hooks for blinking/talking hologram &amp; voice
                input, and automated <code>pytest</code> hallucination/prompt-injection evals.
              </p>
              <div className="pill-row">
                <a
                  href="https://github.com/GabrielleHandy/Gab.AI"
                  target="_blank"
                  rel="noreferrer"
                  className="tech-pill pill-link"
                >
                  GitHub ↗
                </a>
                {["React", "TypeScript", "Vector RAG", "Gemini API", "pytest"].map((t) => (
                  <span key={t} className="tech-pill">{t}</span>
                ))}
              </div>
            </div>
          ),
        },
        {
          id: "wearit",
          node: (
            <div key="wearit" className={`section-card ${highlighted === "wearit" ? "highlighted" : ""}`}>
              <div className="card-head">
                <h3>WearIt — AI Wardrobe App (React Native / Expo)</h3>
                <button
                  type="button"
                  className="action-link"
                  onClick={() => onPinContext?.("Project: WearIt (React Native / Expo 3-Tier AI Fallback)")}
                >
                  Ask Gab.AI ✦
                </button>
              </div>
              <p className="card-copy">
                Cross-platform mobile app with a resilient 3-tier AI fallback chain (Claude Vision →
                Claude Text → on-device Gemma) for reliable styling recommendations.
              </p>
              <div className="pill-row">
                {["React Native", "Expo", "Claude API", "Gemma", "3-Tier Fallback"].map((t) => (
                  <span key={t} className="tech-pill">{t}</span>
                ))}
              </div>
            </div>
          ),
        },
        {
          id: "ai_tutor",
          node: (
            <div key="ai_tutor" className={`section-card ${highlighted === "ai_tutor" ? "highlighted" : ""}`}>
              <div className="card-head">
                <h3>AI Tutor (In Progress)</h3>
              </div>
              <p className="card-copy">
                Interactive AI learning companion currently in development.
              </p>
            </div>
          ),
        },
      ];

      const ordered = highlighted
        ? [...projectCards.filter((c) => c.id === highlighted), ...projectCards.filter((c) => c.id !== highlighted)]
        : projectCards;

      return <>{ordered.map((c) => c.node)}</>;
    }

    case "about":
      return (
        <>
          <div className="section-card">
            <h3>Gabrielle Handy (Gabby)</h3>
            <p className="card-copy">
              Software Engineer at <strong>CVS Health</strong> (3+ yrs) combining enterprise
              TypeScript, Angular, Micro Frontends, and React Native experience with full-stack
              Applied AI &amp; robotics systems (Python, FastAPI, Vector RAG, local VLMs, and MuJoCo).
            </p>
            <div className="pill-row">
              {["TypeScript", "React", "Angular 20", "Python", "FastAPI", "RAG & Evals", "CI/CD"].map((s) => (
                <span key={s} className="tech-pill">{s}</span>
              ))}
            </div>
          </div>

          <div className="section-card">
            <div className="card-head">
              <h3>Meet Gab.AI (Character Sheet)</h3>
              <button
                type="button"
                className="action-link"
                onClick={() => setShowSheet((v) => !v)}
              >
                {showSheet ? "Hide Sheet" : "View Sheet ✦"}
              </button>
            </div>
            {showSheet && (
              <img
                src="./gab-ai-sheet.jpg"
                alt="Gab.AI Character Reference Sheet"
                style={{ width: "100%", borderRadius: "4px", marginTop: "0.65rem", border: "1px solid var(--rose-border)" }}
              />
            )}
          </div>
        </>
      );

    case "resume":
      return (
        <>
          <div className={`section-card ${highlighted === "cvs" ? "highlighted" : ""}`}>
            <div className="card-head">
              <h3>Software Engineer — CVS Health</h3>
              <button
                type="button"
                className="action-link"
                onClick={() => onPinContext?.("Work Experience: CVS Health Software Engineer")}
              >
                Ask Gab.AI ✦
              </button>
            </div>
            <p className="card-meta">Mar 2026 – Present · Remote</p>
            <ul className="resume-list">
              <li>Development Lead for November myEligibility &amp; File Manager production releases.</li>
              <li>Built independently deployable Micro Frontends with Module Federation &amp; Angular 20 / AgGrid 35.</li>
              <li>Owned GitHub Actions CI/CD migrations and fixed a critical Open Enrollment Spring Data JPA SQL defect.</li>
              <li>Onboarded and mentored 3 engineers into production-level delivery.</li>
            </ul>
          </div>

          <div className="section-card">
            <h3>Frontend Engineer — CVS Health (via Interapt)</h3>
            <p className="card-meta">Dec 2023 – Mar 2026 · Remote</p>
            <ul className="resume-list">
              <li>Sole daytime engineer on a major enterprise healthcare platform upgrade serving millions of users.</li>
              <li>Resolved high-priority production issues during late-night releases with zero rollbacks.</li>
            </ul>
          </div>

          <div className="section-card">
            <h3>Education</h3>
            <p className="card-copy">
              General Assembly (Software Engineer Immersive) · Hackbright Academy · B.A. UNC Greensboro
            </p>
          </div>
        </>
      );

    case "contact":
      return (
        <div className="section-card">
          <h3>Let&apos;s Connect ✦</h3>
          <p className="card-copy">Winston-Salem, NC · Open to Remote / Applied AI &amp; Full-Stack roles.</p>
          <div className="contact-actions">
            <button
              type="button"
              className="action-link"
              onClick={() => {
                void navigator.clipboard.writeText("gehandy123@gmail.com");
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
            >
              {copied ? "Copied Email ✓" : "Copy Email (gehandy123@gmail.com)"}
            </button>
            <a
              href="https://linkedin.com/in/gabriellehandyswe"
              target="_blank"
              rel="noreferrer"
              className="action-link"
            >
              LinkedIn ↗
            </a>
            <a
              href="https://github.com/GabrielleHandy"
              target="_blank"
              rel="noreferrer"
              className="action-link"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      );
  }
}
