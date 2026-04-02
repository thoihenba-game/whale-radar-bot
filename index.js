const TelegramBot = require("node-telegram-bot-api");
const axios = require("axios");

// TOKEN from Railway environment variable
const TOKEN = process.env.BOT_TOKEN;

if(!TOKEN){
console.error("BOT_TOKEN not found");
process.exit(1);
}

const bot = new TelegramBot(TOKEN,{polling:true});

console.log("🐋 Whale Radar Bot running...");

// rate limit
const rateLimit = {};
const LIMIT = 10;
const WINDOW = 60000;

function checkRateLimit(userId){

const now = Date.now();

if(!rateLimit[userId]){
rateLimit[userId] = [];
}

rateLimit[userId] = rateLimit[userId].filter(
time => now - time < WINDOW
);

if(rateLimit[userId].length >= LIMIT){
return true;
}

rateLimit[userId].push(now);
return false;
}

// start command
bot.onText(/\/start/, (msg)=>{

const chatId = msg.chat.id;

bot.sendMessage(chatId,
`🐋 Welcome to Whale Radar Bot

Commands:
/price btc
/price eth
/price sol

Features:
• Crypto price
• 24h change
• Whale alerts
• AI signals
• Memecoin radar`
);

});

// price command
bot.onText(/\/price (.+)/, async (msg,match)=>{

const chatId = msg.chat.id;
const coin = match[1].toLowerCase();

if(checkRateLimit(chatId)){

bot.sendMessage(chatId,
"⚠️ Rate limit reached\nTry again in a moment."
);

return;

}

try{

const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd`;

const res = await axios.get(url);

const coins = res.data;

let found = coins.find(
c => c.symbol.toLowerCase() === coin ||
c.id.toLowerCase() === coin ||
c.name.toLowerCase() === coin
);

if(!found){

bot.sendMessage(chatId,"❌ Coin not found");

return;

}

const price = found.current_price;
const change = found.price_change_percentage_24h;

const emoji = change >= 0 ? "📈" : "📉";

bot.sendMessage(chatId,
`💰 ${found.name} (${found.symbol.toUpperCase()})

Price: $${price}

24h Change: ${emoji} ${change.toFixed(2)}%`
);

}catch(err){

console.error(err);

bot.sendMessage(chatId,
"⚠️ Error fetching price"
);

}

});

// running status
bot.onText(/\/status/, (msg)=>{

bot.sendMessage(msg.chat.id,
`🐋 Whale Radar Bot

Status: Running
Server: Online`
);

});