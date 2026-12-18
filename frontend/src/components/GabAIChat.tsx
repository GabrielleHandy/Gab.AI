import { useState, type FormEvent } from "react";
import type { WindowAction } from "../types/os";
import { useAvatarFrame } from "../hooks/useAvatarFrame";
import { useVoiceInput } from "../hooks/useVoiceInput";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  citations?: string[];
}

interface AgentReply {
  reply: string;
  citations: string[];
  ui_actions: WindowAction[];
}

interface GabAIChatProps {
  onAction: (action: WindowAction) => void;
  pinnedContext: string | null;
  onClearContext: () => void;
}

const DEFAULT_PROMPTS = [
  "Tell me about FindBot",
  "How did you build GAB.OS?",
  "Does Gabby have leadership experience?",
];

function getSuggestedPrompts(pinnedContext: string | null): string[] {
  if (!pinnedContext) return DEFAULT_PROMPTS;
  const ctx = pinnedContext.toLowerCase();
  if (ctx.includes("findbot")) {
    return [
      "What eval metrics did you get on this?",
      "What was the hardest robotics bug you fixed?",
      "Why 100% local VLMs instead of cloud?",
    ];
  }
  if (ctx.includes("gab.os")) {
    return [
      "How does the Vector RAG pipeline work?",
      "How do you test against hallucinations?",
      "How does Gab.AI open & highlight windows?",
    ];
  }
  if (ctx.includes("wearit")) {
    return [
      "Explain the 3-tier AI fallback chain",
      "Why React Native and Expo for this?",
    ];
  }
  if (ctx.includes("cvs")) {
    return [
      "Tell me about your Dev Lead release",
      "What was the Spring Data JPA bug you fixed?",
      "How did you mentor other engineers?",
    ];
  }
  return DEFAULT_PROMPTS;
}

/**
 * TODO (React Lesson 3): Controlled Form + Async Fetch + Live AI UI-Action Dispatch!
 *
 * Requirements:
 * 1. State:
 *    - `messages`: `useState<ChatMessage[]>([{ role: "assistant", text: "Hey! I'm Gab.AI ✨ Ask me about Gabby's projects, resume, or AI work!" }])`
 *    - `input`: `useState("")` (controlled text input!)
 *    - `status`: `useState<"idle" | "thinking" | "speaking">("idle")` (drives the hologram glow!)
 * 2. Async helper `sendMessage(text: string)`:
 *    - Trim `text`; if empty or `status === "thinking"`, return early.
 *    - Append `{ role: "user", text: trimmed }` to `messages`, clear `input`, set `status("thinking")`.
 *    - `try`: `const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: trimmed }) });`
 *    - Parse `const data: AgentReply = await res.json();`
 *    - Append `{ role: "assistant", text: data.reply, citations: data.citations }` to `messages`.
 *    - Dispatch EVERY AI UI action: `data.ui_actions.forEach((action) => onAction(action));`
 *    - Set `status("speaking")`, then back to `"idle"` after ~1500ms (`setTimeout`).
 *    - `catch`: append a friendly error bubble + reset `status("idle")`.
 * 3. `handleSubmit(e: FormEvent)`:
 *    - Call `e.preventDefault()` (so the page doesn't reload!) and `void sendMessage(input)`.
 * 4. Render:
 *    - `.gabai-header` with `<img src="/gab-ai-avatar.jpg" width={72} height={72} className={`hologram-avatar ${status}`} />` + status text
 *    - `.gabai-prompts` mapping `QUICK_PROMPTS` into `.gabai-chip` buttons (`onClick={() => sendMessage(prompt)}`)
 *    - `.gabai-messages` mapping `messages` into `.gabai-bubble ${m.role}` (with `.gabai-citations` pills if `m.citations?.length`)
 *    - `<form className="gabai-form" onSubmit={handleSubmit}>` with controlled `.gabai-input` + `.gabai-send` button
 */
export function GabAIChat({ onAction, pinnedContext, onClearContext }: GabAIChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: "assistant", text: "Hey! I'm Gab.AI ✨ Ask me about Gabby's projects, resume, or AI work!" }])
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"idle" | "thinking" | "speaking">("idle")
  const avatarSrc = useAvatarFrame(status);
  const { isSupported, isListening, startListening } = useVoiceInput((spoken) => {
    void sendMessage(spoken);
  });
  async function sendMessage(text: string) {
    let trim = text.trim();
    if (!trim || status === "thinking" as any) {
      return
    }
    setMessages((prev) => [...prev, { role: "user", text: trim }]);
    setInput("");
    setStatus("thinking");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trim, ui_context: pinnedContext ?? "" }),
      });
      const data: AgentReply = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply, citations: data.citations }]);
      data.ui_actions.forEach((action) => onAction(action));

      setTimeout(() => {
        setStatus('idle');
      }, 1500)
      setStatus("speaking");

    } catch (error) {
      setStatus("idle");
      setMessages((prev) => [...prev, { role: "assistant", text: "Issues responding", citations: [] }]);

    }

  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="gabai-shell">
      <div className="gabai-header">
        <img
          src={avatarSrc}
          width={72}
          height={72}
          className={`hologram-avatar ${isListening ? "listening" : status}`}
        />
        <span className="gabai-status">
          {isListening ? "LISTENING" : status}
          {isListening && (
            <span className="voice-wave">
              <span /><span /><span />
            </span>
          )}
        </span>
      </div>
      <div className="gabai-prompts">
        {getSuggestedPrompts(pinnedContext).map((prompt) => {
          return <button key={prompt} className="gabai-chip" onClick={() => sendMessage(prompt)}>{prompt}</button>
        })}
      </div>
      <div className="gabai-messages">
        {messages.map((mess, i) => (
          <div key={i} className={`gabai-bubble ${mess.role}`}>
            <p>{mess.text}</p>
            {mess.citations && mess.citations.length > 0 && (
              <div className="gabai-citations">
                {mess.citations.map((cite) => (
                  <span key={cite} className="gabai-cite">[{cite}]</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      {pinnedContext && (
        <div className="context-chip">
          <span>📌 {pinnedContext}</span>
          <button type="button" onClick={onClearContext} title="Clear context">
            ×
          </button>
        </div>
      )}
      <form className="gabai-form" onSubmit={handleSubmit}>
        <input className="gabai-input" type="text" placeholder={isListening ? "Listening... speak now 🎤" : "Ask Gab.AI anything..."} value={input} onChange={(e) => {
          setInput(e.target.value)
        }} />
        {isSupported && (
          <button
            type="button"
            className={`gabai-mic ${isListening ? "listening" : ""}`}
            onClick={startListening}
            title="Talk to Gab.AI"
          >
            🎤
          </button>
        )}
        <input className="gabai-send" type="submit" value="Send" />
      </form>
    </div>
  );
}
