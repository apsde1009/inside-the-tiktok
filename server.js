const express = require('express');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const fs = require('fs');
const path = require('path');
const os = require('os'); 

// ===========================================
// ★★★ 打印机配置区域 (绕过驱动模式) ★★★
// ===========================================
const { ThermalPrinter, PrinterTypes, CharacterSet } = require('node-thermal-printer');

const ARDUINO_PORT = 'COM4'; 

// ★★★ 核心修改：使用 TCP 协议头骗过驱动检查 ★★★
// 我们不会真的通过 TCP 发送，这只是为了让库能初始化不报错
let printer = new ThermalPrinter({
    type: PrinterTypes.EPSON,     
    interface: 'tcp://localhost:9100', // 这里的地址是假的，别动它，这是为了让代码不崩溃
    characterSet: CharacterSet.PC437_USA,
    width: 32,                    
    removeSpecialCharacters: false
});

// Windows 共享名 (必须和设置里的一样)
const PRINTER_SHARE_NAME = 'ReceiptPrinter'; 

app.use(express.static('public'));

// ===========================================
// 1. 视频数据处理逻辑
// ===========================================
function parseTikTokJSON(rawData, fileName) {
    let meta = { desc: "No Description", author: "@user", like: "0", comment: "0", share: "0" };
    try {
        const data = JSON.parse(rawData);
        if (data.author) meta.author = '@' + data.author;
        if (data.stats) {
            meta.like = formatNum(data.stats.likes || 0);
            meta.comment = formatNum(Math.floor((data.stats.views || 0) * 0.01));
            meta.share = formatNum(Math.floor((data.stats.views || 0) * 0.05));
        }
        if (data.hashtags && Array.isArray(data.hashtags)) {
            meta.desc = data.hashtags.map(t => '#' + t).join(' ');
        } else if (data.desc) { meta.desc = data.desc; }
    } catch (e) { console.error(`⚠️ JSON Error [${fileName}]:`, e.message); }
    return meta;
}

function buildVideoDatabase() {
    const videoDir = path.join(__dirname, 'public', 'videos');
    let db = [];
    let idCounter = 1;
    try {
        if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir);
        const files = fs.readdirSync(videoDir);
        const mp4Files = files.filter(f => f.endsWith('.mp4'));

        mp4Files.forEach(file => {
            const fileName = path.parse(file).name;
            const jsonPath = path.join(videoDir, fileName + '.json');
            let meta = { desc: fileName, author: "@local", like: "0", comment: "0", share: "0" };
            if (fs.existsSync(jsonPath)) {
                const rawData = fs.readFileSync(jsonPath, 'utf8');
                meta = parseTikTokJSON(rawData, fileName);
            }
            let algoTag = fileName.split('_')[0]; 
            algoTag = algoTag.charAt(0).toUpperCase() + algoTag.slice(1);

            db.push({
                id: idCounter++, src: `videos/${file}`, user: meta.author, tag: algoTag, desc: meta.desc,
                av: `https://i.pravatar.cc/150?u=${meta.author}`, 
                stats: { like: meta.like, comment: meta.comment, share: meta.share }
            });
        });
        console.log(`✅ 数据库构建完成: 共 ${db.length} 个视频`);
        return db;
    } catch (e) { console.error("❌ 读取视频目录失败:", e); return []; }
}

function formatNum(num) {
    if (num >= 1000000) return (num/1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num/1000).toFixed(1) + 'K';
    return num.toString();
}

const GLOBAL_DB = buildVideoDatabase();

// ===========================================
// 2. WebSocket & 打印逻辑
// ===========================================
io.on('connection', (socket) => {
    console.log('🟢 前端已连接');
    socket.emit('init-db', GLOBAL_DB);

    socket.on('print-receipt', (data) => {
        console.log(`🖨️  收到打印请求: User ${data.id}`);

        try {
            // 1. 清空并生成排版
            printer.clear();

            printer.alignCenter();
            printer.bold(true);
            printer.setTextSize(1, 1);
            printer.println("Data Receipt");
            printer.setTextSize(0, 0);
            printer.bold(false);
            printer.println("--------------------------------");
            printer.println("SESSION RECEIPT");
            printer.alignLeft();
            printer.println(`USER ID: ${data.id}`);
            printer.println(`DATE:    ${data.time}`);
            printer.println("--------------------------------");

            if (data.logs && data.logs.length > 0) {
                data.logs.forEach((log) => {
                    printer.bold(true);
                    printer.tableCustom([
                        { text: `#${log.tag}`, align: "LEFT", width: 0.65, bold: true },
                        { text: `+${log.score.toFixed(1)}`, align: "RIGHT", width: 0.35 }
                    ]);
                    printer.bold(false);
                    printer.println(`Act: ${log.actions || "None"}`);
                    printer.println(`State: ${log.finished ? "Finished" : "Skipped"}`);
                    printer.println("- - - - - - - - - - - - - - - -");
                });
            } else {
                printer.alignCenter();
                printer.println("(No Interactions)");
                printer.println("");
            }

            printer.alignCenter();
            printer.println("");
            printer.bold(true);
            printer.println(`TOTAL STEPS: ${data.totalSteps}`);
            printer.println("");
            printer.invert(true);
            printer.println(" DATA IS CURRENCY ");
            printer.invert(false);
            printer.println("");
            printer.println("Thank you for your");
            printer.println("contribution.");
            printer.println("");
            printer.println(""); 
            printer.println(""); 
            printer.cut(); 

            // 2. 获取 Buffer
            let buffer = printer.getBuffer();

            // 3. 直接写入 Windows 共享路径
            const computerName = os.hostname();
            const printerPath = `\\\\${computerName}\\${PRINTER_SHARE_NAME}`;

            console.log(`正在发送数据到: ${printerPath}`);

            fs.writeFile(printerPath, buffer, (err) => {
                if (err) {
                    console.error("❌ 打印失败 (检查共享设置):");
                    console.error(err);
                } else {
                    console.log("✅ 打印指令已发送！");
                }
            });

        } catch (error) {
            console.error("❌ 生成小票数据失败:", error);
        }
    });
});

// ===========================================
// 3. Arduino 连接
// ===========================================
let arduino;
try {
    arduino = new SerialPort({ path: ARDUINO_PORT, baudRate: 9600 });
    const parser = arduino.pipe(new ReadlineParser({ delimiter: '\r\n' }));
    arduino.on('open', () => console.log(`✅ Arduino (${ARDUINO_PORT}) 已连接`));
    parser.on('data', (data) => {
        try { io.emit('arduino-command', JSON.parse(data.toString().trim())); } catch(e){}
    });
    arduino.on('error', (err) => console.log('⚠️ Arduino 错误:', err.message));
} catch (e) { 
    console.log(`⚠️ Arduino 未连接 (${ARDUINO_PORT})`); 
}

http.listen(3000, () => {
    console.log('🚀 服务器运行中: http://localhost:3000');
    console.log(`🖨️  共享打印路径: \\\\${os.hostname()}\\${PRINTER_SHARE_NAME}`);
});