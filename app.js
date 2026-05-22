onst mineflayer = require('mineflayer');
const http = require('http');

// إعداد الـ Port للسيرفر (ضروري لـ Render)
const PORT = process.env.PORT || 8080;

process.removeAllListeners('warning');
console.warn = () => {}; console.error = () => {};

const SERVER_IP = 'play.zetrex.net';
const SERVER_PORT = 25565;
const MASTER_NAME = 'iMould_';
const BOT_NAMES = ['yndv', 'yutn', 'Evolotion', 'iMould', '_lighting', '_l1ghting', 'physicssillyboyy', 'Rqnd0mproplayer', '_Strike', 'iBould'];

const botsList = {}; 

function createBot(botName, index) {
    setTimeout(() => {
        const bot = mineflayer.createBot({ host: SERVER_IP, port: SERVER_PORT, username: botName, auth: 'offline' });
        
        bot.on('spawn', () => {
            setTimeout(() => {
                if (bot.chat) {
                    bot.chat('/login 1234qwed');
                    setTimeout(() => bot.chat('/warp afk-lake'), 2000);
                }
            }, 2000);
        });

        bot.on('end', () => { delete botsList[botName]; });
        bot.on('kicked', () => { delete botsList[botName]; });

        botsList[botName] = bot;
    }, index * 8000); 
}

BOT_NAMES.forEach((name, idx) => { createBot(name, idx); });

async function executeSequentially(action, customMsg) {
    for (const name of BOT_NAMES) {
        const bot = botsList[name];
        if (bot && bot.chat) {
            if (action === 'jtf') bot.chat(`/friend jump ${MASTER_NAME}`);
            else if (action === 'frq') bot.chat(`/friend add ${MASTER_NAME}`);
            else if (action === 'warp') bot.chat('/warp afk-lake');
            else if (action === 'tpa') bot.chat(`/tpa ${MASTER_NAME}`);
            else if (action === 'chat') bot.chat(customMsg);
            await new Promise(resolve => setTimeout(resolve, 2500)); 
        }
    }
}

const server = http.createServer((req, res) => {
    const urlObj = new URL(req.url, `http://${req.headers.host}`);
    const action = urlObj.pathname.replace('/', '');

    if (action && action !== 'favicon.ico') {
        executeSequentially(action, urlObj.searchParams.get('msg'));
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end('<h1>جاري التنفيذ... <a href="/">عودة</a></h1>');
        return;
    }

    let html = `<html><head><meta http-equiv="refresh" content="2"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
                <body style="font-family:sans-serif; text-align:center;">
                <h1>لوحة مراقبة الجيش 🤖</h1>
                <div style="display:flex; flex-wrap:wrap; justify-content:center;">`;
    
    BOT_NAMES.forEach(name => {
        const isOnline = !!botsList[name];
        html += `<div style="padding:10px; margin:5px; background:${isOnline ? '#2e7d32' : '#c62828'}; color:white; border-radius:5px; width:120px;">
                    ${name}: ${isOnline ? 'متصل' : 'فصل'}
                 </div>`;
    });

    html += `</div><br>
            <a href="/jtf"><button style="padding:10px;">إرسال JTF</button></a>
            <a href="/frq"><button style="padding:10px;">طلب صداقة</button></a>
            <a href="/warp"><button style="padding:10px;">Warp AFK</button></a>
            <a href="/tpa"><button style="padding:10px;">إرسال TPA</button></a>
            </body></html>`;
    res.end(html);
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
