const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

// Schedule configuration
const SCHEDULE = {
  daily_truth: ['09:00', '15:00'],
  hype_zone: ['12:00', '18:00', '21:00'],
  wonder_world: ['07:00', '16:00', '19:00']
};

function log(message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
  fs.appendFileSync(
    path.join(__dirname, '..', 'logs', 'automation.log'),
    `[${timestamp}] ${message}\n`
  );
}

async function runAutomation() {
  log('Starting scheduled automation...');
  
  const hour = new Date().getHours();
  const minute = new Date().getMinutes();
  const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  
  log(`Current time: ${timeStr}`);
  
  // Determine which channels should post at this time
  const channelsToPost = [];
  for (const [channel, times] of Object.entries(SCHEDULE)) {
    if (times.includes(timeStr)) {
      channelsToPost.push(channel);
    }
  }
  
  if (channelsToPost.length === 0) {
    log(`No channels scheduled for ${timeStr}. Running all channels anyway...`);
    channelsToPost.push('daily_truth', 'hype_zone', 'wonder_world');
  }
  
  log(`Posting to: ${channelsToPost.join(', ')}`);
  
  // Run main.js
  return new Promise((resolve, reject) => {
    exec('node main.js', { cwd: __dirname }, (error, stdout, stderr) => {
      if (error) {
        log(`Error: ${error.message}`);
        reject(error);
      } else {
        log(`Output: ${stdout}`);
        resolve(stdout);
      }
    });
  });
}

// Check if should run now
const hour = new Date().getHours();

// Auto-run if between 6AM and 11PM
if (hour >= 6 && hour <= 23) {
  console.log('='.repeat(60));
  console.log('🕐 Scheduled Automation Triggered');
  console.log('='.repeat(60));
  
  runAutomation()
    .then(() => {
      console.log('\n✅ Scheduled automation complete!');
      process.exit(0);
    })
    .catch(err => {
      console.error('\n❌ Scheduled automation failed:', err);
      process.exit(1);
    });
} else {
  console.log('😴 Sleep mode - not running automation (outside hours 6AM-11PM)');
  process.exit(0);
}