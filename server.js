const express = require("express");
const axios = require("axios");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const FONNTE_TOKEN = process.env.FONNTE_TOKEN;

// Data sederhana
const dataPath = path.join(__dirname, "data.json");
function loadData() {
  try { return JSON.parse(fs.readFileSync(dataPath, "utf8")); }
  catch { return { users: {} }; }
}
function saveData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

const commands = {
  menu: `╭─❀ *FANZ PRESET BOT* ❀─╮
│
│ ✦ *MENU UTAMA*
│
│ ❀ menu
│ ❀ help
│ ❀ ping
│ ❀ owner
│ ❀ preset
│
╰────────────────────╯`,

  help: `*Bantuan Bot*
Ketik *menu* untuk melihat semua perintah.
Ketik *ping* untuk mengecek bot.
Ketik *owner* untuk info owner.
Ketik *preset* untuk info preset.`,

  ping: "🏓 Pong! Bot aktif dan siap digunakan.",

  owner: "👑 *OWNER*\nFANZ PRESET\nSilakan hubungi owner untuk kebutuhan preset.",

  preset: "🎀 *PRESET*\nKoleksi preset FANZ tersedia.\nKetik *menu* untuk kembali ke menu."
};

async function sendMessage(target, message) {
  if (!FONNTE_TOKEN) throw new Error("FONNTE_TOKEN belum diatur.");
  return axios.post("https://api.fonnte.com/send", {
    target,
    message
  }, {
    headers: { Authorization: FONNTE_TOKEN }
  });
}

// Webhook Fonnte
app.post("/webhook", async (req, res) => {
  res.status(200).json({ ok: true });

  try {
    const body = req.body || {};
    const sender = body.sender || body.from || body.phone;
    const incoming = String(body.message || body.text || "").trim();

    if (!sender || !incoming) return;

    const data = loadData();
    data.users[sender] = {
      ...(data.users[sender] || {}),
      lastMessage: incoming,
      lastSeen: new Date().toISOString()
    };
    saveData(data);

    const command = incoming.toLowerCase().replace(/^\./, "");
    let reply = null;

    if (commands[command]) {
      reply = commands[command];
    } else if (["hai", "halo", "hi", "p"].includes(command)) {
      reply = "Halo 👋 Selamat datang di *FANZ PRESET*!\nKetik *menu* untuk melihat menu bot.";
    }

    if (reply) await sendMessage(sender, reply);
  } catch (err) {
    console.error("Webhook error:", err.response?.data || err.message);
  }
});

app.get("/", (req, res) => {
  res.send("FANZ PRESET BOT aktif ✅");
});

app.get("/health", (req, res) => {
  res.json({ status: "online", bot: "FANZ PRESET BOT" });
});

app.listen(PORT, () => {
  console.log(`FANZ PRESET BOT running on port ${PORT}`);
});
