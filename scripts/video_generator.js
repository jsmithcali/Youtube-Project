const { createCanvas } = require('canvas');
const GIFEncoder = require('gif-encoder-2');
const fs = require('fs');
const path = require('path');

function generateAnimatedVideo(topic, channelKey, duration = 8) {
  const configs = {
    daily_truth: { bg: '#1a1a2e', accent: '#e94560', text: '#ffffff' },
    hype_zone: { bg: '#ff6b35', accent: '#f7c331', text: '#ffffff' },
    wonder_world: { bg: '#7ec8e3', accent: '#ff9f1c', text: '#1a1a2e' }
  };
  
  const config = configs[channelKey];
  const width = 1280;
  const height = 720;
  const fps = 15;
  const totalFrames = duration * fps;
  
  console.log(`Creating animated video: ${duration}s @ ${fps}fps...`);
  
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
    
    // Animated elements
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
    const channelName = channelKey.replace('_', ' ').toUpperCase();
    ctx.fillText(channelName, width / 2, height - 100);
    
    // Progress bar
    ctx.fillStyle = config.accent;
    ctx.fillRect(0, height - 8, width * progress, 8);
    
    encoder.addFrame(ctx);
  }
  
  encoder.finish();
  
  // Save video file
  const outputPath = path.join(__dirname, '..', 'assets', 'video', `${channelKey}_${Date.now()}.gif`);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const buffer = encoder.out.getData();
  fs.writeFileSync(outputPath, buffer);
  
  // Save thumbnail
  const thumbCanvas = createCanvas(width, height);
  const thumbCtx = thumbCanvas.getContext('2d');
  thumbCtx.fillStyle = config.bg;
  thumbCtx.fillRect(0, 0, width, height);
  thumbCtx.fillStyle = config.text;
  thumbCtx.font = 'bold 48px Arial';
  thumbCtx.textAlign = 'center';
  thumbCtx.fillText(topic.substring(0, 40), width / 2, height / 2);
  
  const thumbPath = path.join(__dirname, '..', 'assets', 'thumbnails', `${channelKey}_${Date.now()}.png`);
  fs.writeFileSync(thumbPath, thumbCanvas.toBuffer('image/png'));
  
  console.log(`✅ Video created: ${outputPath}`);
  console.log(`✅ Thumbnail: ${thumbPath}`);
  
  return { videoPath: outputPath, thumbnailPath: thumbPath };
}

module.exports = { generateAnimatedVideo };

if (require.main === module) {
  const topic = process.argv[2] || 'Welcome to Our Channel';
  const channel = process.argv[3] || 'daily_truth';
  const result = generateAnimatedVideo(topic, channel);
}