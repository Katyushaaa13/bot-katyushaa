import aihandler from './aihandler.js';
import downloaderhandler from './downloaderhandler.js';
import funhandler from './funhandler.js';
import gamehandler from './gamehandler.js';
import grouphandler from './grouphandler.js';
import menuhandler from './menuHandler.js';
import ownerhandler from './ownerhandler.js';
import profilehandler from './profilehandler.js';
import searchhandler from './searchhandler.js';
import toolshandler from './toolshandler.js';
import youtubehandler from './youtubehandler.js';
import db from '../utils/database.js';
import { config } from '../config.js';

const { prefix, owner } = config;

export default async function commandHandler(sock, msg, command, args, sender, isGroup, pushName) {
  const userJid = isGroup ? msg.key.participant : sender;
  
  if (!db.data.users) db.data.users = {};
  const userData = db.data.users[userJid];

  // ==========================================
  // 1. SISTEM PROTEKSI REGISTRASI (KUNCI UTAMA)
  // ==========================================
  const commandBebasRegistrasi = ['daftar', 'register'];
  
  // Jika user belum terdaftar DAN command-nya bukan 'daftar', maka tolak!
  if (!userData && !commandBebasRegistrasi.includes(command)) {
    return sock.sendMessage(sender, { 
      text: '⚠️ *AKSES DITOLAK!*\n\nKamu belum terdaftar di database bot.\n\nSilakan daftar terlebih dahulu:\nKetik: *.daftar nama.umur*\nContoh: *.daftar Budi.17*' 
    }, { quoted: msg });
  }

  // ==========================================
  // 2. CEK BAN
  // ==========================================
  if (db.data.bans && db.data.bans.includes(sender)) {
    return sock.sendMessage(sender, { text: 'Kamu di-ban dari bot ini.' }, { quoted: msg });
  }

  // ==========================================
  // 3. OWNER-ONLY COMMANDS
  // ==========================================
  const ownerOnly = ['banlist', 'reset-ai', 'reset-ai-group', 'setbotname', 'setbotowner', 'setpp', 'jadibot', 'scanbot', 'broadcast'];
  if (ownerOnly.includes(command) && !owner.includes(sender)) {
    return sock.sendMessage(sender, { text: 'Command ini khusus owner.' }, { quoted: msg });
  }

  // ==========================================
  // 4. DAFTAR COMMAND
  // ==========================================
  const commandMap = {
    // Registrasi
    'daftar': profilehandler, 'register': profilehandler,

    // Menu
    'menu': menuhandler, 'm': menuhandler, 'help': menuhandler,

    // AI
    'ai': aihandler, 'a': aihandler, 'aichara': aihandler,
    'deepseek': aihandler, 'ds': aihandler,
    'gemini': aihandler, 'gem': aihandler, 'gemma': aihandler,
    'gpt': aihandler, 'g': aihandler, 'llm': aihandler, 'qwen': aihandler,
    'reset-ai': aihandler, 'reset-ai-group': aihandler,

    // Downloader
    'tiktok': downloaderhandler, 'tt': downloaderhandler,
    'ytmp3': downloaderhandler, 'ytmp4': downloaderhandler,
    'instagram': downloaderhandler, 'ig': downloaderhandler,
    'facebook': downloaderhandler, 'fb': downloaderhandler,
    'spotify': downloaderhandler, 'sp': downloaderhandler,
    'twitter': downloaderhandler, 'tw': downloaderhandler,

    // Fun
    'meme': funhandler, 'dadu': funhandler, 'koin': funhandler,
    'roast': funhandler, 'ship': funhandler, 'suit': funhandler, 'reaction': funhandler,

    // Game
    'tebakgambar': gamehandler, 'tebakkata': gamehandler,
    'tebakbendera': gamehandler, 'tebaklirik': gamehandler,
    'asahotak': gamehandler, 'caklontong': gamehandler,
    'susunkata': gamehandler, 'tictactoe': gamehandler, 'ttt': gamehandler,
    'math': gamehandler, 'leaderboard': gamehandler, 'lb': gamehandler,

    // Group
    'tagall': grouphandler, 'ta': grouphandler,
    'hidetag': grouphandler, 'ht': grouphandler,
    'promote': grouphandler, 'prom': grouphandler,
    'demote': grouphandler, 'dem': grouphandler,
    'add': grouphandler,
    'kick': grouphandler, 'k': grouphandler,
    'linkgc': grouphandler, 'revoke': grouphandler,
    'open': grouphandler, 'close': grouphandler,
    'antilink': grouphandler, 'welcome': grouphandler,
    'set-welcome': grouphandler, 'set-goodbye': grouphandler,
    'groupinfo': grouphandler, 'gi': grouphandler,
    'setsubject': grouphandler, 'setdesc': grouphandler,
    'leave-group': grouphandler,

    // Owner
    'owner': ownerhandler, 'banlist': ownerhandler, 'setbotname': ownerhandler,

    // Profile
    'profile': profilehandler, 'p': profilehandler,
    'setname': profilehandler, 'setbio': profilehandler,
    'setage': profilehandler, 'setgender': profilehandler,
    'afk': profilehandler, 'level': profilehandler, 'getpp': profilehandler,

    // Search
    'google': searchhandler, 'gl': searchhandler,
    'jadwalsholat': searchhandler, 'js': searchhandler,
    'lyric': searchhandler, 'ly': searchhandler,
    'wallhaven': searchhandler, 'wh': searchhandler,
    'yts': searchhandler, 'ytms': searchhandler,

    // Tools
    'ping': toolshandler, 'who': toolshandler, 'sticker': toolshandler, 's': toolshandler,
    'qr': toolshandler, 'translate': toolshandler, 'tr': toolshandler,
    'base64': toolshandler, 'b64': toolshandler, 'upper': toolshandler, 'lower': toolshandler,
    'ssweb': toolshandler, 'ss': toolshandler, 'tts': toolshandler,
    'emojimix': toolshandler, 'emix': toolshandler, 'calculator': toolshandler, 'calc': toolshandler,
    'delete': toolshandler, 'del': toolshandler,

    // YouTube
    'play': youtubehandler, 'pl': youtubehandler,
    'play2': youtubehandler, 'yt': youtubehandler, 'album': youtubehandler,
  };

  // ==========================================
  // 5. EKSEKUSI COMMAND
  // ==========================================
  const handler = commandMap[command];
  
  if (handler) {
    try {
      // Tampilkan "Wait a Moment" (Kecuali command tertentu)
      const noWaitCommands = ['menu', 'm', 'help', 'ping', 'owner', 'self', 'daftar', 'register'];
      
      if (!noWaitCommands.includes(command)) {
        const waitThumb = 'https://i.postimg.cc/zfQcP26v/4b86c02335a3300336fe4012d01b1977.jpg';
        await sock.sendMessage(sender, {
            document: { url: waitThumb },
            mimetype: 'image/jpeg', 
            fileName: 'Wait a Moment.jpg', 
            caption: '🧸 *Wait a Moment*\nPermintaan sedang diproses.'
        }, { quoted: msg });
      }

      // Jalankan fitur
      await handler(sock, msg, command, args, sender, isGroup, pushName);
      
    } catch (error) {
      console.error(`Error executing command ${command}:`, error);
      await sock.sendMessage(sender, { text: `❌ Error: ${error.message}` }, { quoted: msg });
    }
  }
}
