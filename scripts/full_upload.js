const { createCanvas } = require('canvas');
const GIFEncoder = require('gif-encoder-2');
const fs = require('fs');
const path = require('path');
const { OAuth2Client } = require('google-auth-library');
const { google } = require('googleapis');

const oauth2Client = new OAuth2Client(
  '61392229027-ojv657qqfchjtlfr6uefojmulqdgdm47.apps.googleusercontent.com',
  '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'
);

const refreshToken = fs.readFileSync(
  path.join(__dirname, '..', 'config', 'refresh_token.txt'),
  'utf8'
).trim();

oauth2Client.setCredentials({ refresh_token: refreshToken });

const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

const CHANNELS = {
  daily_truth: { id: 'UCOitvXUP0Xm96G-aokOmR4g', name: 'Daily Truth', bg: '#1a1a2e', accent: '#e94560', text: '#ffffff', categoryId: '22' },
  hype_zone: { id: 'UCkGNNcHDkXaN-pg5KYpsfEw', name: 'Hype Zone', bg: '#ff6b35', accent: '#f7c331', text: '#ffffff', categoryId: '20' },
  wonder_world: { id: 'UCcDl4O6VS_iQR9Frt4tJdiA', name: 'Wonder World', bg: '#7ec8e3', accent: '#ff9f1c', text: '#1a1a2e', categoryId: '27' }
};

const TOPICS = {
  daily_truth: ['Money Secrets Millionaires Don\'t Tell', 'AI Is Changing Everything', 'Health Tips That Actually Work', 'Business Trends 2026'],
  hype_zone: ['Gaming Moments That Went Viral', 'Music Hits Trending Now', 'Tech Gadgets Unboxing', 'Sports Highlights'],
  wonder_world: ['Fun Animal Facts', 'Bedtime Stories', 'Learn Colors and Numbers', 'Sing-Along Songs']
};

function generateAnimated(topic, config, duration = 8) {
  const width = 1280;
  const height = 720;
  const fps = 15;
  const totalFrames = duration * fps;
  
  const encoder = new GIFEncoder(width, height, 'neuquant', true);
  encoder.setDelay(1000 / fps);
  encoder.setRepeat(0);
  encoder.start();
  
  for (let i = 0; i < totalFrames; i++) {
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    const progress = i / totalFrames;
    
    // Background
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, config.bg);
    gradient.addColorStop(1, '#0a0a15');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // Animated circle
    const cx = width / 2 + Math.sin(progress * Math.PI * 6) * 80;
    const cy = height / 2;
    const radius = 120 + Math.sin(progress * Math.PI * 4) * 30;
    
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = config.accent;
    ctx.globalAlpha = 0.25;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = config.accent;
    ctx.lineWidth = 6;
    ctx.stroke();
    
    // Title text
    ctx.fillStyle = config.text;
    ctx.font = 'bold 52px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const words = topic.split(' ');
    let line = '';
    let lineY = height / 2 - 40;
    const maxWidth = width - 120;
    
    for (let word of words) {
      const testLine = line + word + ' ';
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, width / 2, lineY);
        line = word + ' ';
        lineY += 60;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, width / 2, lineY);
    
    // Channel branding
    ctx.font = 'bold 28px Arial';
    ctx.fillStyle = config.accent;
    ctx.fillText(config.name.toUpperCase(), width / 2, height - 100);
    
    // Progress bar
    ctx.fillStyle = config.accent;
    ctx.fillRect(0, height - 8, width * progress, 8);
    
    encoder.addFrame(ctx);
  }
  
  encoder.finish();
  return encoder.out.getData();
}

async function uploadVideo(channelKey, title, videoData) {
  const config = CHANNELS[channelKey];
  
  console.log(`\n📤 Uploading to ${config.name}...`);
  console.log(`   Title: ${title}`);
  
  const tempPath = path.join(__dirname, '..', 'assets', 'video', `temp_${Date.now()}.gif`);
  fs.writeFileSync(tempPath, videoData);
  
  try {
    const response = await youtube.videos.insert({
      part: 'snippet,status',
      requestBody: {
        snippet: {
          title: title,
          description: `🎬 ${title}\n\n#${config.name.replace(' ', '')} #trending #2026`,
          tags: ['trending', '2026', 'viral'],
          categoryId: config.categoryId,
          channelId: config.id
        },
        status: {
          privacyStatus: 'public',
          selfDeclaredMadeForKids: channelKey === 'wonder_world'
        }
      },
      media: { body: fs.createReadStream(tempPath) }
    });

    console.log(`   ✅ Uploaded!`);
    console.log(`   🔗 https://youtube.com/watch?v=${response.data.id}`);
    
    fs.unlinkSync(tempPath);
    return response.data;
  } catch (err) {
    console.error(`   ❌ Error:`, err.message);
    if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    return null;
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('🚀 Full Automation - Animated Videos');
  console.log('='.repeat(60));
  
  for (const [channelKey, config] of Object.entries(CHANNELS)) {
    const topics = TOPICS[channelKey];
    const topic = topics[Math.floor(Math.random() * topics.length)];
    const prefixes = ['🔥', '⚡', 'NEW:', 'MUST SEE:'];
    const title = `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${topic}`;
    
    console.log(`\n🎬 Creating video for ${config.name}: ${topic}`);
    
    const videoData = generateAnimated(topic, config);
    await uploadVideo(channelKey, title, videoData);
    
    // Wait a moment between uploads
    await new Promise(r => setTimeout(r, 2000));
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ All videos uploaded!');
  console.log('='.repeat(60));
}

main().catch(console.error);
