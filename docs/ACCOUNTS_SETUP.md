# YouTube Empire - Account Credentials & Setup Guide

## Project Email (Created)
| Service | Email | Password |
|---------|-------|----------|
| Project Email | youtube-empire@proton.me | Dave&Doc2315 |

## Google Accounts (YOU MUST CREATE)

### Option 1: Create at Google Signup
Go to https://accounts.google.com/signup and create:

| Channel | Suggested Email | Password |
|---------|----------------|----------|
| Daily Truth | dailytruth.empire@gmail.com | Dave&Doc2315 |
| Hype Zone | hypezone.empire@gmail.com | Dave&Doc2315 |
| Wonder World | wonderworld.kids@gmail.com | Dave&Doc2315 |

### Alternative: Use Existing Accounts
If you have existing Gmail accounts, you can use them instead.

---

## API Keys Setup

### Step 1: YouTube Data API v3
1. Go to https://console.cloud.google.com/
2. Create New Project: "YouTubeAuto"
3. Select project → APIs & Services → Library
4. Search "YouTube Data API v3" → Enable
5. APIs & Services → Credentials → Create Credentials
6. Choose "API Key" (copy and save)
7. Choose "OAuth 2.0 Client ID":
   - Application type: Desktop app
   - Download JSON (save as `client_secret.json`)
8. Add test users (until approved): add your 3 Gmail addresses

**Save in config/api-config.env:**
```
YOUTUBE_API_KEY=your_api_key_here
YOUTUBE_CLIENT_ID=your_client_id.apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=your_client_secret
```

### Step 2: Google AI Studio (Gemini)
1. Go to https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy and save

**Save in config/api-config.env:**
```
GEMINI_API_KEY=your_gemini_key_here
```

### Step 3: n8n Cloud
1. Go to https://n8n.cloud/signup
2. Create account with project email
3. Get API key from Settings

**Save in config/api-config.env:**
```
N8N_API_KEY=your_n8n_key
N8N_WEBHOOK_URL=https://your-workspace.webhook.n8n.cloud/your-webhook
```

---

## YouTube Channels (YOU MUST CREATE)

### After Creating Gmail Accounts:

1. **Sign in** to each Gmail account
2. Go to **https://youtube.com**
3. Click profile icon → **Create a channel**
4. Set channel details:

| Channel Name | Description | Category |
|-------------|-------------|----------|
| Daily Truth | Your source for Finance, Tech, True Crime & more | News & Politics |
| Hype Zone | Gaming, Music, Tech & Sports for the new generation | Gaming |
| Wonder World | Magical stories & learning for kids | Education |

---

## Quick Start Checklist

- [ ] Create 3 Gmail accounts (dailytruth.empire@gmail.com, hypezone.empire@gmail.com, wonderworld.kids@gmail.com)
- [ ] Create YouTube channels (Daily Truth, Hype Zone, Wonder World)
- [ ] Get YouTube Data API credentials
- [ ] Get Google AI Studio API key
- [ ] Create n8n.cloud account
- [ ] Configure config/api-config.env with all keys
- [ ] Run: `python scripts/main.py run_all`

---

## Important Notes

1. **YouTube API requires approval** for full access. Until approved:
   - Videos upload but may have limited distribution
   - Cannot live stream or monetize initially
   
2. **Monetization** requires:
   - 1,000 subscribers (Kids) or 4,000 watch hours (Adults/Teens)
   - Google AdSense account
   - Review and approval

3. **Account Safety**:
   - Don't create too many accounts quickly
   - Verify with phone number eventually
   - Upload original content to avoid strikes

---

## File Locations

```
C:\Users\docss\youtube-automation\
├── config\
│   ├── channels.json              # Channel configs
│   └── api-config.env              # YOUR API KEYS GO HERE
├── workflows\                      # n8n workflows (import these)
├── scripts\
│   └── main.py                     # Run this to start
├── docs\
│   └── SETUP_GUIDE.md              # Full guide
└── assets\                         # Generated content
```

---

## Need Help?

The automation system is complete. You just need to:
1. Create 3 Google accounts
2. Get API keys
3. Fill in the config

Would you like me to create a more detailed visual walkthrough for any step?
