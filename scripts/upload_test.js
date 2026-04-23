const { OAuth2Client } = require('google-auth-library');
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

// Config
const CHANNELS = {
  daily_truth: {
    id: 'UCOitvXUP0Xm96G-aokOmR4g',
    name: 'Daily Truth',
    niche: 'finance'
  },
  hype_zone: {
    id: 'UCkGNNcHDkXaN-pg5KYpsfEw',
    name: 'Hype Zone',
    niche: 'gaming'
  },
  wonder_world: {
    id: 'UCcDl4O6VS_iQR9Frt4tJdiA',
    name: 'Wonder World',
    niche: 'stories'
  }
};

// OAuth setup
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

// Generate script using Gemini
async function generateScript(topic, channel) {
  const https = require('https');
  const GEMINI_KEY = 'AIzaSyAZzBLArNEvrgZXKJp_qFoLX8XalZ0oPD4';
  
  return new Promise((resolve) => {
    const prompt = `Write a 100-word YouTube script intro about "${topic}". Keep it brief and engaging.`;
    const data = JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.9, maxOutputTokens: 500 }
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
          resolve(result.candidates?.[0]?.content?.parts?.[0]?.text || `Welcome to our video about ${topic}!`);
        } catch (e) {
          resolve(`Welcome to our video about ${topic}!`);
        }
      });
    });
    req.on('error', () => resolve(`Video about ${topic}`));
    req.write(data);
    req.end();
  });
}

// Upload test video
async function uploadTestVideo(channelKey, title, description) {
  const channel = CHANNELS[channelKey];
  
  console.log(`\n📤 Uploading to ${channel.name}...`);
  console.log(`   Title: ${title}`);
  
  // Create a simple test video file (1x1 pixel for testing)
  const videoPath = path.join(__dirname, '..', 'assets', 'video', `test_${Date.now()}.mp4`);
  fs.mkdirSync(path.dirname(videoPath), { recursive: true });
  
  // Create minimal MP4 file (header only - for API test)
  const minimalMP4 = Buffer.from([
    0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70,
    0x69, 0x73, 0x6f, 0x6d, 0x00, 0x00, 0x02, 0x00,
    0x69, 0x73, 0x6f, 0x6d, 0x69, 0x73, 0x6f, 0x32,
    0x61, 0x76, 0x63, 0x31, 0x00, 0x00, 0x00, 0x00
  ]);
  fs.writeFileSync(videoPath, minimalMP4);
  
  try {
    const requestBody = {
      snippet: {
        title: title,
        description: description,
        tags: ['automation', 'test', channel.niche],
        categoryId: '22'
      },
      status: {
        privacyStatus: 'public',
        selfDeclaredMadeForKids: channelKey === 'wonder_world'
      }
    };

    const media = {
      body: fs.createReadStream(videoPath)
    };

    const response = await youtube.videos.insert({
      part: 'snippet,status',
      requestBody: requestBody,
      media: media
    });

    console.log(`   ✅ Uploaded! Video ID: ${response.data.id}`);
    console.log(`   🔗 https://youtube.com/watch?v=${response.data.id}`);
    
    // Cleanup
    fs.unlinkSync(videoPath);
    
    return response.data;
  } catch (err) {
    console.error(`   ❌ Upload failed:`, err.message);
    if (err.response?.data) {
      console.error('   Details:', JSON.stringify(err.response.data));
    }
    throw err;
  }
}

// Main test
async function main() {
  console.log('='.repeat(50));
  console.log('🚀 YouTube Automation - Test Upload');
  console.log('='.repeat(50));
  
  // Test Daily Truth
  const topic = 'AI Technology Trends 2026';
  const script = await generateScript(topic, 'daily_truth');
  
  await uploadTestVideo('daily_truth', 
    `[TEST] ${topic} - Must Watch!`,
    `${script}\n\n#DailyTruth #Tech #AI #Automation\n\nTest video from automated system.`
  );
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ Test upload completed!');
  console.log('\nNext steps:');
  console.log('1. Check YouTube: https://studio.youtube.com/');
  console.log('2. Verify video appeared');
  console.log('3. Run full automation: node main.js');
  
  process.exit(0);
}

main().catch(err => {
  console.error('\n❌ Test failed:', err.message);
  process.exit(1);
});