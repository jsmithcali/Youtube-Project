const http = require('http');
const { OAuth2Client } = require('google-auth-library');
const fs = require('fs');
const path = require('path');
const url = require('url');

const oauth2Client = new OAuth2Client(
  '61392229027-ojv657qqfchjtlfr6uefojmulqdgdm47.apps.googleusercontent.com',
  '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',
  'http://localhost:8080/callback'
);

const scopes = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly'
];

const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: scopes,
  prompt: 'consent'
});

console.log('='.repeat(50));
console.log('YouTube OAuth - Full Upload Access');
console.log('='.repeat(50));
console.log('\n1. Open this URL:');
console.log(authUrl);
console.log('\n2. Log in -> Click Allow');
console.log('3. Copy code from URL -> Paste here\n');

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  
  if (parsedUrl.pathname === '/callback' && parsedUrl.query.code) {
    const code = parsedUrl.query.code;
    
    try {
      const { tokens } = await oauth2Client.getToken(code);
      
      fs.writeFileSync(
        path.join(__dirname, '..', 'config', 'refresh_token.txt'),
        tokens.refresh_token
      );
      
      console.log('\n✅ SUCCESS! Token saved!');
      console.log('Scopes: ' + tokens.scope);
      
      res.writeHead(200, {'Content-Type': 'text/html'});
      res.end('<h1>✅ Done! You can close this window.</h1>');
      
      server.close();
      process.exit(0);
    } catch (err) {
      console.error('Error:', err.message);
      res.writeHead(500);
      res.end('Error: ' + err.message);
    }
  } else {
    res.writeHead(200, {'Content-Type': 'text/html'});
    res.end('<h1>Waiting for OAuth...</h1>');
  }
});

server.listen(8080, () => {
  console.log('Server running. Complete OAuth to continue...\n');
});