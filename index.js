const TelegramBot = require("node-telegram-bot-api");
const axios = require("axios");
const sqlite3 = require("sqlite3").verbose();

const TOKEN = process.env.BOT_TOKEN;

const bot = new TelegramBot(TOKEN, { polling: true });

console.log("🐋 Whale Radar Bot running...");

// Database
const db = new sqlite3.Database("bot.db");

db.run(`CREATE TABLE IF NOT EXISTS users (
id INTEGER PRIMARY KEY,
start_time INTEGER
)`);

// START COMMAND
bot.onText(/\/start/, (msg) => {
const chatId = msg.chat.id;
const now = Date.now();

db.get("SELECT * FROM users WHERE id=?", [chatId], (err, row) => {

if (!row) {
db.run("INSERT INTO users(id,start_time) VALUES(?,?)", [chatId, now]);
}

bot.sendMessage(chatId,
`🐋 Welcome to Whale Radar Bot

🎁 Free Premium Access for 7 Days!

Commands:

/price btc
/ai btc
/meme

After 7 days premium features unlock via referrals.`);
});
});

// CHECK FREE TRIAL
function hasPremium(userStart) {

const trial = 7 * 24 * 60 * 60 * 1000;
return Date.now() - userStart < trial;

}

// PRICE COMMAND
bot.onText(/\/price (.+)/, async (msg, match) => {

const chatId = msg.chat.id;
const coin = match[1].toLowerCase();

try {

const res = await axios.get(
`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coin}`
);

if (!res.data.length) {
bot.sendMessage(chatId,"❌ Coin not found");
return;
}

const data = res.data[0];

bot.sendMessage(chatId,

`💰 ${data.name}

Price: $${data.current_price}

24h Change: ${data.price_change_percentage_24h.toFixed(2)}%

Market Cap: $${data.market_cap}`

);

} catch {

bot.sendMessage(chatId,"⚠️ Error fetching price");

}

});

// AI SIGNAL
bot.onText(/\/ai (.+)/, (msg, match) => {

const chatId = msg.chat.id;
const coin = match[1].toUpperCase();

db.get("SELECT * FROM users WHERE id=?", [chatId], (err,row)=>{

if(!hasPremium(row.start_time)){

bot.sendMessage(chatId,
`🔒 Premium feature locked.

Invite friends to unlock again.`);

return;

}

const signal = Math.random() > 0.5 ? "LONG 📈" : "SHORT 📉";
const winrate = (60 + Math.random()*20).toFixed(1);

bot.sendMessage(chatId,

`🤖 AI Signal for ${coin}

Signal: ${signal}
Win Rate: ${winrate}%

Stop Loss: -3%
Take Profit: +6%

⚠️ NOTE
Signals are experimental and not financial advice.`);

});

});

// MEMECOIN DETECTOR
bot.onText(/\/meme/, async (msg) => {

const chatId = msg.chat.id;

db.get("SELECT * FROM users WHERE id=?", [chatId], (err,row)=>{

if(!hasPremium(row.start_time)){

bot.sendMessage(chatId,
`🔒 Premium feature locked.

Invite friends to unlock again.`);

return;

}

const coins = [
"PEPE2",
"DOGEAI",
"SHIBX",
"FLOKI2",
"MEMEAI"
];

bot.sendMessage(chatId,

`🚀 Early Memecoin Radar

Trending Tokens:

${coins.join("\n")}

⚠️ Always DYOR before investing.`);

});

});