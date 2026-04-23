const { OAuth2Client } = require('google-auth-library');
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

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

const CHANNELS = {
  daily_truth: {
    id: 'UCOitvXUP0Xm96G-aokOmR4g',
    logoPath: path.join(__dirname, '..', 'assets', 'logos', 'daily_truth_logo.svg'),
    bannerPath: path.join(__dirname, '..', 'assets', 'logos', 'daily_truth_banner.svg'),
    watermarkPath: path.join(__dirname, '..', 'assets', 'logos', 'daily_truth_logo.svg')
  },
  hype_zone: {
    id: 'UCkGNNcHDkXaN-pg5KYpsfEw',
    logoPath: path.join(__dirname, '..', 'assets', 'logos', 'hype_zone_logo.svg'),
    bannerPath: path.join(__dirname, '..', 'assets', 'logos', 'hype_zone_banner.svg'),
    watermarkPath: path.join(__dirname, '..', 'assets', 'logos', 'hype_zone_logo.svg')
  },
  wonder_world: {
    id: 'UCcDl4O6VS_iQR9Frt4tJdiA',
    logoPath: path.join(__dirname, '..', 'assets', 'logos', 'wonder_world_logo.svg'),
    bannerPath: path.join(__dirname, '..', 'assets', 'logos', 'wonder_world_banner.svg'),
    watermarkPath: path.join(__dirname, '..', 'assets', 'logos', 'wonder_world_logo.svg')
  }
};

async function setChannelBranding(channelKey, channel) {
  console.log(`\n📺 Setting branding for ${channelKey}...`);
  
  try {
    // Note: YouTube API doesn't support direct logo upload via API
    // This requires manual upload via YouTube Studio
    // We'll update channel description instead
    
    const response = await youtube.channels.update({
      part: 'brandingSettings',
      requestBody: {
        id: channel.id,
        brandingSettings: {
          channel: {
            title: channelKey.replace('_', ' ').toUpperCase(),
            description: `Welcome to ${channelKey.replace('_', ' ')}! Subscribe for amazing content.`
          }
        }
      }
    });
    
    console.log(`   ✅ Branding updated!`);
    return response.data;
  } catch (err) {
    console.error(`   ❌ Error:`, err.message);
  }
}

async function uploadLogos() {
  console.log('='.repeat(60));
  console.log('🖼️ YouTube Channel Logo Upload');
  console.log('='.repeat(60));
  console.log('\nNote: YouTube API does not support direct logo upload.');
  console.log('Please upload logos manually via YouTube Studio:\n');
  console.log('https://studio.youtube.com/channel/<CHANNEL_ID>/branding\n');
  
  for (const [channelKey, channel] of Object.entries(CHANNELS)) {
    console.log(`\n📋 ${channelKey.replace('_', ' ')}:`);
    console.log(`   Channel ID: ${channel.id}`);
    console.log(`   Logo file: ${channel.logoPath}`);
    console.log(`   Studio URL: https://studio.youtube.com/channel/${channel.id}/branding`);
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('LOGO FILES READY FOR UPLOAD:');
  console.log('='.repeat(60));
  
  for (const [channelKey, channel] of Object.entries(CHANNELS)) {
    if (fs.existsSync(channel.logoPath)) {
      console.log(`\n✅ ${channelKey}: ${channel.logoPath}`);
    } else {
      console.log(`\n❌ ${channelKey}: File not found - ${channel.logoPath}`);
    }
  }
  
  // Try to update branding settings via API as fallback
  console.log('\n' + '='.repeat(60));
  console.log('Attempting API branding update...');
  console.log('='.repeat(60));
  
  for (const [channelKey, channel] of Object.entries(CHANNELS)) {
    await setChannelBranding(channelKey, channel);
  }
  
  console.log('\n✅ Branding process complete!');
  console.log('\nNext steps:');
  console.log('1. Go to YouTube Studio');
  console.log('2. Click Customize → Branding');
  console.log('3. Upload the SVG logo files from assets/logos/');
}

uploadLogos().catch(console.error);