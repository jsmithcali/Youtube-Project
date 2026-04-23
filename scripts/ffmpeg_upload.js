const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');
const { OAuth2Client } = require('google-auth-library');
const { google } = require('googleapis');
const { spawn } = require('child_process');

const FFMPEG = 'C:\\Users\\docss\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-8.1-full_build\\bin\\ffmpeg.exe';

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

function generateFrames(topic, config, duration = 10) {
  const width = 1280;
  const height = 720;
  const fps = 30;
  const totalFrames = duration * fps;
  
  console.log(`Generating ${totalFrames} frames...`);
  
  const framesDir = path.join(__dirname, '..', 'assets', 'video', 'temp_frames');
  fs.mkdirSync(framesDir, { recursive: true });
  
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
    
    // Animated elements
    const cx = width / 2 + Math.sin(progress * Math.PI * 6) * 100;
    const cy = height / 2;
    const radius = 150 + Math.sin(progress * Math.PI * 4) * 40;
    
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = config.accent;
    ctx.globalAlpha = 0.3;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = config.accent;
    ctx.lineWidth = 8;
    ctx.stroke();
    
    // Title with word wrap
    ctx.fillStyle = config.text;
    ctx.font = 'bold 56px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const words = topic.split(' ');
    let line = '';
    let lineY = height / 2 - 50;
    const maxWidth = width - 140;
    
    for (let word of words) {
      const testLine = line + word + ' ';
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, width / 2, lineY);
        line = word + ' ';
        lineY += 65;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, width / 2, lineY);
    
    // Channel name
    ctx.font = 'bold 32px Arial';
    ctx.fillStyle = config.accent;
    ctx.fillText(config.name.toUpperCase(), width / 2, height - 120);
    
    // Progress bar
    ctx.fillStyle = config.accent;
    ctx.fillRect(0, height - 12, width * progress, 12);
    
    fs.writeFileSync(
      path.join(framesDir, `frame_${i.toString().padStart(5, '0')}.png`),
      canvas.toBuffer('image/png')
    );
  }
  
  console.log(`Frames saved to: ${framesDir}`);
  return framesDir;
}

function createMP4(framesDir, outputPath) {
  return new Promise((resolve, reject) => {
    const args = [
      '-y',
      '-framerate', '30',
      '-i', path.join(framesDir, 'frame_%05d.png'),
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '18',
      '-preset', 'fast',
      outputPath
    ];
    
    const ffmpeg = spawn(FFMPEG, args);
    
    ffmpeg.stderr.on('data', (data) => console.log(`FFmpeg: ${data}`));
    ffmpeg.on('close', (code) => {
      if (code === 0) {
        console.log(`MP4 created: ${outputPath}`);
        resolve();
      } else {
        reject(new Error(`FFmpeg exited with code ${code}`));
      }
    });
  });
}

async function uploadVideo(channelKey, title, videoPath) {
  const config = CHANNELS[channelKey];
  
  console.log(`\n📤 Uploading to ${config.name}...`);
  console.log(`   Title: ${title}`);
  
  const fileSize = fs.statSync(videoPath).size;
  console.log(`   Size: ${(fileSize / 1024 / 1024).toFixed(2)} MB`);
  
  try {
    const response = await youtube.videos.insert({
      part: 'snippet,status',
      requestBody: {
        snippet: {
          title: title,
          description: `🎬 ${title}\n\n#${config.name.replace(' ', '')} #trending #2026\n\nWatch now!`,
          tags: ['trending', '2026', 'viral', config.name.replace(' ', '').toLowerCase()],
          categoryId: config.categoryId,
          channelId: config.id
        },
        status: {
          privacyStatus: 'public',
          selfDeclaredMadeForKids: channelKey === 'wonder_world'
        }
      },
      media: { body: fs.createReadStream(videoPath) }
    });

    console.log(`   ✅ Uploaded successfully!`);
    console.log(`   🔗 https://youtube.com/watch?v=${response.data.id}`);
    
    return response.data;
  } catch (err) {
    console.error(`   ❌ Error:`, err.message);
    if (err.response?.data) {
      console.error('   Details:', JSON.stringify(err.response.data));
    }
    return null;
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('🚀 FFmpeg Video Generator + Upload');
  console.log('='.repeat(60));
  
  for (const [channelKey, config] of Object.entries(CHANNELS)) {
    const topics = TOPICS[channelKey];
    const topic = topics[Math.floor(Math.random() * topics.length)];
    const prefixes = ['🔥', '⚡', 'NEW:', 'MUST SEE:'];
    const title = `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${topic}`;
    
    console.log(`\n🎬 Processing ${config.name}: ${topic}`);
    
    // Generate frames
    const framesDir = generateFrames(topic, config);
    
    // Create MP4
    const outputPath = path.join(__dirname, '..', 'assets', 'video', `${channelKey}_${Date.now()}.mp4`);
    await createMP4(framesDir, outputPath);
    
    // Upload
    await uploadVideo(channelKey, title, outputPath);
    
    // Cleanup frames
    fs.readdirSync(framesDir).forEach(f => fs.unlinkSync(path.join(framesDir, f)));
    fs.rmdirSync(framesDir);
    
    // Wait between uploads
    await new Promise(r => setTimeout(r, 3000));
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ All videos processed and uploaded!');
  console.log('='.repeat(60));
}

main().catch(console.error);
