// ═══════════════════════════════════════════════════════════════════════════════
// VIRTUSIM-BOT - WhatsApp Bot
// ═══════════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════════
// IMPORTS AND DEPENDENCIES
// ═══════════════════════════════════════════════════════════════════════════════

const fs = require("fs");
const path = require('path');

const { getBuffer, fetchJson } = require("./utils/utils");

function getConfig() {
    const configPath = path.join(__dirname, 'config', 'setting.json');
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

function formatToRupiah(amount) {
    let formatted = '';
    const reversed = amount.toString().split('').reverse().join('');
    for (let i = 0; i < reversed.length; i++)
        if (i % 3 === 0) formatted += reversed.substr(i, 3) + '.';
    return formatted.split('', formatted.length - 1).reverse().join('');
}

module.exports = async(ClientBot, msg) => {
    try {
        const { type, quotedMessage } = msg;
        if (msg.key.fromMe) return;
        const from = msg.key.remoteJid;
        const chats = (type === 'conversation' && msg.message.conversation) ? msg.message.conversation :
                     (type === 'imageMessage') && msg.message.imageMessage.caption ? msg.message.imageMessage.caption :
                     (type === 'videoMessage') && msg.message.videoMessage.caption ? msg.message.videoMessage.caption :
                     (type === 'extendedTextMessage') && msg.message.extendedTextMessage.text ? msg.message.extendedTextMessage.text :
                     (type === 'buttonsResponseMessage') && quotedMessage.fromMe && msg.message.buttonsResponseMessage.selectedButtonId ? msg.message.buttonsResponseMessage.selectedButtonId :
                     (type === 'templateButtonReplyMessage') && quotedMessage.fromMe && msg.message.templateButtonReplyMessage.selectedId ? msg.message.templateButtonReplyMessage.selectedId :
                     (type === 'messageContextInfo') ? (msg.message.buttonsResponseMessage?.selectedButtonId || msg.message.listResponseMessage?.singleSelectReply.selectedRowId) :
                     (type == 'listResponseMessage') && quotedMessage.fromMe && msg.message.listResponseMessage.singleSelectReply.selectedRowId ? msg.message.listResponseMessage.singleSelectReply.selectedRowId : "";


        const detectedPrefix = chats.match(/^[°•π÷×¶∆£¢€¥®=????+✓_=|~!?@#%^&.©^]/gi)?.[0] || "";
        const command = chats.replace(detectedPrefix, '').trim().split(/\s+/)[0].toLowerCase();

        const args = chats.trim().split(/ +/).slice(1);
        const q = args.join(" ");
        const isGroup = msg.key.remoteJid.endsWith('@g.us');
        const sender = isGroup ? (msg.key.participant ? msg.key.participant : msg.participant) : msg.key.remoteJid;

        if(getConfig().is_need_whitelist){
            const senderNumber = msg.key.participant ? msg.key.participant.split('@')[0] : msg.key.remoteJid.split('@')[0];
            const whitelist = getConfig().whitelist_phone_number_user || [];

            if (!whitelist.includes(senderNumber)) {
                return ClientBot.sendMessage(
                    msg.key.remoteJid, 
                    { 
                        text: `❌ Maaf, Anda tidak memiliki izin untuk menggunakan bot ini. \n\nSilahkan hubungi owner ${getConfig().owner_phone_number ? `dinomor ${getConfig().owner_phone_number} ` : ''}untuk mendapatkan akses.` 
                    }
                );
            }
        }
        // ═══════════════════════════════════════════════════════════════════════════════
        // REPLY FUNCTIONS
        // ═══════════════════════════════════════════════════════════════════════════════
        const reply = (teks) => {
            ClientBot.sendMessage(from, { text: teks }, { quoted: msg });
        };

        // Mention handling
        const mentionByTag = type == "extendedTextMessage" && msg.message.extendedTextMessage.contextInfo != null ? msg.message.extendedTextMessage.contextInfo.mentionedJid : [];
        const mentionByReply = type == "extendedTextMessage" && msg.message.extendedTextMessage.contextInfo != null ? msg.message.extendedTextMessage.contextInfo.participant || "" : "";
        const mention = typeof(mentionByTag) == 'string' ? [mentionByTag] : mentionByTag;
        mention != undefined ? mention.push(mentionByReply) : [];

        // ═══════════════════════════════════════════════════════════════════════════════
        // COMMAND HANDLERS
        // ═══════════════════════════════════════════════════════════════════════════════
        switch (command) {
            // ═══════════════════════════════════════════════════════════════════════════════
            // BASIC MENU COMMANDS
            // ═══════════════════════════════════════════════════════════════════════════════
            case 'start': {
                let teks = `▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭
VirtuSIM menyediakan layanan nomor virtual untuk berbagai 
kebutuhan verifikasi seperti WhatsApp, Telegram, Instagram, 
dan banyak lagi.

Ketik .menu untuk melihat semua layanan yang tersedia!

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭
\`Created By: VirtuSIM\`
`;

                ClientBot.sendMessage(from, { text: teks }, { quoted: msg });
            }
            break;

            case 'key': {
                if (!q || q.trim().length === 0) {
                    return reply("❌ API Key tidak boleh kosong!\n\nMasukkan API Key Anda dengan format:\n`key [API_KEY_ANDA]`");
                }

                const newApiKey = q.trim();

                try {
                    const testParams = {
                        api_key: newApiKey,
                        action: 'balance'
                    };

                    reply("🔄 Memverifikasi API Key...");

                    const testResponse = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(testParams)}`);

                    if (!testResponse.status) {
                        return reply(`❌ API Key tidak valid!\n\nSilahkan periksa kembali API Key Anda.`);
                    }

                    const configPath = path.join(__dirname, 'config', 'setting.json');
                    const configJSON = JSON.parse(fs.readFileSync(configPath, 'utf8'));
                    configJSON.apikey = newApiKey;
                    fs.writeFileSync(configPath, JSON.stringify(configJSON, null, 2), 'utf8');
                    
                    const successMessage = `✅ *API KEY BERHASIL DISET*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

┣❏ *✅ Status*: Terverifikasi
┣❏ *👤 Name*: ${String(testResponse.full_name || 'N/A').replace(/[<>&'"]/g, '')}
┣❏ *🆔 Username*: ${String(testResponse.username || 'N/A').replace(/[<>&'"]/g, '')}
┣❏ *💰 Balance*: Rp ${formatToRupiah(Number(testResponse.balance) || 0)}

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

Bot sekarang sudah siap digunakan! Ketik *.menu* untuk melihat semua layanan yang tersedia.

\`Created By: VirtuSIM\``;

                    reply(successMessage);

                } catch (error) {
                    console.log(error, "error bang")
                    reply("❌ Terjadi kesalahan saat memverifikasi API Key. Silahkan coba lagi nanti.");
                }
            }
                break;

            case 'menu':
            case 'mainmenuv2': {
                ClientBot.nokos = ClientBot.nokos ? ClientBot.nokos : {};
                
                if (args[0] && args[0] !== 'cs' && (!getConfig().apikey || getConfig().apikey.trim().length === 0)) {
                    let teks = `❌ *API KEY BELUM DISET*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

Untuk menggunakan layanan ini, Anda harus mengatur API Key terlebih dahulu.

Dapatkan API Key Anda di:
🔗 https://virtusim.com/

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`
`;

                    const sections = [{
                        title: "Setup Required",
                        rows: [{
                            title: "Set API Key",
                            rowId: "key",
                            description: "Masukkan API Key Anda untuk mulai menggunakan bot"
                        }, {
                            title: "Customer Service",
                            rowId: "mainmenuv2 cs",
                            description: "Hubungi customer service untuk bantuan"
                        }]
                    }];

                    const listMessage = {
                        text: teks,
                        buttonText: "Pilih Aksi",
                        sections
                    };

                    return ClientBot.sendMessage(from, listMessage);
                }

                switch (args[0]) {

                    case 'profile': {
                        let response = await fetchJson(`${getConfig().baseUrl}/json.php?api_key=${getConfig().apikey}&action=balance`);
                        if (!response.status) return reply(response.data.msg);
                        let teks = `\*Profile Account\*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭
┣❏ \*👤 Name\* : ${String(response.full_name).replace(/[<>&'"]/g, '')}
┣❏ \*🆔 Username\* : ${String(response.username).replace(/[<>&'"]/g, '')}
┣❏ \*✉️ Email\* : ${String(response.email).replace(/[<>&'"]/g, '')}
┣❏ \*📱 Whatsapp\* : ${String(response.whatsapp).replace(/[<>&'"]/g, '')}
┣❏ \*💰 Balance \* : Rp ${formatToRupiah(Number(response.balance) || 0)}
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`
`;
                        reply(teks);
                    }
                        break;

                    case 'cs': {
                        ClientBot.sendMessage(from, {
                            image: fs.readFileSync(path.join(__dirname, 'assets/logo.jpg')),
                            caption: '━━━✦✧✦━━━\n✨ Customer Service ✨\n━━━✦✧✦━━━\n\nFor support, contact us:\n🔗 https://t.me/virtusim_telegram_bot\n\nWe\'re here to help you 24/7!\n━━━✦✧✦━━━'
                        }, { quoted: msg });
                        }
                        break;

                    case 'ticket': {
                        ClientBot.ticketData = ClientBot.ticketData || {};

                        if (!args[1]) {
                            let teks = `\*\*CREATE TICKET\*\*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

Silakan pilih topik masalah Anda:

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`
`;

                            const sections = [{
                                title: "Pilih Topik Masalah",
                                rows: [{
                                    title: "Masalah Teknis",
                                    rowId: "mainmenuv2 ticket technical",
                                    description: "Masalah terkait layanan teknis"
                                }, {
                                    title: "Masalah Pembayaran",
                                    rowId: "mainmenuv2 ticket payment",
                                    description: "Masalah terkait pembayaran atau saldo"
                                }, {
                                    title: "Masalah Nomor",
                                    rowId: "mainmenuv2 ticket number",
                                    description: "Masalah terkait nomor virtual"
                                }, {
                                    title: "Pertanyaan Umum",
                                    rowId: "mainmenuv2 ticket general",
                                    description: "Pertanyaan atau masalah umum lainnya"
                                }, {
                                    title: "Keluhan Layanan",
                                    rowId: "mainmenuv2 ticket complaint",
                                    description: "Keluhan terkait kualitas layanan"
                                }]
                            }];

                            const listMessage = {
                                text: teks,
                                buttonText: "Pilih Topik",
                                sections
                            };

                            ClientBot.sendMessage(from, listMessage);
                        } else if (args[1] && !args[2]) {
                            const topics = {
                                'technical': 'Masalah Teknis',
                                'payment': 'Masalah Pembayaran',
                                'number': 'Masalah Nomor',
                                'general': 'Pertanyaan Umum',
                                'complaint': 'Keluhan Layanan'
                            };

                            if (!topics[args[1]]) {
                                return reply("Topik tidak valid! Silahkan pilih dari menu yang tersedia.");
                            }

                            ClientBot.ticketData[sender] = {
                                subject: topics[args[1]],
                                step: 'waiting_message',
                                timestamp: Date.now()
                            };

                            reply(`📝 *Topik Dipilih: ${topics[args[1]]}*

Silahkan ketik detail masalah Anda dengan format:
*ticket_message [detail masalah]*

Contoh:
ticket_message Saya tidak menerima OTP setelah menunggu 10 menit

⏰ Sesi ini akan berakhir dalam 5 menit jika tidak ada respon.`);

                            setTimeout(() => {
                                if (ClientBot.ticketData[sender] && ClientBot.ticketData[sender].step === 'waiting_message') {
                                    delete ClientBot.ticketData[sender];
                                    reply("⏰ Sesi pembuatan tiket telah berakhir. Silahkan mulai ulang dengan memilih menu ticket.");
                                }
                            }, 5 * 60 * 1000);

                        }
                    }
                     break;

                    case 'topup': {
                        // Initialize topup storage if not exists
                        ClientBot.topupData = ClientBot.topupData || {};

                        if (!args[1]) {
                            // Fetch available deposit methods
                            try {
                                const params = {
                                    api_key: getConfig().apikey,
                                    action: 'deposit_method'
                                };

                                const response = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);

                                if (!response.status) {
                                    return reply(`❌ Gagal memuat metode deposit: \n\n${response.msg || response.data.msg || 'Terjadi kesalahan pada server'}`);
                                }

                                let teks = `*TOPUP SALDO*

Silahkan pilih metode pembayaran:

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`
`;

                                const sections = [{
                                    title: "Pilih Metode Pembayaran",
                                    rows: response.data.map(method => ({
                                        title: method.name,
                                        rowId: `mainmenuv2 topup ${method.id}`,
                                        description: `Topup menggunakan ${method.name}`
                                    }))
                                }];

                                const listMessage = {
                                    text: teks,
                                    buttonText: "Pilih Metode",
                                    sections
                                };

                                ClientBot.sendMessage(from, listMessage);
                            } catch (error) {
                                reply("❌ Terjadi kesalahan saat memuat metode pembayaran. Silahkan coba lagi nanti.");
                            }
                        } else if (args[1] && !args[2]) {
                            // Store selected method and ask for amount
                            ClientBot.topupData[sender] = {
                                methodId: args[1],
                                step: 'waiting_amount',
                                timestamp: Date.now()
                            };

                            reply(`💰 *Metode Pembayaran Dipilih*

Silahkan masukkan jumlah topup dengan format:
*topup_amount [jumlah]*

Contoh:
topup_amount 50000

📋 Ketentuan:
• Minimal topup: Rp 5.000
• Format angka tanpa titik/koma

⏰ Sesi ini akan berakhir dalam 10 menit jika tidak ada respon.`);

                            setTimeout(() => {
                                if (ClientBot.topupData[sender] && ClientBot.topupData[sender].step === 'waiting_amount') {
                                    delete ClientBot.topupData[sender];
                                    reply("⏰ Sesi topup telah berakhir. Silahkan mulai ulang dengan memilih menu topup.");
                                }
                            }, 10 * 60 * 1000); // 10 minutes timeout
                        }
                    }
                    break;

                    case 'country': {
                        if (!args[1]) {
                            try {
                                const params = {
                                    api_key: getConfig().apikey,
                                    action: 'list_country'
                                };

                                const response = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);

                                if (!response.status) {
                                    return reply(`❌ Gagal memuat daftar negara: \n\n${response.msg || response.data.msg || 'Terjadi kesalahan pada server'}`);
                                }

                                let teks = `*LIST NEGARA*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

Silahkan pilih negara untuk order nomor virtual:

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`
`;

                                const sections = [{
                                    title: "Pilih Negara",
                                    rows: response.data
                                        .sort((a, b) => a.country_name.localeCompare(b.country_name))
                                        .map(country => ({
                                        title: country.country_name,
                                        rowId: `mainmenuv2 country ${country.country_name}`,
                                        description: `Order nomor virtual ${country.country_name}`
                                    }))
                                }];

                                const listMessage = {
                                    text: teks,
                                    buttonText: "Klik Disini",
                                    sections
                                };

                                ClientBot.sendMessage(from, listMessage);
                            } catch (error) {
                                reply("❌ Terjadi kesalahan saat memuat daftar negara. Silahkan coba lagi nanti.");
                            }
                        } else if (args[1] && !args[2]) {
                            try {
                                const countryName = args[1];
                                const params = {
                                    api_key: getConfig().apikey,
                                    action: 'list_operator',
                                    country: countryName
                                };

                                const response = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);

                                if (!response.status) {
                                    return reply(`❌ Gagal memuat daftar operator: \n\n${response.msg || response.data.msg || 'Terjadi kesalahan pada server'}`);
                                }

                                let teks = `*LIST OPERATOR*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

Negara: *${countryName}*

Silahkan pilih operator:

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`
`;

                                const sections = [{
                                    title: "Pilih Operator",
                                    rows: response.data.map(operator => ({
                                        title: operator.charAt(0).toUpperCase() + operator.slice(1),
                                        rowId: `mainmenuv2 country ${countryName} ${operator}`,
                                        description: `Operator ${operator} untuk ${countryName}`
                                    }))
                                }];

                                const listMessage = {
                                    text: teks,
                                    buttonText: "Klik Disini",
                                    sections
                                };

                                ClientBot.sendMessage(from, listMessage);
                            } catch (error) {
                                reply("❌ Terjadi kesalahan saat memuat daftar operator. Silahkan coba lagi nanti.");
                            }
                        } else if (args[1] && args[2] && !args[3]) {

                            try {
                                const countryName = args[1];
                                const operator = args[2];
                                const params = {
                                    api_key: getConfig().apikey,
                                    action: 'services',
                                    country: countryName,
                                    operator: operator
                                };

                                const response = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);

                                if (!response.status) {
                                    return reply(`❌ Gagal memuat daftar layanan: \n\n${response.msg || response.data.msg || 'Terjadi kesalahan pada server'}`);
                                }
                                
                                let teks = `*LIST SERVICES*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

Negara: *${countryName}*
Operator: *${operator}*

Silahkan pilih layanan:

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭
*\Created By: VirtuSIM\*
`;

                                if(response.data.length < 1){
                                    return reply("❌ Tidak ada layanan tersedia untuk negara ini. Silahkan pilih negara lain.");
                                }
                                
                                const sections = [{
                                    title: "Pilih Layanan",
                                    rows: response.data.map(service => ({
                                        title: service.name,
                                        rowId: `mainmenuv2 country ${countryName} ${operator} ${service.id}`,
                                        description: `💵 Rp ${formatToRupiah(service.price)} | 📦 Stok: ${service.tersedia}`
                                    }))
                                }];

                                const listMessage = {
                                    text: teks,
                                    buttonText: "Klik Disini",
                                    sections
                                };

                                ClientBot.sendMessage(from, listMessage);
                            } catch (error) {
                                reply("❌ Terjadi kesalahan saat memuat daftar layanan. Silahkan coba lagi nanti.");
                            }
                        } else if (args[1] && args[2] && args[3]) {
                            try {
                                const countryName = args[1];
                                const operator = args[2];
                                const serviceId = args[3];

                                const params = {
                                    api_key: getConfig().apikey,
                                    action: 'order',
                                    operator: operator,
                                    service: serviceId
                                };

                                const response = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);

                                if (!response.status) {
                                    return reply(`❌ Gagal membuat order: \n\n${response.msg || response.data.msg || 'Terjadi kesalahan pada server'}`);
                                }

                                let teks = `*BERHASIL MEMBUAT ORDER*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

┣❏ *🆔 ID Order*: ${response.data.id}
┣❏ *🛠️ Service*: ${response.data.service_name} (${response.data.service_id})
┣❏ *📍 Number*: ${response.data.number}
┣❏ *📛 Operator*: ${response.data.operator}
┣❏ *🌍 Country*: ${countryName}
┣❏ *💰 Price*: Rp ${formatToRupiah(response.data.price || 0)}
┣❏ *📊 Status*: Pending

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

*INSTRUKSI:*
• Klik Ready untuk mulai menerima OTP
• Klik Cancel jika ingin membatalkan order

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭ 

\`Created By: VirtuSIM\`
`;

                                ClientBot.sendMessage(from, {
                                    text: teks,
                                    buttons: [
                                        { 
                                            buttonId: `otp set_status ${response.data.id} 1`, 
                                            buttonText: { 
                                                displayText: "🟢 Ready OTP" 
                                            }, 
                                            type: 1 
                                        },
                                        {
                                            buttonId: `otp set_status ${response.data.id} 2`,
                                            buttonText: {
                                                displayText: "🔴 Cancel Order"
                                            },
                                            type: 1
                                        }
                                    ],
                                    headerType: 1
                                }, { quoted: msg });

                            } catch (error) {
                                reply("❌ Terjadi kesalahan saat membuat order. Silahkan coba lagi nanti.");
                            }
                        }
                        break;
                    }

                    case 'history': {
                        try {
                            const params = {
                                api_key: getConfig().apikey,
                                action: 'order_history'
                            };
                            reply("Retrieving order history, please wait...");

                            const orders = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);
                            if (!orders.status || !Array.isArray(orders.data) || orders.data.length === 0) {
                                return reply('Tidak ada riwayat order yang ditemukan.');
                            }

                            const displayOrders = orders.data.slice(0, 5);
                            const totalOrders = orders.data.length;
                            let historyText = `📝 \*Riwayat Order (${displayOrders.length}${totalOrders > 5 ? ` dari ${totalOrders}` : ''} terakhir)\*\n\n`;
                            displayOrders.forEach((order, index) => {
                                historyText += `🔢 ORDER ID : ${order.id}\n`;
                                historyText += `📱 Number : +${order.data}\n`;
                                historyText += `🛍️ Service : ${order.service_name}\n`;
                                historyText += `📊 Status : ${order.status}\n`;
                                historyText += `🔑 OTP : ${order.sms || '-'}\n`;
                                historyText += `⏰ Time : ${order.created_at}\n`;
                                if (index < displayOrders.length - 1) {
                                    historyText += `\n▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭\n\n`;
                                }
                            });
                            reply(historyText);
                        } catch (error) {
                            reply('Terjadi kesalahan saat mengambil riwayat order.');
                        }
                        break;
                    }

                    default: {
                        let teks = `✦✧✦ *VIRTUSIM* ✦✧✦
                        
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

Silahkan Pilih Menu :

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`
`;

                        const sections = [{
                            title: "Klik untuk memilih menu",
                            rows: [
                                {
                                    title: "Order Number",
                                    rowId: "mainmenuv2 country",
                                    description: "Start order number."
                                },
                                {
                                    title: "History Order",
                                    rowId: "mainmenuv2 history",
                                    description: "See your order history."
                                },
                                {
                                    title: "Topup",
                                    rowId: "mainmenuv2 topup",
                                    description: "Topup your balance."
                                },
                                {
                                    title: "Tickets",
                                    rowId: "mainmenuv2 ticket",
                                    description: "Create ticket."
                                },
                                {
                                    title: "Check Profile",
                                    rowId: "mainmenuv2 profile",
                                    description: "See Profile."
                                },
                                {
                                    title: "Call Customer Service",
                                    rowId: "mainmenuv2 cs",
                                    description: "Contact our customer service for assistance."
                                },
                                {
                                    title: "Set New API Key",
                                    rowId: "key",
                                    description: "Set a new API key for the bot."
                                }
                            ]
                        }];

                        const listMessage = {
                            text: teks,
                            buttonText: "Pilih Menu",
                            sections
                        };

                        ClientBot.sendMessage(from, listMessage);
                        break;
                    }
                }
                break;
            }

            case 'ticket_message': {
                ClientBot.ticketData = ClientBot.ticketData || {};

                if (!ClientBot.ticketData[sender]) {
                    return reply("❌ Tidak ada sesi ticket aktif. Silahkan mulai dengan memilih menu ticket terlebih dahulu.");
                }

                if (ClientBot.ticketData[sender].step !== 'waiting_message') {
                    return reply("❌ Sesi ticket tidak valid. Silahkan mulai ulang dengan memilih menu ticket.");
                }

                if (!q || q.trim().length < 10) {
                    return reply("❌ Detail masalah terlalu pendek. Minimal 10 karakter. Silahkan jelaskan masalah Anda dengan lebih detail.");
                }

                const sanitizedMessage = q.trim().replace(/[<>]/g, '');
                if (sanitizedMessage.length > 1000) {
                    return reply("❌ Pesan terlalu panjang. Maksimal 1000 karakter.");
                }

                try {
                    const params = {
                        api_key: getConfig().apikey,
                        action: 'ticket_create',
                        subject: ClientBot.ticketData[sender].subject,
                        msg: sanitizedMessage
                    };

                    const response = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);

                    if (!response.status) {
                        delete ClientBot.ticketData[sender];
                        return reply(`❌ Gagal membuat ticket: \n\n ${(response.msg || response.data.msg) || 'Terjadi kesalahan pada server'}`);
                    }

                    const successMessage = `✅ *TICKET BERHASIL DIBUAT*
*DETAIL TICKET*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

┣❏ *📋 Subject*: ${ClientBot.ticketData[sender].subject}
┣❏ *📅 Created*: ${new Date().toLocaleString('id-ID')}

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`
`;
                    reply(successMessage);
                    delete ClientBot.ticketData[sender];

                } catch (error) {
                    reply("❌ Terjadi kesalahan saat membuat ticket. Silahkan coba lagi nanti.");
                    delete ClientBot.ticketData[sender];
                }
            }
            break;

            case 'topup_amount': {
                ClientBot.topupData = ClientBot.topupData || {};

                if (!ClientBot.topupData[sender]) {
                    return reply("❌ Tidak ada sesi topup aktif. Silahkan mulai dengan memilih menu topup terlebih dahulu.");
                }

                if (ClientBot.topupData[sender].step !== 'waiting_amount') {
                    return reply("❌ Sesi topup tidak valid. Silahkan mulai ulang dengan memilih menu topup.");
                }

                if (!q || isNaN(q)) {
                    return reply("❌ Jumlah tidak valid. Masukkan angka saja tanpa titik/koma.\nContoh: topup_amount 50000");
                }

                const amount = parseInt(q);

                if (amount < 5000) {
                    return reply("❌ Jumlah minimal topup adalah Rp 5.000");
                }

                if (amount > 10000000) {
                    return reply("❌ Jumlah maksimal topup adalah Rp 10.000.000");
                }

                ClientBot.topupData[sender].amount = amount;
                ClientBot.topupData[sender].step = 'waiting_phone';

                reply(`📱 *Jumlah Topup: Rp ${formatToRupiah(amount)}*

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

Silahkan masukkan nomor WhatsApp dengan format:
*topup_phone [nomor]*

Contoh:
topup_phone 6281234567890

📋 Ketentuan:
• Nomor harus dimulai dengan 62
• Tanpa spasi atau karakter khusus
• Nomor yang terdaftar di WhatsApp

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

⏰ Sesi ini akan berakhir dalam 5 menit jika tidak ada respon.

\`Created By: VirtuSIM\`
`);

                // Reset timeout
                setTimeout(() => {
                    if (ClientBot.topupData[sender] && ClientBot.topupData[sender].step === 'waiting_phone') {
                        delete ClientBot.topupData[sender];
                        reply("⏰ Sesi topup telah berakhir. Silahkan mulai ulang dengan memilih menu topup.");
                    }
                }, 5 * 60 * 1000);
            }
            break;

            case 'topup_phone': {
                ClientBot.topupData = ClientBot.topupData || {};

                if (!ClientBot.topupData[sender]) {
                    return reply("❌ Tidak ada sesi topup aktif. Silahkan mulai dengan memilih menu topup terlebih dahulu.");
                }

                if (ClientBot.topupData[sender].step !== 'waiting_phone') {
                    return reply("❌ Sesi topup tidak valid. Silahkan mulai ulang dengan memilih menu topup.");
                }

                if (!q) {
                    return reply("❌ Nomor WhatsApp tidak boleh kosong.\nContoh: topup_phone 6281234567890");
                }

                const phoneNumber = q.replace(/[^\d]/g, '');

                if (!phoneNumber.startsWith('62')) {
                    return reply("❌ Nomor harus dimulai dengan 62.\nContoh: topup_phone 6281234567890");
                }

                if (phoneNumber.length < 10 || phoneNumber.length > 15) {
                    return reply("❌ Nomor WhatsApp tidak valid. Panjang nomor harus antara 10-15 digit.");
                }

                try {
                    const params = {
                        api_key: getConfig().apikey,
                        action: 'deposit',
                        method: ClientBot.topupData[sender].methodId,
                        amount: ClientBot.topupData[sender].amount,
                        phone: phoneNumber
                    };

                    const response = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);

                    if (!response.status) {
                        delete ClientBot.topupData[sender];
                        return reply(`❌ Gagal membuat deposit: \n\n${response.msg || response.data.msg || 'Terjadi kesalahan pada server'}`);
                    }

                    // Success - send QR code
                    const successMessage = `✅ *DEPOSIT BERHASIL DIBUAT*

*DETAIL DEPOSIT*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

┣❏ *💰 Jumlah*: Rp ${formatToRupiah(ClientBot.topupData[sender].amount)}
┣❏ *📱 Nomor*: ${phoneNumber}
┣❏ *🆔 ID Deposit*: ${response.data?.id || 'N/A'}
┣❏ *📅 Dibuat*: ${new Date().toLocaleString('id-ID')}

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`

Silahkan scan QR Code dibawah untuk melakukan pembayaran:`;

                    await reply(successMessage);

                    // Send QR code if available
                    if (response.data?.qr) {
                        try {
                            const qrBuffer = await getBuffer(response.data.qr);
                            await ClientBot.sendMessage(from, {
                                image: qrBuffer,
                                caption: `📋 *INSTRUKSI PEMBAYARAN*

1. Scan QR Code diatas menggunakan aplikasi pembayaran
2. Saldo akan otomatis masuk setelah pembayaran berhasil
3. Jika ada masalah, hubungi customer service

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`

💬 Butuh bantuan? Ketik *.menu* lalu pilih Customer Service`
                            }, { quoted: msg });
                        } catch (error) {
                            reply(`QR Code URL: ${response.data.qr}\n\nSilahkan buka link diatas untuk melakukan pembayaran.`);
                        }
                    }

                    delete ClientBot.topupData[sender];
                } catch (error) {
                    reply("❌ Terjadi kesalahan saat membuat deposit. Silahkan coba lagi nanti.");
                    delete ClientBot.topupData[sender];
                }
            }
            break;

            case 'otp': {
                switch (args[0]) {
                    case 'set_status': {
                        if (!args[1]) return reply("❌ Masukan ID order!");
                        if (!args[2]) return reply("❌ Masukan status code!");

                        const orderId = args[1];
                        const statusCode = parseInt(args[2]);


                        const validStatuses = [1, 2, 3, 4];
                        if (!validStatuses.includes(statusCode)) {
                            return reply("❌ Status code tidak valid! (1=ready, 2=cancel, 3=resend, 4=finish)");
                        }

                        try {
                            const params = {
                                api_key: getConfig().apikey,
                                action: 'set_status',
                                id: orderId,
                                status: statusCode
                            };

                            const response = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);

                            if (!response.status) {
                                return reply(`❌ Gagal \n\n${(response.msg || response.data.msg) || 'Terjadi kesalahan pada server'}`);
                            }

                            let statusText = '';
                            let responseMsg = '';
                            switch (statusCode) {
                                case 1:
                                    statusText = 'Ready - Siap menerima OTP';
                                    responseMsg = 'Berhasil ubah status menjadi ready';
                                    break;
                                case 2:
                                    statusText = 'Cancelled - Order dibatalkan';
                                    responseMsg = 'Sukses batalkan orderan';
                                    break;
                                case 3:
                                    statusText = 'Resend - Request OTP ulang';
                                    responseMsg = 'Sukses resend otp';
                                    break;
                                case 4:
                                    statusText = 'Finished - Order selesai';
                                    responseMsg = 'Berhasil menyelesaikan orderan';
                                    break;
                            }

                            let teks = `✅ *Berhasil*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

┣❏ *🆔 Order ID*: ${orderId}
┣❏ *📊 Status*: ${statusText}
┣❏ *📝 Response*: ${responseMsg}

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`
`;

                            if (statusCode === 1 || statusCode === 3) {
                                teks += `\n\n📱 *Tip*: Ketik \`otp ${orderId}\` untuk memeriksa OTP \natau klik tombol Cek OTP dibawah.`;
                                ClientBot.sendMessage(from, {
                                    text: teks,
                                    buttons: [
                                        {
                                            buttonId: `otp ${orderId}`,
                                            buttonText: {
                                                displayText: "🟢 Cek OTP"
                                            },
                                            type: 1
                                        }
                                    ],
                                    headerType: 1
                                }, { quoted: msg });
                                return;
                            }
                            reply(teks);

                        } catch (error) {
                            reply("❌ Terjadi kesalahan saat mengubah status. Silahkan coba lagi nanti.");
                        }
                        break;
                    }

                    default: {
                        if (args[0] && /^\d+$/.test(args[0])) {
                            const orderId = args[0];

                            try {
                                const params = {
                                    api_key: getConfig().apikey,
                                    action: 'status',
                                    id: orderId
                                };

                                const response = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);

                                if (!response.status) {
                                    return reply(`❌ Order tidak ditemukan atau sudah expired.`);
                                }

                                const order = response.data;

                                if (order.status === 'Error' || order.status === 'error') {
                                    return reply(`❌ *Check *\n\n🆔 Order ID: *${order.id}*\n\n Order ini sudah dibatalkan atau expired. Silahkan buat order baru.`);
                                }

                                let message = `📋 *STATUS ORDER*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

🆔 Order ID: *${order.id}*
📱 Nomor: *+${order.number || order.data}*
🛍️ Layanan: *${order.service_name}*
📊 Status: *${order.status}*
`;

                                if (order.sms && order.sms !== '-' && order.sms !== null) {
                                    message += `📨 SMS/OTP: *${order.sms}*\n`;
                                } else {
                                    message += `📨 SMS/OTP: _Belum tersedia_\n`;
                                }

                                const createdTime = new Date(order.created_at || Date.now()).getTime();
                                const currentTime = Date.now();
                                const elapsedMinutes = Math.floor((currentTime - createdTime) / (1000 * 60));
                                const remainingTime = Math.max(0, 19 - elapsedMinutes);
                                message += `⏰ Waktu tersisa: ${remainingTime} menit\n`;

                                message += `\n▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭\n\n`;

                                let buttons = [];

                                if (order.status === 'pending') {
                                    message += `Klik Ready untuk mulai menerima OTP atau Cancel untuk membatalkan order ini.`;
                                    message += `\n\n▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭\n\n\`Created By: VirtuSIM\``;

                                    buttons = [
                                        {
                                            buttonId: `otp set_status ${order.id} 1`,
                                            buttonText: {
                                                displayText: "🟢 Ready OTP"
                                            },
                                            type: 1
                                        },
                                        {
                                            buttonId: `otp set_status ${order.id} 2`,
                                            buttonText: {
                                                displayText: "🔴 Cancel Order"
                                            },
                                            type: 1
                                        }
                                    ]
                                    
                                } else if (order.sms && order.sms !== '-' && order.sms !== null) {
                                    message += `Klik Resend untuk meminta pengiriman ulang OTP atau Finish untuk menyelesaikan Order ini.`;
                                    message += `\n\n▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭\n\n\`Created By: VirtuSIM\``;

                                    buttons = [
                                        {
                                            buttonId: `otp set_status ${order.id} 3`,
                                            buttonText: {
                                                displayText: "🟢 Resend OTP"
                                            },
                                            type: 1
                                        },
                                        {
                                            buttonId: `otp set_status ${order.id} 4`,
                                            buttonText: {
                                                displayText: "🟢 Selesaikan Order"
                                            },
                                            type: 1
                                        }
                                    ]
                                } else {
                                    message += `Klik Cek Ulang OTP untuk memeriksa status OTP kembali atau Cancel untuk membatalkan order ini.`;
                                    message += `\n\n▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭\n\n\`Created By: VirtuSIM\``;

                                    buttons = [
                                        {
                                            buttonId: `otp ${orderId}`,
                                            buttonText: {
                                                displayText: "🟢 Cek Ulang OTP"
                                            },
                                            type: 1
                                        },
                                        {
                                            buttonId: `otp set_status ${order.id} 2`,
                                            buttonText: {
                                                displayText: "🔴 Cancel Order"
                                            },
                                            type: 1
                                        }
                                    ]
                                }

                                ClientBot.sendMessage(from, {
                                    text: message,
                                    buttons: buttons,
                                    headerType: 1
                                }, { quoted: msg });
                                
                            } catch (error) {
                                console.log(error, "Error fetching order status");
                                reply("❌ Terjadi kesalahan saat mengecek status order.");
                            }
                        } else {
                            reply(`❌ Format tidak valid!`)
                        }
                        break;
                    }
                }
                break;
            }
            case 'cancel': {
                if (!args[0]) {
                    return reply("❌ Format tidak valid!\n\n*Penggunaan:*\n`cancel [orderID]`\n\nContoh:\n`cancel 12345`");
                }

                if (!/^\d+$/.test(args[0])) {
                    return reply("❌ Order ID harus berupa angka!");
                }

                const orderId = args[0];

                try {
                    const params = {
                        api_key: getConfig().apikey,
                        action: 'set_status',
                        id: orderId,
                        status: 2
                    };

                    const response = await fetchJson(`${getConfig().baseUrl}/json.php?${new URLSearchParams(params)}`);

                    if (!response.status) {
                        return reply(`❌ Gagal membatalkan order \n\n${response.msg || response.data?.msg || 'Terjadi kesalahan pada server'}`);
                    }

                    const successMessage = `✅ *ORDER DIBATALKAN*
▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

┣❏ *🆔 Order ID*: ${orderId}
┣❏ *📊 Status*: Cancelled - Order dibatalkan
┣❏ *📝 Response*: Sukses batalkan orderan

▬▭▬▭▬▭ ✦✧✦ ▬▭▬▭▬▭

\`Created By: VirtuSIM\`
`;

                    reply(successMessage);

                    if (ClientBot.nokos[sender]) {
                        clearTimeout(ClientBot.nokos[sender][1]);
                        delete ClientBot.nokos[sender];
                    }

                } catch (error) {
                    reply("❌ Terjadi kesalahan saat membatalkan order. Silahkan coba lagi nanti.");
                }
                break;
            }
        }
    } catch (err) {
        console.error('Error:', err);
        ClientBot.sendMessage(msg.key.remoteJid, { text: "Terjadi kesalahan dalam memproses pesan." }, { quoted: msg });
    }
};
