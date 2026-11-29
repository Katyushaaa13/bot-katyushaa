import ytdl from '@distube/ytdl-core';
import ytSearch from 'yt-search';
import fetch from 'node-fetch';

export default async function youtubeHandler(sock, msg, command, args, sender, isGroup, pushName) {
  const reply = (text) => sock.sendMessage(sender, { text }, { quoted: msg });
  if (!args) return reply('Masukkan judul atau URL YouTube.');

  try {
    let videoUrl = args;
    let title = args;

    if (!ytdl.validateURL(args)) {
      const searchResult = await ytSearch(args);
      if (!searchResult.videos.length) throw new Error('Video tidak ditemukan');
      videoUrl = searchResult.videos[0].url;
      title = searchResult.videos[0].title;
    } else {
      const info = await ytdl.getInfo(videoUrl);
      title = info.videoDetails.title;
    }

    await reply(`⏳ Memproses: *${title}*...`);

    switch (command) {
      case 'play':
      case 'pl':
      case 'play2':
      case 'ytmp3': {
        let audioUrl = null;
        let lastJson = '';
        
        // Daftar parameter yang mungkin dipakai API
        const params = ['q', 'text', 'search', 'query'];
        
        for (const param of params) {
            const apiUrl = `https://api.nexray.eu.cc/downloader/ytplay?${param}=${encodeURIComponent(args)}`;
            const res = await fetch(apiUrl);
            const data = await res.json();
            const jsonString = JSON.stringify(data);
            lastJson = jsonString;

            // Cek apakah API merespons sukses (status true)
            if (data.status === true || data.status === 'true') {
                // Cari link audio di dalam JSON
                const urlMatches = jsonString.match(/https?:\/\/[^"\s\\]+/g);
                if (urlMatches) {
                    for (const link of urlMatches) {
                        const lowerLink = link.toLowerCase();
                        if (lowerLink.includes('.m4a') || lowerLink.includes('.mp3') || lowerLink.includes('.mp4') || lowerLink.includes('audio')) {
                            audioUrl = link;
                            break;
                        }
                    }
                }
                if (audioUrl) break; // Kalau ketemu, stop looping
            }
        }

        if (!audioUrl) {
            console.log('📦 JSON Terakhir:', lastJson);
            return reply(`❌ Semua parameter gagal. JSON terakhir:\n${lastJson.substring(0, 300)}...`);
        }

        audioUrl = audioUrl.replace(/\\/g, ''); 

        await sock.sendMessage(sender, {
          audio: { url: audioUrl },
          mimetype: 'audio/mp4',
          fileName: `${title}.mp3`
        }, { quoted: msg });
        break;
      }

      case 'ytmp4': {
        const videoStream = ytdl(videoUrl, { filter: 'videoandaudio', quality: 'highest' });
        await sock.sendMessage(sender, {
          video: videoStream,
          caption: title
        }, { quoted: msg });
        break;
      }

      case 'album': {
        const info = await ytdl.getInfo(videoUrl);
        const thumbnail = info.videoDetails.thumbnails.pop().url;
        await sock.sendMessage(sender, { image: { url: thumbnail }, caption: `🎵 ${title}` }, { quoted: msg });
        break;
      }

      case 'yt': {
        await reply(`📹 ${title}\n🔗 ${videoUrl}`);
        break;
      }

      default:
        await reply(`Fitur YouTube .${command} belum diimplementasikan.`);
    }
  } catch (error) {
    console.error('❌ Error YouTube:', error.message);
    await reply(`Error: ${error.message}`);
  }
}
