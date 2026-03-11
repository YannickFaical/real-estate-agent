const API_BASE = "http://localhost:8000";

export async function fetchApartments() {
  const res = await fetch(`${API_BASE}/apartments/`);
  if (!res.ok) throw new Error("Erreur chargement appartements");
  return res.json();
}

export async function fetchContracts() {
  const res = await fetch(`${API_BASE}/contracts/`);
  if (!res.ok) throw new Error("Erreur chargement contrats");
  return res.json();
}

export async function sendChat(message) {
  const res = await fetch(`${API_BASE}/chat/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, session_id: "web-demo" }),
  });
  if (!res.ok) throw new Error("Erreur chat");
  return res.json();
}

export async function uploadContract(formData) {
  const res = await fetch(`${API_BASE}/contracts/upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.detail || "Erreur upload contrat");
  }
  return res.json();
}
