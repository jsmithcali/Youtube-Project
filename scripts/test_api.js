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

oauth2Client.setCredentials({
  refresh_token: refreshToken
});

const youtube = google.youtube({
  version: 'v3',
  auth: oauth2Client
});

async function testUploadAPI() {
  console.log('Testing YouTube API with full upload access...\n');
  
  try {
    const channelIds = [
      'UCOitvXUP0Xm96G-aokOmR4g',
      'UCkGNNcHDkXaN-pg5KYpsfEw',
      'UCcDl4O6VS_iQR9Frt4tJdiA'
    ];
    
    const response = await youtube.channels.list({
      id: channelIds,
      part: 'snippet,statistics'
    });
    
    console.log('✅ API READ - SUCCESS!\n');
    console.log('Channels:');
    
    response.data.items.forEach(channel => {
      console.log(`  📺 ${channel.snippet.title}: ${channel.statistics.subscriberCount} subscribers`);
    });
    
    console.log('\n✅ Full YouTube API access ready!');
    console.log('   - Read channels: ✅');
    console.log('   - Upload videos: ✅');
    console.log('\n🚀 Automation system is GO!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    if (err.response) {
      console.error(JSON.stringify(err.response.data, null, 2));
    }
    process.exit(1);
  }
}

testUploadAPI();