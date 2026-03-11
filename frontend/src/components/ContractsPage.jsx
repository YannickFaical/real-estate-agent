import { useEffect, useState } from "react";
import { fetchContracts, fetchApartments, uploadContract } from "../api";

const EMPTY_FORM = {
  apartment_id: "",
  tenant_name: "",
  landlord_name: "",
  monthly_rent: "",
  start_date: "",
  end_date: "",
  file: null,
};

export default function ContractsPage() {
  const [contracts, setContracts] = useState([]);
  const [apartments, setApartments] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const loadData = async () => {
    try {
      const [contractData, apartmentData] = await Promise.all([fetchContracts(), fetchApartments()]);
      setContracts(contractData);
      setApartments(apartmentData);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async () => {
    if (!form.apartment_id || !form.tenant_name || !form.landlord_name || !form.monthly_rent || !form.start_date || !form.end_date || !form.file) {
      setError("Tous les champs sont requis.");
      return;
    }
    setError("");
    setUploading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (k !== "file") fd.append(k, v); });
    fd.append("file", form.file);
    try {
      await uploadContract(fd);
      setForm(EMPTY_FORM);
      setSuccess("Contrat uploadé avec succès !");
      setShowForm(false);
      await loadData();
      setTimeout(() => setSuccess(""), 3000);
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Contrats</h2>
          <p style={styles.sub}>{contracts.length} contrats enregistrés</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Fermer" : "+ Nouveau contrat"}
        </button>
      </div>

      {error && <p style={styles.error}>{error}</p>}
      {success && <p style={styles.success}>{success}</p>}

      {showForm && (
        <div style={styles.form}>
          <div style={styles.formGrid}>
            <select value={form.apartment_id} onChange={(e) => setForm({ ...form, apartment_id: e.target.value })} style={styles.input}>
              <option value="">Appartement…</option>
              {apartments.map((a) => (
                <option key={a.id} value={a.id}>{a.code} – {a.building}</option>
              ))}
            </select>
            <input placeholder="Locataire" value={form.tenant_name} onChange={(e) => setForm({ ...form, tenant_name: e.target.value })} style={styles.input} />
            <input placeholder="Bailleur" value={form.landlord_name} onChange={(e) => setForm({ ...form, landlord_name: e.target.value })} style={styles.input} />
            <input placeholder="Loyer MAD" type="number" value={form.monthly_rent} onChange={(e) => setForm({ ...form, monthly_rent: e.target.value })} style={styles.input} />
            <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} style={styles.input} />
            <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} style={styles.input} />
          </div>
          <div style={styles.fileRow}>
            <label style={styles.fileLabel}>
              <input type="file" accept="application/pdf" onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })} style={{ display: "none" }} />
              {form.file ? `📄 ${form.file.name}` : "📎 Sélectionner un PDF"}
            </label>
            <button onClick={handleSubmit} disabled={uploading} style={styles.submitBtn}>
              {uploading ? "Upload…" : "Uploader"}
            </button>
          </div>
        </div>
      )}

      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr>
              {["ID", "Locataire", "Bailleur", "Loyer", "Début", "Fin", "PDF"].map((h) => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {contracts.map((c) => (
              <tr key={c.id} style={styles.tr}>
                <td style={{ ...styles.td, color: "#c9a96e", fontWeight: 600 }}>#{c.id}</td>
                <td style={styles.td}>{c.tenant_name}</td>
                <td style={{ ...styles.td, color: "#7a7268" }}>{c.landlord_name}</td>
                <td style={styles.td}>{Number(c.monthly_rent).toLocaleString("fr-FR")} MAD</td>
                <td style={{ ...styles.td, color: "#7a7268", fontSize: 12 }}>{c.start_date}</td>
                <td style={{ ...styles.td, color: "#7a7268", fontSize: 12 }}>{c.end_date}</td>
                <td style={styles.td}>
                  {c.pdf_filename ? (
                    <span style={styles.pdfBadge}>📄 PDF</span>
                  ) : (
                    <span style={{ color: "#3a3530", fontSize: 12 }}>—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  panel: {
    background: "linear-gradient(160deg, #1a1814 0%, #141210 100%)",
    border: "1px solid #2e2a24",
    borderRadius: 20,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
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
  addBtn: {
    padding: "6px 14px",
    borderRadius: 20,
    border: "1px solid #c9a96e44",
    background: "#c9a96e11",
    color: "#c9a96e",
    fontSize: 12,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
  },
  error: { color: "#e07070", padding: "8px 20px", fontSize: 13 },
  success: { color: "#4caf7d", padding: "8px 20px", fontSize: 13 },
  form: {
    padding: "16px 20px",
    borderBottom: "1px solid #2e2a24",
    background: "#151311",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: 8,
    marginBottom: 10,
  },
  input: {
    background: "#1e1c18",
    border: "1px solid #2e2a24",
    borderRadius: 8,
    padding: "8px 12px",
    fontSize: 13,
    color: "#f0ede8",
    outline: "none",
    fontFamily: "'DM Sans', sans-serif",
    width: "100%",
  },
  fileRow: { display: "flex", gap: 8, alignItems: "center" },
  fileLabel: {
    flex: 1,
    padding: "8px 12px",
    border: "1px dashed #2e2a24",
    borderRadius: 8,
    fontSize: 12,
    color: "#7a7268",
    cursor: "pointer",
    textAlign: "center",
  },
  submitBtn: {
    padding: "8px 20px",
    borderRadius: 8,
    border: "none",
    background: "linear-gradient(135deg, #c9a96e, #a07840)",
    color: "#0f0e0c",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
  },
  tableWrap: {
    flex: 1,
    overflowY: "auto",
    scrollbarWidth: "thin",
    scrollbarColor: "#2e2a24 transparent",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    padding: "10px 16px",
    textAlign: "left",
    fontSize: 10,
    color: "#5a5248",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    borderBottom: "1px solid #2e2a24",
    position: "sticky",
    top: 0,
    background: "#141210",
  },
  tr: { borderBottom: "1px solid #1e1c18", transition: "background 0.15s" },
  td: { padding: "10px 16px", fontSize: 13, color: "#d4cfc8", verticalAlign: "middle" },
  pdfBadge: {
    background: "#c9a96e11",
    border: "1px solid #c9a96e33",
    borderRadius: 6,
    padding: "2px 8px",
    fontSize: 11,
    color: "#c9a96e",
  },
};
