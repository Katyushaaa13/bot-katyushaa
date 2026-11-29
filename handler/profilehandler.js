import db from '../utils/database.js';

export default async function profileHandler(sock, msg, command, args, sender, isGroup, pushName) {
  const reply = (text) => sock.sendMessage(sender, { text }, { quoted: msg });
  const userJid = isGroup ? msg.key.participant : sender;

  if (!db.data.users) db.data.users = {};
  const userData = db.data.users[userJid];

  try {
    switch (command) {
      case 'daftar':
      case 'register': {
        if (userData && userData.registered) {
          return reply(`✅ Kamu sudah terdaftar.\nNama: *${userData.name}*\nUmur: *${userData.age}*`);
        }

        if (!args) return reply('Format salah!\nGunakan: *.daftar nama.umur*\nContoh: *.daftar Budi.17*');

        const parts = args.split('.');
        if (parts.length < 2) return reply('Format salah! Pastikan pakai titik (.).');

        const nama = parts[0].trim();
        const umur = parts[1].trim();

        if (isNaN(umur)) return reply('❌ Umur harus berupa angka!');

        db.data.users[userJid] = {
          name: nama,
          age: parseInt(umur),
          registered: true,
          level: 1,
          limit: 20,
          bio: 'Halo, saya pengguna baru!',
          gender: 'Belum diisi'
        };
        db.save();

        await reply(`✅ *REGISTRASI BERHASIL*\n\nSelamat datang, *${nama}*!\nKetik *.menu* untuk melihat fitur.`);
        break;
      }

      case 'profile':
      case 'p': {
        if (!userData || !userData.registered) {
          return reply('Kamu belum terdaftar. Silakan ketik *.daftar nama.umur* terlebih dahulu.');
        }

        // 100% HANYA TEKS (Bebas dari ETIMEDOUT)
        let text = `👤 *Profil ${userData.name}*\n\n`;
        text += `📱 Nomor: ${userJid.split('@')[0]}\n`;
        text += `🎂 Umur: ${userData.age}\n`;
        text += `⚧ Gender: ${userData.gender || 'Belum diisi'}\n`;
        text += `📝 Bio: ${userData.bio || 'Kosong'}\n`;
        text += `⭐ Level: ${userData.level || 1}\n`;
        text += `🎯 Limit: ${userData.limit || 20}`;
        
        await reply(text);
        break;
      }

      default:
        await reply(`Fitur profil .${command} belum diimplementasikan.`);
    }
  } catch (error) {
    console.error('Error profilehandler:', error);
    await reply(`❌ Error: ${error.message}`);
  }
}
