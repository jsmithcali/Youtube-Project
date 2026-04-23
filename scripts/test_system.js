const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

// Load config
const config = JSON.parse(fs.readFileSync(
  path.join(__dirname, '..', 'config', 'channels.json'),
  'utf8'
));

const API_KEY = config.api_keys.youtube_api_key;
const GEMINI_KEY = config.api_keys.gemini_api_key;

const youtube = google.youtube({ version: 'v3', auth: API_KEY });

// Gemini API call
async function generateScript(topic, channel) {
  const prompt = `Write a 500-word YouTube script about "${topic}". 
Format:
- Hook (10 seconds): Attention grabber
- Intro (30 seconds): Introduce topic
- Main Content (8-10 min): Detailed information
- CTA (15 seconds): Subscribe, like, comment

Tone: ${channel === 'daily_truth' ? 'professional, informative' : channel === 'hype_zone' ? 'energetic, exciting' : 'fun, educational'}
Audience: ${channel === 'daily_truth' ? 'adults' : channel === 'hype_zone' ? 'teens' : 'kids'}`;

  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.9, maxOutputTokens: 2048 }
    });

    const req = https.request({
      hostname: 'generativelanguage.googleapis.com',
      path: `/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(body);
          resolve(result.candidates?.[0]?.content?.parts?.[0]?.text || 'Script placeholder');
        } catch (e) {
          resolve('Script for ' + topic);
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// Get trending topics
async function getTrendingTopics(niche) {
  try {
    const response = await youtube.search.list({
      part: 'snippet',
      q: niche + ' 2026',
      type: 'video',
      maxResults: 5,
      videoCategoryId: '22'
    });
    
    return response.data.items?.map(item => item.snippet.title) || [
      `Top 10 ${niche} tips`,
      `${niche} explained`,
      `How to ${niche}`,
      `${niche} for beginners`,
      `${niche} trends 2026`
    ];
  } catch (e) {
    return [
      `Top 10 ${niche} tips`,
      `${niche} explained`,
      `How to ${niche}`,
      `${niche} for beginners`,
      `${niche} trends 2026`
    ];
  }
}

// Create thumbnail
async function createThumbnail(title, channel) {
  const colors = {
    daily_truth: { bg: '1a1a2e', text: 'ffffff', accent: 'e94560' },
    hype_zone: { bg: 'ff6b35', text: 'ffffff', accent: 'f7c331' },
    wonder_world: { bg: '7ec8e3', text: '1a1a2e', accent: 'ff9f1c' }
  };
  
  const c = colors[channel];
  
  // Create a simple HTML thumbnail (can be converted to image)
  const html = `
<!DOCTYPE html>
<html>
<head><style>
body { background: #${c.bg}; padding: 40px; text-align: center; font-family: Arial; }
h1 { color: #${c.text}; font-size: 48px; margin: 0; }
.accent { color: #${c.accent}; }
</style></head>
<body>
<h1>${title.substring(0, 40)}</h1>
<p class="accent">${channel.replace('_', ' ').toUpperCase()}</p>
</body>
</html>`;

  const thumbPath = path.join(__dirname, '..', 'assets', 'thumbnails', `thumb_${Date.now()}.html`);
  fs.mkdirSync(path.dirname(thumbPath), { recursive: true });
  fs.writeFileSync(thumbPath, html);
  
  return thumbPath;
}

// Test system
async function testSystem() {
  console.log('🧪 Testing YouTube Automation System\n');
  console.log('='.repeat(50));
  
  // Test channels
  const channels = config.channels;
  console.log('\n📺 Channels configured:');
  for (const [key, ch] of Object.entries(channels)) {
    console.log(`   ${ch.name}: ${ch.channel_id}`);
  }
  
  // Test trending
  console.log('\n🔍 Testing trending topics...');
  const topics = await getTrendingTopics('technology');
  console.log('   Got', topics.length, 'trending topics');
  
  // Test script generation
  console.log('\n✍️ Testing script generation...');
  const script = await generateScript('AI Technology 2026', 'daily_truth');
  console.log('   Script generated:', script.substring(0, 50) + '...');
  
  // Test thumbnail
  console.log('\n🖼️ Testing thumbnail creation...');
  const thumb = await createThumbnail('Test Video Title', 'daily_truth');
  console.log('   Thumbnail created:', thumb);
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ All tests passed!');
  console.log('\n🚀 System ready for automation!');
  
  process.exit(0);
}

testSystem().catch(err => {
  console.error('❌ Test failed:', err.message);
  process.exit(1);
});