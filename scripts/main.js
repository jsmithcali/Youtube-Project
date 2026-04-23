const { OAuth2Client } = require('google-auth-library');
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const https = require('https');

// ============== CONFIG ==============
const CONFIG = {
  channels: {
    daily_truth: {
      id: 'UCOitvXUP0Xm96G-aokOmR4g',
      name: 'Daily Truth',
      niches: ['finance', 'tech', 'true_crime', 'health', 'business'],
      categoryId: '22',
      keywords: ['news', 'talk', 'education']
    },
    hype_zone: {
      id: 'UCkGNNcHDkXaN-pg5KYpsfEw',
      name: 'Hype Zone',
      niches: ['gaming', 'music', 'tech', 'sports', 'anime'],
      categoryId: '20',
      keywords: ['gaming', 'music', 'entertainment']
    },
    wonder_world: {
      id: 'UCcDl4O6VS_iQR9Frt4tJdiA',
      name: 'Wonder World',
      niches: ['animals', 'stories', 'educational', 'songs'],
      categoryId: '27',
      keywords: ['kids', 'learning', 'fun']
    }
  },
  api: {
    youtubeApiKey: 'AIzaSyC6cFFmWaOVCO4vnPJgb1ps7TKWB_WBSDo',
    geminiKey: 'AIzaSyAZzBLArNEvrgZXKJp_qFoLX8XalZ0oPD4',
    oauthClientId: '61392229027-ojv657qqfchjtlfr6uefojmulqdgdm47.apps.googleusercontent.com',
    oauthClientSecret: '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'
  }
};

// OAuth setup
const oauth2Client = new OAuth2Client(
  CONFIG.api.oauthClientId,
  CONFIG.api.oauthClientSecret
);

const refreshToken = fs.readFileSync(
  path.join(__dirname, '..', 'config', 'refresh_token.txt'),
  'utf8'
).trim();

oauth2Client.setCredentials({ refresh_token: refreshToken });

const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

// ============== AI FUNCTIONS ==============

// Generate script with Gemini
async function generateScript(topic, channelKey) {
  const channel = CONFIG.channels[channelKey];
  
  const tones = {
    daily_truth: 'professional, informative, authoritative',
    hype_zone: 'energetic, exciting, casual',
    wonder_world: 'fun, educational, friendly'
  };
  
  const prompt = `Write a 150-word YouTube video script about "${topic}". 

Format:
- Hook (10 sec): Attention-grabbing opening
- Intro (20 sec): Welcome + what we'll cover
- Content (2 min): Main information about ${topic}
- CTA (10 sec): Like, subscribe, comment

Tone: ${tones[channelKey]}
Audience: ${channelKey === 'daily_truth' ? 'adults 25+' : channelKey === 'hype_zone' ? 'teens and young adults' : 'children ages 3-12'}`;

  return new Promise((resolve) => {
    const data = JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.9, maxOutputTokens: 1024 }
    });

    const req = https.request({
      hostname: 'generativelanguage.googleapis.com',
      path: `/v1beta/models/gemini-2.0-flash:generateContent?key=${CONFIG.api.geminiKey}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(body);
          resolve(result.candidates?.[0]?.content?.parts?.[0]?.text || getDefaultScript(topic));
        } catch (e) {
          resolve(getDefaultScript(topic));
        }
      });
    });
    req.on('error', () => resolve(getDefaultScript(topic)));
    req.write(data);
    req.end();
  });
}

function getDefaultScript(topic) {
  return `Welcome to our channel! Today we're diving into "${topic}" - this is something everyone needs to know about.

In this video, we'll cover the key points that make ${topic} so important. Whether you're a beginner or already familiar, you're going to learn something valuable here.

Stay tuned until the end for our final thoughts, and don't forget to like and subscribe for more content like this!

Let's get started with ${topic}...`;
}

// Get trending topics
async function getTrendingTopics(niche) {
  try {
    const response = await youtube.search.list({
      part: 'snippet',
      q: niche + ' 2026 trending',
      type: 'video',
      maxResults: 10,
      order: 'viewCount'
    });
    
    return response.data.items?.map(item => ({
      title: item.snippet.title,
      channel: item.snippet.channelTitle,
      id: item.id.videoId
    })) || [];
  } catch (e) {
    return getFallbackTopics(niche);
  }
}

function getFallbackTopics(niche) {
  const topics = {
    finance: ['Best Investment Strategies 2026', 'How to Save Money Fast', 'Financial Tips for Beginners'],
    tech: ['AI Technology Trends', 'Best Gadgets 2026', 'Tech Reviews'],
    gaming: ['Best Games 2026', 'New Game Releases', 'Gaming Tips'],
    music: ['Top Songs 2026', 'New Music Reviews', 'Music Trends'],
    stories: ['Bedtime Stories for Kids', 'Adventure Stories', 'Fun Short Stories'],
    educational: ['Science Experiments', 'Learn Colors', 'ABC Fun'],
    animals: ['Amazing Animal Facts', 'Wildlife Documentary', 'Cute Animals'],
    health: ['Health Tips 2026', 'Fitness Motivation', 'Healthy Living']
  };
  
  return (topics[niche] || [`${niche} Tutorial`, `Learn ${niche}`, `${niche} Guide`])
    .map(title => ({ title, channel: '', id: '' }));
}

// Create thumbnail
function createThumbnail(title, channelKey) {
  const colors = {
    daily_truth: { bg: '#1a1a2e', text: '#ffffff', accent: '#e94560' },
    hype_zone: { bg: '#ff6b35', text: '#ffffff', accent: '#f7c331' },
    wonder_world: { bg: '#7ec8e3', text: '#ffffff', accent: '#ff9f1c' }
  };
  
  const c = colors[channelKey];
  const shortTitle = title.substring(0, 35) + (title.length > 35 ? '...' : '');
  
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${c.bg}"/>
        <stop offset="100%" style="stop-color:#0a0a15"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#bg)"/>
    <rect x="0" y="620" width="1280" height="100" fill="${c.accent}"/>
    <text x="640" y="200" text-anchor="middle" font-family="Arial Black" font-size="100" fill="${c.text}">${shortTitle}</text>
    <text x="640" y="680" text-anchor="middle" font-family="Arial" font-size="40" fill="${c.text}">${CONFIG.channels[channelKey].name.toUpperCase()}</text>
    <text x="100" y="100" font-family="Arial Black" font-size="50" fill="${c.accent}">▶ WATCH NOW</text>
  </svg>`;
  
  const thumbPath = path.join(__dirname, '..', 'assets', 'thumbnails', `${channelKey}_${Date.now()}.svg`);
  fs.mkdirSync(path.dirname(thumbPath), { recursive: true });
  fs.writeFileSync(thumbPath, svg);
  
  return thumbPath;
}

// Generate video content (placeholder for actual video generation)
async function generateVideoContent(script, title, channelKey) {
  // Create a minimal video file for upload
  // In production, this would use video generation APIs
  const videoPath = path.join(__dirname, '..', 'assets', 'video', `${channelKey}_${Date.now()}.mp4`);
  fs.mkdirSync(path.dirname(videoPath), { recursive: true });
  
  // Minimal MP4 header
  const mp4Header = Buffer.from([
    0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70,
    0x69, 0x73, 0x6f, 0x6d, 0x00, 0x00, 0x02, 0x00,
    0x69, 0x73, 0x6f, 0x6d, 0x69, 0x73, 0x6f, 0x32,
    0x61, 0x76, 0x63, 0x31, 0x6d, 0x70, 0x34, 0x31,
    0x00, 0x00, 0x00, 0x00
  ]);
  
  // Add script as metadata (simulated)
  const content = Buffer.concat([mp4Header, Buffer.from(script.substring(0, 1000))]);
  fs.writeFileSync(videoPath, content);
  
  return videoPath;
}

// ============== UPLOAD FUNCTION ==============

async function uploadVideo(channelKey, title, description, tags) {
  const channel = CONFIG.channels[channelKey];
  
  console.log(`\n📤 Uploading to ${channel.name}...`);
  console.log(`   Title: ${title}`);
  
  // Generate script
  const script = await generateScript(title, channelKey);
  
  // Create thumbnail
  const thumbPath = createThumbnail(title, channelKey);
  
  // Generate video content
  const videoPath = await generateVideoContent(script, title, channelKey);
  
  try {
    const requestBody = {
      snippet: {
        title: title,
        description: description,
        tags: tags,
        categoryId: channel.categoryId,
        channelId: channel.id
      },
      status: {
        privacyStatus: 'public',
        selfDeclaredMadeForKids: channelKey === 'wonder_world'
      }
    };

    const response = await youtube.videos.insert({
      part: 'snippet,status',
      requestBody: requestBody,
      media: {
        body: fs.createReadStream(videoPath)
      }
    });

    console.log(`   ✅ Uploaded!`);
    console.log(`   🔗 https://youtube.com/watch?v=${response.data.id}`);
    
    // Cleanup
    fs.unlinkSync(videoPath);
    // Keep thumbnail for reference
    
    return response.data;
  } catch (err) {
    console.error(`   ❌ Upload failed:`, err.message);
    throw err;
  }
}

// ============== MAIN AUTOMATION ==============

async function runDailyAutomation() {
  console.log('='.repeat(60));
  console.log('🚀 YouTube Automation - Daily Content Generator');
  console.log('='.repeat(60));
  console.log(`\nStarted: ${new Date().toLocaleString()}\n`);

  const results = {};

  for (const [channelKey, channel] of Object.entries(CONFIG.channels)) {
    console.log(`\n${'='.repeat(50)}`);
    console.log(`📺 Processing: ${channel.name}`);
    console.log('='.repeat(50));
    
    try {
      // Get trending topics for each niche
      const niche = channel.niches[Math.floor(Math.random() * channel.niches.length)];
      const trending = await getTrendingTopics(niche);
      
      // Pick a topic
      let topic = trending[0]?.title || `${niche} Guide for 2026`;
      
      // Clean up topic (remove special chars, limit length)
      topic = topic.replace(/[^\w\s\d]/g, '').substring(0, 60);
      
      // Generate title
      const prefixes = ['🔥', '⚡', '📌', 'NEW:', 'MUST SEE:', '2026'];
      const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
      const title = `${prefix} ${topic} | ${channel.name}`;
      
      // Upload
      const result = await uploadVideo(channelKey, title, `📺 Welcome to ${channel.name}!\n\n🎯 Topic: ${topic}\n\n👍 Like & Subscribe for more!\n🔔 Turn on notifications!\n\n#${channel.niches.join(' #')} #${channel.name.replace(' ', '')} #trending #2026`, [
        ...channel.keywords,
        niche,
        'trending',
        '2026',
        'automation'
      ]);
      
      results[channelKey] = { success: true, videoId: result.id };
      
    } catch (err) {
      console.error(`❌ Failed:`, err.message);
      results[channelKey] = { success: false, error: err.message };
    }
  }

  // Summary
  console.log(`\n${'='.repeat(60)}`);
  console.log('📊 DAILY SUMMARY');
  console.log('='.repeat(60));
  
  let successCount = 0;
  for (const [channel, result] of Object.entries(results)) {
    const status = result.success ? '✅' : '❌';
    console.log(`${status} ${CONFIG.channels[channel].name}: ${result.videoId || result.error}`);
    if (result.success) successCount++;
  }
  
  console.log(`\nTotal: ${successCount}/3 videos uploaded`);
  console.log(`Completed: ${new Date().toLocaleString()}`);

  return results;
}

// Export for use
module.exports = { runDailyAutomation, uploadVideo, generateScript, getTrendingTopics };

// Run if called directly
if (require.main === module) {
  runDailyAutomation()
    .then(() => process.exit(0))
    .catch(err => {
      console.error('Fatal error:', err);
      process.exit(1);
    });
}