const gif2vid = require('gif2vid');
const fs = require('fs');
const path = require('path');

function convertGifToMp4(gifPath) {
  console.log(`Converting: ${gifPath}`);
  
  const gifData = fs.readFileSync(gifPath);
  const mp4Data = gif2vid(gifData);
  
  const mp4Path = gifPath.replace('.gif', '.mp4');
  fs.writeFileSync(mp4Path, mp4Data);
  
  console.log(`Converted to: ${mp4Path}`);
  return mp4Path;
}

// Test with the generated GIF
const gifPath = path.join(__dirname, '..', 'assets', 'video', 'daily_truth_1775357686833.gif');
const mp4Path = convertGifToMp4(gifPath);

console.log('\n✅ Conversion complete!');
console.log(`MP4 file: ${mp4Path}`);
console.log(`File size: ${fs.statSync(mp4Path).size} bytes`);
