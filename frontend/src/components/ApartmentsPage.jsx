import { useEffect, useState } from "react";
import { fetchApartments } from "../api";

const STATUS_LABELS = { available: "Disponible", occupied: "Occupé" };
const STATUS_COLORS = { available: "#4caf7d", occupied: "#c9a96e" };

export default function ApartmentsPage() {
  const [apartments, setApartments] = useState([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchApartments()
      .then(setApartments)
      .catch((e) => setError(e.message));
  }, []);

  const filtered = filter === "all" ? apartments : apartments.filter((a) => a.status === filter);

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Appartements</h2>
          <p style={styles.sub}>{apartments.length} biens au total</p>
        </div>
        <div style={styles.filters}>
          {["all", "available", "occupied"].map((f) => (
            <button
              key={f}
              style={{ ...styles.filterBtn, ...(filter === f ? styles.filterActive : {}) }}
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "Tous" : STATUS_LABELS[f]}
            </button>
          ))}
        </div>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.list}>
        {filtered.map((a) => (
          <div key={a.id} style={styles.card}>
            <div style={styles.cardTop}>
              <div>
                <span style={styles.code}>{a.code}</span>
                <span style={styles.building}>{a.building}</span>
              </div>
              <span style={{ ...styles.badge, color: STATUS_COLORS[a.status], borderColor: STATUS_COLORS[a.status] + "44", background: STATUS_COLORS[a.status] + "11" }}>
                {STATUS_LABELS[a.status] || a.status}
              </span>
            </div>
            <div style={styles.cardBottom}>
              <div style={styles.stat}>
                <span style={styles.statVal}>{a.rooms}</span>
                <span style={styles.statLabel}>pièces</span>
              </div>
              <div style={styles.divider} />
              <div style={styles.stat}>
                <span style={styles.statVal}>{Number(a.rent).toLocaleString("fr-FR")}</span>
                <span style={styles.statLabel}>MAD/mois</span>
              </div>
              <div style={styles.divider} />
              <div style={styles.stat}>
                <span style={styles.statVal} title={a.tenant_name || "—"}>{a.tenant_name ? a.tenant_name.split(" ").slice(-1)[0] : "—"}</span>
                <span style={styles.statLabel}>locataire</span>
              </div>
            </div>
          </div>
        ))}
      </div>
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
  title: { fontFamily: "'DM Serif Display', serif", fontSize: 16, color: "#f0ede8", fontWeight: 400 },
  sub: { fontSize: 11, color: "#5a5248", marginTop: 2 },
  filters: { display: "flex", gap: 4 },
  filterBtn: {
    padding: "4px 10px",
    borderRadius: 20,
    border: "1px solid #2e2a24",
    background: "transparent",
    color: "#5a5248",
    fontSize: 11,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.2s",
  },
  filterActive: {
    background: "#c9a96e22",
    border: "1px solid #c9a96e44",
    color: "#c9a96e",
  },
  error: { color: "#e07070", padding: "8px 20px", fontSize: 13 },
  list: {
    flex: 1,
    overflowY: "auto",
    padding: "12px 16px",
    display: "flex",
    flexDirection: "column",
    gap: 8,
    scrollbarWidth: "thin",
    scrollbarColor: "#2e2a24 transparent",
  },
  card: {
    background: "#1e1c18",
    border: "1px solid #2e2a24",
    borderRadius: 12,
    padding: "12px 16px",
    transition: "border-color 0.2s",
  },
  cardTop: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  code: { fontFamily: "'DM Serif Display', serif", fontSize: 15, color: "#f0ede8", marginRight: 8 },
  building: { fontSize: 12, color: "#5a5248" },
  badge: {
    fontSize: 10,
    padding: "3px 8px",
    borderRadius: 20,
    border: "1px solid",
    fontWeight: 500,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  cardBottom: { display: "flex", alignItems: "center", gap: 12 },
  stat: { display: "flex", flexDirection: "column", gap: 2 },
  statVal: { fontSize: 14, color: "#d4cfc8", fontWeight: 500 },
  statLabel: { fontSize: 10, color: "#5a5248", textTransform: "uppercase", letterSpacing: "0.06em" },
  divider: { width: 1, height: 24, background: "#2e2a24" },
};
