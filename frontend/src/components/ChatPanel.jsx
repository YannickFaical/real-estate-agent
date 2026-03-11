import { useState, useRef, useEffect } from "react";
import { sendChat } from "../api";

const SUGGESTIONS = [
  "Quels appartements sont disponibles ?",
  "Détails de l'appartement A101",
  "2 pièces à moins de 3000 MAD",
  "Incidents de B202",
];

export default function ChatPanel() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Bonjour. Je suis votre assistant immobilier. Posez-moi une question sur les appartements, contrats ou incidents.",
    },
  ]);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (text) => {
    const trimmed = (text || message).trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setMessage("");
    setLoading(true);
    try {
      const data = await sendChat(trimmed);
      setMessages((prev) => [...prev, { role: "assistant", content: data.answer }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: `Erreur: ${error.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.dot} />
          <span style={styles.headerTitle}>Agent IA</span>
        </div>
        <span style={styles.headerSub}>Propulsé par llama3.2 · LangGraph · Ollama</span>
      </div>

      <div style={styles.messages}>
        {messages.map((m, idx) => (
          <div key={idx} style={{ ...styles.messageRow, justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            {m.role === "assistant" && (
              <div style={styles.avatar}>✦</div>
            )}
            <div style={m.role === "user" ? styles.userBubble : styles.aiBubble}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ ...styles.messageRow, justifyContent: "flex-start" }}>
            <div style={styles.avatar}>✦</div>
            <div style={styles.aiBubble}>
              <span style={styles.typing}>
                <span />
                <span />
                <span />
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={styles.suggestions}>
        {SUGGESTIONS.map((s, i) => (
          <button key={i} style={styles.chip} onClick={() => handleSend(s)}>
            {s}
          </button>
        ))}
      </div>

      <div style={styles.inputRow}>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Posez votre question…"
          style={styles.input}
        />
        <button onClick={() => handleSend()} disabled={loading || !message.trim()} style={styles.sendBtn}>
          →
        </button>
      </div>

      <style>{`
        @keyframes pulse { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }
        .typing-dot { display:inline-block; width:6px; height:6px; background:#c9a96e; border-radius:50%; animation:pulse 1.4s infinite ease-in-out; }
        .typing-dot:nth-child(2){animation-delay:0.2s}
        .typing-dot:nth-child(3){animation-delay:0.4s}
      `}</style>
    </div>
  );
}

const styles = {
  panel: {
    background: "linear-gradient(160deg, #1a1814 0%, #141210 100%)",
    border: "1px solid #2e2a24",
    borderRadius: 20,
    display: "flex",
    flexDirection: "column",
    height: 560,
    overflow: "hidden",
  },
  header: {
    padding: "16px 20px",
    borderBottom: "1px solid #2e2a24",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: 10 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#c9a96e",
    boxShadow: "0 0 8px #c9a96e88",
  },
  headerTitle: { fontFamily: "'DM Serif Display', serif", fontSize: 16, color: "#f0ede8" },
  headerSub: { fontSize: 11, color: "#5a5248", letterSpacing: "0.05em" },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "16px 20px",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    scrollbarWidth: "thin",
    scrollbarColor: "#2e2a24 transparent",
  },
  messageRow: { display: "flex", alignItems: "flex-end", gap: 8 },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: "50%",
    background: "#c9a96e22",
    border: "1px solid #c9a96e44",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 11,
    color: "#c9a96e",
    flexShrink: 0,
  },
  aiBubble: {
    background: "#1e1c18",
    border: "1px solid #2e2a24",
    borderRadius: "4px 16px 16px 16px",
    padding: "10px 14px",
    fontSize: 13.5,
    lineHeight: 1.6,
    color: "#d4cfc8",
    maxWidth: "80%",
    whiteSpace: "pre-wrap",
  },
  userBubble: {
    background: "linear-gradient(135deg, #c9a96e, #a07840)",
    borderRadius: "16px 4px 16px 16px",
    padding: "10px 14px",
    fontSize: 13.5,
    lineHeight: 1.6,
    color: "#0f0e0c",
    maxWidth: "80%",
    fontWeight: 500,
  },
  typing: { display: "flex", gap: 4, alignItems: "center", height: 20 },
  suggestions: {
    padding: "8px 20px",
    display: "flex",
    gap: 6,
    flexWrap: "wrap",
    borderTop: "1px solid #1e1c18",
  },
  chip: {
    background: "#1e1c18",
    border: "1px solid #2e2a24",
    borderRadius: 20,
    padding: "4px 12px",
    fontSize: 11,
    color: "#7a7268",
    cursor: "pointer",
    transition: "all 0.2s",
    fontFamily: "'DM Sans', sans-serif",
  },
  inputRow: {
    padding: "12px 20px",
    display: "flex",
    gap: 8,
    borderTop: "1px solid #2e2a24",
  },
  input: {
    flex: 1,
    background: "#1e1c18",
    border: "1px solid #2e2a24",
    borderRadius: 12,
    padding: "10px 14px",
    fontSize: 13.5,
    color: "#f0ede8",
    outline: "none",
    fontFamily: "'DM Sans', sans-serif",
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    background: "linear-gradient(135deg, #c9a96e, #a07840)",
    border: "none",
    color: "#0f0e0c",
    fontSize: 18,
    cursor: "pointer",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "opacity 0.2s",
  },
};
