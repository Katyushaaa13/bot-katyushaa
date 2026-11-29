import ytdl from '@distube/ytdl-core';
import fetch from 'node-fetch';

export default async function downloaderHandler(sock, msg, command, args, sender, isGroup, pushName) {
  const reply = (text) => sock.sendMessage(sender, { text }, { quoted: msg });
  if (!args) return reply('Masukkan URL.');

  try {
    switch (command) {
      case 'tiktok':
      case 'tt': {
        const apiUrl = `https://api.nexray.eu.cc/downloader/tiktok?url=${encodeURIComponent(args)}`;
        const res = await fetch(apiUrl);
        const data = await res.json();

        // Ubah data JSON menjadi teks untuk dicari linknya
        const jsonString = JSON.stringify(data);
        
        // Cari semua link (http/https) di dalam teks JSON
        const urlMatches = jsonString.match(/https?:\/\/[^"\s\\]+/g);
        
        let videoUrl = null;
        let authorName = 'Katyusha BOT'; // Default author jika tidak ditemukan

        if (urlMatches) {
            // Filter: Cari link yang mengandung .mp4 atau video/play, dan BUKAN gambar
            for (const link of urlMatches) {
                const lowerLink = link.toLowerCase();
                
                const isVideo = lowerLink.includes('.mp4') || lowerLink.includes('video') || lowerLink.includes('play');
                const isImage = lowerLink.includes('.jpg') || lowerLink.includes('.jpeg') || lowerLink.includes('.png') || lowerLink.includes('.webp');

                if (isVideo && !isImage) {
                    videoUrl = link;
                    break; // Link video ditemukan, hentikan pencarian
                }
            }
        }

        // Coba ambil nama author dari JSON (tebak-tebakan umum)
        const authorMatch = jsonString.match(/"author":\s*"([^"]+)"/i) 
                         || jsonString.match(/"nickname":\s*"([^"]+)"/i) 
                         || jsonString.match(/"username":\s*"([^"]+)"/i);
        
        if (authorMatch && authorMatch[1]) {
            authorName = authorMatch[1];
        } else if (data.author) {
            authorName = data.author;
        } else if (data.data && data.data.author) {
            authorName = data.data.author;
        }

        // Jika link video masih tidak ketemu, kirim error & log JSON ke terminal
        if (!videoUrl) {
            console.log('📦 JSON Mentah (Gagal ambil video):', jsonString);
            throw new Error('Gagal menemukan link video MP4. Tolong kirim log terminal ke admin.');
        }

        // Bersihkan karakter escape (misal \/ jadi /)
        videoUrl = videoUrl.replace(/\\/g, '');

        console.log('✅ Link Video Ditemukan:', videoUrl);

        await sock.sendMessage(sender, {
          video: { url: videoUrl },
          caption: `🎵 Success download by Katyushaa`
        }, { quoted: msg });
        break;
      }

      case 'ytmp3': {
        const info = await ytdl.getInfo(args);
        const audioStream = ytdl(args, { filter: 'audioonly', quality: 'highestaudio' });
        await sock.sendMessage(sender, {
          audio: audioStream,
          mimetype: 'audio/mp4',
          fileName: `${info.videoDetails.title}.mp3`
        }, { quoted: msg });
        break;
      }

      case 'ytmp4': {
        const info = await ytdl.getInfo(args);
        const videoStream = ytdl(args, { filter: 'videoandaudio', quality: 'highest' });
        await sock.sendMessage(sender, {
          video: videoStream,
          caption: info.videoDetails.title
        }, { quoted: msg });
        break;
      }

      default:
        await reply(`Downloader .${command} belum diimplementasikan.`);
    }
  } catch (error) {
    console.error('❌ Error Downloader:', error.message);
    await reply(`Error: ${error.message}`);
  }
}
