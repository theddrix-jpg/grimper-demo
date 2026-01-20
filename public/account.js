const statusBadge = document.getElementById("statusBadge");
const msg = document.getElementById("msg");

const fields = {
  fullName: document.getElementById("fullName"),
  membershipType: document.getElementById("membershipType"),
  startDate: document.getElementById("startDate"),
  endDate: document.getElementById("endDate"),
  monthlyPrice: document.getElementById("monthlyPrice"),
  lastPayment: document.getElementById("lastPayment"),
  issue: document.getElementById("issue"),
  note: document.getElementById("note"),
};

function token() {
  return localStorage.getItem("sessionToken");
}

async function load() {
  const t = token();
  if (!t) {
    window.location.href = "/index.html";
    return;
  }

  const res = await fetch("/api/subscription", {
    headers: { "Authorization": `Bearer ${t}` }
  });

  const data = await res.json();

  if (!res.ok) {
    msg.textContent = data.error || "Impossible de charger le compte.";
    localStorage.removeItem("sessionToken");
    return;
  }

  const status = data.status || "Inconnu";
  statusBadge.textContent = `Statut: ${status}`;

  if (String(status).toLowerCase().includes("expir")) {
    statusBadge.classList.add("expired");
  } else {
    statusBadge.classList.remove("expired");
  }

  fields.fullName.textContent = data.fullName || "";
  fields.membershipType.textContent = data.membershipType || "";
  fields.startDate.textContent = data.startDate || "";
  fields.endDate.textContent = data.endDate || "";
  fields.monthlyPrice.textContent = (data.monthlyPriceCHF != null) ? `${data.monthlyPriceCHF} CHF` : "";
  fields.lastPayment.textContent = data.lastPaymentDate || "";
  fields.issue.textContent = data.paymentIssue ? "Oui (abonnement possiblement bloqué)" : "Non";
  fields.note.textContent = data.note || "";
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("sessionToken");
  window.location.href = "/index.html";
});

load();