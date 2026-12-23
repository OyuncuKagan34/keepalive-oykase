const http = require("http");
const mineflayer = require("mineflayer");

const PORT = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.write("Bot aktif ve sunucuda nobette!");
  res.end();
});

server.listen(PORT, () => {
  console.log(`HTTP sunucusu ${PORT} portunda aktif.`);
});

setInterval(() => {
  const url = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
  http.get(url, (res) => {
    console.log("Uyanik kalma sinyali gonderildi (res.write tetiklendi).");
  }).on("error", () => {});
}, 4 * 60 * 1000);

const botOptions = {
  host: "eu2.freegamehost.xyz",
  port: 28715,
  username: "Bot"
};

let afkInterval = null;

function createBot() {
  const bot = mineflayer.createBot(botOptions);

  bot.on("spawn", () => {
    console.log("Bot basariyla oyuna katildi!");

    if (afkInterval) clearInterval(afkInterval);
    afkInterval = setInterval(() => {
      if (bot.entity) {
        bot.setControlState("jump", true);
        setTimeout(() => bot.setControlState("jump", false), 500);
        bot.look(Math.random() * Math.PI * 2, 0);
      }
    }, 45 * 1000);
  });

  bot.on("kicked", (reason) => {
    console.log("Bot sunucudan atildi:", reason);
  });

  bot.on("error", (err) => {
    console.log("Baglanti hatasi:", err.message);
  });

  bot.on("end", () => {
    console.log("Baglanti kesildi, 15 saniye sonra yeniden baglaniliyor...");
    if (afkInterval) clearInterval(afkInterval);
    setTimeout(createBot, 15 * 1000);
  });
}

createBot();
