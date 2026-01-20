import express from "express";
import helmet from "helmet";
import { nanoid } from "nanoid";
import { RateLimiterMemory } from "rate-limiter-flexible";

const app = express();
app.use(helmet());
app.use(express.json());
app.use(express.static("public"));

/*
  DEMO:
  - cards: code-barres -> compte
  - accounts: données d’abonnement fictives
*/

const cards = new Map([
  ["uF27W51", "acc_celik"]
]);

const accounts = new Map([
  ["acc_celik", {
    fullName: "Célik (Démo)",
    membershipType: "Annuel – Paiement mensuel",
    startDate: "2025-02-01",
    endDate: "2026-02-01",
    monthlyPriceCHF: 45,
    status: "Actif",
    lastPaymentDate: "2026-01-05",
    paymentIssue: false,
    note: "Compte de démonstration"
  }]
]);

const otps = new Map();
const sessions = new Map();

// Anti-abus simple
const limiter = new RateLimiterMemory({ points: 20, duration: 60 });
app.use(async (req, res, next) => {
  try {
    await limiter.consume(req.ip);
    next();
  } catch {
    res.status(429).json({ error: "Trop de requêtes" });
  }
});

function nowMs() { return Date.now(); }
function inMs(minutes) { return minutes * 60 * 1000; }

// 1) Scan carte
app.post("/api/scan", (req, res) => {
  const { barcode } = req.body;
  const accountId = cards.get(barcode);

  if (!accountId) {
    return res.status(404).json({ error: "Carte inconnue (démo)" });
  }

  const challengeId = nanoid(16);
  otps.set(challengeId, {
    accountId,
    expiresAt: nowMs() + inMs(10)
  });

  res.json({ challengeId });
});

// 2) Demande code (email/SMS simulé)
app.post("/api/request-otp", (req, res) => {
  const { challengeId } = req.body;
  const record = otps.get(challengeId);

  if (!record || record.expiresAt < nowMs()) {
    return res.status(400).json({ error: "Session expirée" });
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  record.code = code;
  otps.set(challengeId, record);

  // En démo on renvoie le code directement
  res.json({ ok: true, demoCode: code });
});

// 3) Vérification du code
app.post("/api/verify-otp", (req, res) => {
  const { challengeId, code } = req.body;
  const record = otps.get(challengeId);

  if (!record || record.code !== code) {
    return res.status(401).json({ error: "Code incorrect" });
  }

  const sessionToken = nanoid(24);
  sessions.set(sessionToken, {
    accountId: record.accountId,
    expiresAt: nowMs() + inMs(60)
  });

  otps.delete(challengeId);
  res.json({ sessionToken });
});

// 4) Données abonnement
app.get("/api/subscription", (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const session = sessions.get(token);

  if (!session || session.expiresAt < nowMs()) {
    return res.status(401).json({ error: "Non connecté" });
  }

  const data = accounts.get(session.accountId);
  res.json(data);
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Démo en ligne sur http://localhost:${PORT}`);
});