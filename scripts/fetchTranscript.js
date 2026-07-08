import { YoutubeTranscript } from 'youtube-transcript';
import axios from 'axios';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const YT_API_KEY = process.env.YOUTUBE_API_KEY;

async function getVideoIds(channelId, maxResults = 30) {
  const url = `https://www.googleapis.com/youtube/v3/search?key=${YT_API_KEY}&channelId=${channelId}&part=id&order=date&maxResults=${maxResults}&type=video`;
  const res = await axios.get(url);
  return res.data.items.map(item => item.id.videoId);
}

async function getTranscript(videoId) {
  try {
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);
    return transcript.map(t => t.text).join(' ');
  } catch (e) {
    console.log(`No transcript for ${videoId}`);
    return null;
  }
}

async function run(channelId, personName) {
  const videoIds = await getVideoIds(channelId);
  const data = [];

  for (const id of videoIds) {
    const text = await getTranscript(id);
    if (text) data.push({ videoId: id, text });
  }

  fs.writeFileSync(`data/${personName}_transcripts.json`, JSON.stringify(data, null, 2));
  console.log(`Saved ${data.length} transcripts for ${personName}`);
}

// Find channel IDs first (via YouTube search), then run:
run('UC_CHANNEL_ID_HITESH', 'hitesh');
run('UC_CHANNEL_ID_PIYUSH', 'piyush');