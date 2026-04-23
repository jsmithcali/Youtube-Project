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

async function checkVideos() {
  console.log('📊 Checking uploaded videos...\n');
  
  const channelIds = [
    'UCOitvXUP0Xm96G-aokOmR4g',  // Daily Truth
    'UCkGNNcHDkXaN-pg5KYpsfEw',  // Hype Zone
    'UCcDl4O6VS_iQR9Frt4tJdiA'   // Wonder World
  ];
  
  for (const channelId of channelIds) {
    console.log(`Checking channel: ${channelId}`);
    try {
      const response = await youtube.search.list({
        channelId: channelId,
        part: 'snippet',
        maxResults: 10,
        order: 'date'
      });
      
      if (response.data.items?.length > 0) {
        console.log(`\nRecent videos:`);
        response.data.items.forEach(video => {
          console.log(`  - ${video.snippet.title}`);
          console.log(`    Status: ${video.id.videoId ? 'Active' : 'Unknown'}`);
        });
      }
    } catch (err) {
      console.log(`  Error: ${err.message}`);
    }
  }
  
  // Also check my videos (the ones we uploaded)
  console.log('\n' + '='.repeat(50));
  console.log('Checking specific video IDs:');
  console.log('='.repeat(50));
  
  const videoIds = ['zlh8IJNwoBk', '7v2s_dXRwnY', 'Rz_1ExHBQYM', 'nN0UBjn8cNM', '9neJz5lAEqA', 'Xi4ffEOA-IQ'];
  
  for (const videoId of videoIds) {
    try {
      const response = await youtube.videos.list({
        id: videoId,
        part: 'snippet,status'
      });
      
      const video = response.data.items?.[0];
      if (video) {
        console.log(`\n📹 ${videoId}:`);
        console.log(`   Title: ${video.snippet.title}`);
        console.log(`   Status: ${video.status?.uploadStatus || 'Unknown'}`);
        console.log(`   Processing: ${video.status?.processingStatus || 'Unknown'}`);
        console.log(`   Privacy: ${video.status?.privacyStatus}`);
      }
    } catch (err) {
      console.log(`\n❌ ${videoId}: Error - ${err.message}`);
    }
  }
}

checkVideos().catch(console.error);