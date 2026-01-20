const contactEl = document.getElementById("contact");
const sendBtn = document.getElementById("sendBtn");
const verifyBtn = document.getElementById("verifyBtn");
const msg = document.getElementById("msg");
const demoCodeBox = document.getElementById("demoCodeBox");
const otpInputs = Array.from(document.querySelectorAll(".otpbox"));

function getChallengeId() {
  return localStorage.getItem("challengeId");
}

function getOtp() {
  return otpInputs.map(i => i.value || "").join("");
}

otpInputs.forEach((input, idx) => {
  input.addEventListener("input", () => {
    input.value = (input.value || "").replace(/\D/g, "").slice(0, 1);
    if (input.value && idx < otpInputs.length - 1) otpInputs[idx + 1].focus();
  });
});

sendBtn.addEventListener("click", async () => {
  msg.textContent = "";
  demoCodeBox.style.display = "none";

  const challengeId = getChallengeId();
  if (!challengeId) {
    msg.textContent = "Session scan manquante. Retourne scanner la carte.";
    return;
  }

  const contact = contactEl.value.trim();
  if (!contact) {
    msg.textContent = "Entre un email ou un numéro.";
    return;
  }

  const res = await fetch("/api/request-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ challengeId, contact })
  });

  const data = await res.json();

  if (!res.ok) {
    msg.textContent = data.error || "Erreur lors de l'envoi du code.";
    return;
  }

  // En démo, on affiche le code
  demoCodeBox.style.display = "block";
  demoCodeBox.textContent = `Code démo: ${data.demoCode}`;
});

verifyBtn.addEventListener("click", async () => {
  msg.textContent = "";

  const challengeId = getChallengeId();
  if (!challengeId) {
    msg.textContent = "Session scan manquante. Retourne scanner la carte.";
    return;
  }

  const code = getOtp();
  if (code.length !== 6) {
    msg.textContent = "Entre les 6 chiffres du code.";
    return;
  }

  const res = await fetch("/api/verify-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ challengeId, code })
  });

  const data = await res.json();

  if (!res.ok) {
    msg.textContent = data.error || "Code incorrect.";
    return;
  }

  localStorage.setItem("sessionToken", data.sessionToken);
  localStorage.removeItem("challengeId");

  window.location.href = "/account.html";
});