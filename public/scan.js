const video = document.getElementById("video");
const scanBtn = document.getElementById("scanBtn");
const result = document.getElementById("result");

// Caméra (ok même si on fait scan manuel)
navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
  .then(stream => { video.srcObject = stream; })
  .catch(() => { result.textContent = "Impossible d'accéder à la caméra."; });

scanBtn.addEventListener("click", async () => {
  result.textContent = "";

  const barcode = prompt("Entre le numéro de carte (démo) :");
  if (!barcode) return;

  const res = await fetch("/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ barcode: barcode.trim() })
  });

  const data = await res.json();

  if (!res.ok) {
    result.textContent = data.error || "Erreur scan.";
    return;
  }

  // On stocke l’étape 1
  localStorage.setItem("challengeId", data.challengeId);

  // On passe à la page 2
  window.location.href = "/verify.html";
});