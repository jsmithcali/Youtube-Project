const { OAuth2Client } = require('google-auth-library');
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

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
  daily_truth: { id: 'UCOitvXUP0Xm96G-aokOmR4g', name: 'Daily Truth', categoryId: '22' },
  hype_zone: { id: 'UCkGNNcHDkXaN-pg5KYpsfEw', name: 'Hype Zone', categoryId: '20' },
  wonder_world: { id: 'UCcDl4O6VS_iQR9Frt4tJdiA', name: 'Wonder World', categoryId: '27' }
};

async function uploadAnimatedVideo(channelKey, title, videoPath, thumbnailPath) {
  const channel = CHANNELS[channelKey];
  
  console.log(`\n📤 Uploading animated video to ${channel.name}...`);
  console.log(`   Title: ${title}`);
  console.log(`   Video: ${videoPath}`);
  
  if (!fs.existsSync(videoPath)) {
    console.log(`   ❌ Video file not found!`);
    return null;
  }
  
  const fileSize = fs.statSync(videoPath).size;
  console.log(`   Size: ${(fileSize / 1024 / 1024).toFixed(2)} MB`);
  
  try {
    const requestBody = {
      snippet: {
        title: title,
        description: `🎬 ${title}\n\n#${channel.name.replace(' ', '')} #animation #trending\n\nWatch now!`,
        tags: ['animation', 'trending', '2026'],
        categoryId: channel.categoryId,
        channelId: channel.id
      },
      status: {
        privacyStatus: 'public',
        selfDeclaredMadeForKids: false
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
  // Try to upload the GIF as-is to YouTube
  const testCases = [
    {
      channel: 'daily_truth',
      title: 'AI Technology Trends 2026 - Must Watch!',
      videoPath: path.join(__dirname, '..', 'assets', 'video', 'daily_truth_1775357686833.gif'),
      thumbPath: null
    }
  ];
  
  for (const test of testCases) {
    await uploadAnimatedVideo(test.channel, test.title, test.videoPath, test.thumbPath);
  }
}

main().catch(console.error);
