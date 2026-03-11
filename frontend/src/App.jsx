import { useState } from "react";
import ChatPanel from "./components/ChatPanel";
import ApartmentsPage from "./components/ApartmentsPage";
import ContractsPage from "./components/ContractsPage";

const NAV_ITEMS = ["Tableau de bord", "Contrats"];

export default function App() {
  const [tab, setTab] = useState(0);

  return (
    <div style={styles.root}>
      {/* Background grain */}
      <div style={styles.grain} />

      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoMark}>✦</div>
          <div>
            <div style={styles.logoName}>ImmoAgent</div>
            <div style={styles.logoTag}>Assistant IA</div>
          </div>
        </div>

        <nav style={styles.nav}>
          {NAV_ITEMS.map((item, i) => (
            <button
              key={i}
              style={{ ...styles.navItem, ...(tab === i ? styles.navActive : {}) }}
              onClick={() => setTab(i)}
            >
              <span style={styles.navIcon}>{i === 0 ? "◈" : "◎"}</span>
              {item}
            </button>
          ))}
        </nav>

        <div style={styles.sidebarBottom}>
          <div style={styles.statusDot} />
          <span style={styles.statusText}>Backend connecté</span>
        </div>
      </aside>

      {/* Main */}
      <main style={styles.main}>
        <header style={styles.topbar}>
          <div>
            <h1 style={styles.pageTitle}>{NAV_ITEMS[tab]}</h1>
            <p style={styles.pageDate}>{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
        </header>

        <div style={styles.content}>
          {tab === 0 && (
            <div style={styles.dashGrid}>
              <div style={styles.chatCol}>
                <ChatPanel />
              </div>
              <div style={styles.aptCol}>
                <ApartmentsPage />
              </div>
            </div>
          )}
          {tab === 1 && <ContractsPage />}
        </div>
      </main>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        :root { color-scheme: dark; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2e2a24; border-radius: 4px; }
        input, select, button { font-family: 'DM Sans', sans-serif; }
        button:hover { opacity: 0.85; }
      `}</style>
    </div>
  );
}

const styles = {
  root: {
    display: "flex",
    height: "100vh",
    background: "#0f0e0c",
    color: "#f0ede8",
    fontFamily: "'DM Sans', sans-serif",
    overflow: "hidden",
    position: "relative",
  },
  grain: {
    position: "fixed",
    inset: 0,
    backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
    pointerEvents: "none",
    zIndex: 0,
  },
  sidebar: {
    width: 220,
    background: "linear-gradient(180deg, #141210 0%, #0f0e0c 100%)",
    borderRight: "1px solid #2e2a24",
    display: "flex",
    flexDirection: "column",
    padding: "24px 16px",
    flexShrink: 0,
    position: "relative",
    zIndex: 1,
  },
  logo: { display: "flex", alignItems: "center", gap: 12, marginBottom: 36, paddingLeft: 4 },
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    background: "linear-gradient(135deg, #c9a96e22, #c9a96e44)",
    border: "1px solid #c9a96e44",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#c9a96e",
    fontSize: 16,
  },
  logoName: { fontFamily: "'DM Serif Display', serif", fontSize: 16, color: "#f0ede8" },
  logoTag: { fontSize: 10, color: "#5a5248", letterSpacing: "0.06em", textTransform: "uppercase", marginTop: 1 },
  nav: { display: "flex", flexDirection: "column", gap: 4, flex: 1 },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 12px",
    borderRadius: 10,
    border: "none",
    background: "transparent",
    color: "#5a5248",
    fontSize: 13,
    cursor: "pointer",
    textAlign: "left",
    transition: "all 0.2s",
    fontFamily: "'DM Sans', sans-serif",
  },
  navActive: {
    background: "#1e1c18",
    color: "#f0ede8",
    border: "1px solid #2e2a24",
  },
  navIcon: { fontSize: 14, color: "#c9a96e" },
  sidebarBottom: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    paddingTop: 16,
    borderTop: "1px solid #2e2a24",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "#4caf7d",
    boxShadow: "0 0 6px #4caf7d88",
  },
  statusText: { fontSize: 11, color: "#5a5248" },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    position: "relative",
    zIndex: 1,
  },
  topbar: {
    padding: "24px 32px 16px",
    borderBottom: "1px solid #2e2a24",
    background: "linear-gradient(180deg, #141210 0%, transparent 100%)",
  },
  pageTitle: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: 24,
    fontWeight: 400,
    color: "#f0ede8",
  },
  pageDate: { fontSize: 12, color: "#5a5248", marginTop: 4, textTransform: "capitalize" },
  content: {
    flex: 1,
    overflow: "hidden",
    padding: "20px 32px 24px",
  },
  dashGrid: {
    display: "grid",
    gridTemplateColumns: "1.15fr 0.85fr",
    gap: 16,
    height: "100%",
  },
  chatCol: { overflow: "hidden" },
  aptCol: { overflow: "hidden" },
};
