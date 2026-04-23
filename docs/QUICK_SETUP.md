# YouTube Empire - Complete Setup Guide

## Account Information

### Gmail Account
| Field | Value |
|-------|-------|
| Email | theyoutubeprojectca@gmail.com |
| Password | Wordpass1! |

**Note:** One Gmail can manage multiple YouTube channels.

---

## Step 1: Create YouTube Channels (3 Channels from 1 Gmail)

1. Go to https://youtube.com
2. Sign in with: theyoutubeprojectca@gmail.com / Wordpass1!
3. Click your profile picture → **Switch account**
4. Click **+ Create a new channel**
5. Create these 3 channels:

| # | Channel Name | Description |
|---|--------------|-------------|
| 1 | **Daily Truth** | Your source for Finance, Tech, True Crime & more |
| 2 | **Hype Zone** | Gaming, Music, Tech & Sports for the new generation |
| 3 | **Wonder World** | Magical stories & learning for kids |

---

## Step 2: Get YouTube Data API Key

1. Go to https://console.cloud.google.com/
2. Sign in with the Gmail account
3. Click **New Project** → Name: "YouTubeAuto"
4. Select the project
5. Click **APIs & Services** → **Library**
6. Search "YouTube Data API v3" → **Enable**
7. Click **APIs & Services** → **Credentials**
8. Click **Create Credentials** → **API Key** → Copy it
9. Click **Create Credentials** → **OAuth 2.0 Client ID**
   - Application type: Desktop app
   - Name: "YouTubeAuto"
   - Download JSON → Save as `client_secret.json` in config folder
10. Under OAuth consent screen:
    - Add your Gmail as test user

**COPY THESE KEYS TO config/api-config.env:**
```
YOUTUBE_API_KEY=PASTE_API_KEY_HERE
YOUTUBE_CLIENT_ID=PASTE_CLIENT_ID_HERE
YOUTUBE_CLIENT_SECRET=PASTE_CLIENT_SECRET_HERE
```

---

## Step 3: Get Google AI (Gemini) API Key

1. Go to https://aistudio.google.com/app/apikey
2. Sign in with the Gmail account
3. Click **Create API Key**
4. Copy the key

**ADD TO config/api-config.env:**
```
GEMINI_API_KEY=PASTE_GEMINI_KEY_HERE
```

---

## Step 4: Get n8n Cloud Account

1. Go to https://n8n.cloud/signup
2. Sign up with: theyoutubeprojectca@gmail.com
3. Verify email
4. Get API key from Settings

**ADD TO config/api-config.env:**
```
N8N_API_KEY=PASTE_N8N_KEY_HERE
```

---

## Step 5: Get Channel IDs

1. Go to YouTube Studio: https://studio.youtube.com/
2. Click each channel (switch account)
3. Go to Settings → Channel → Advanced
4. Copy the **Channel ID** (starts with UC...)
5. Update config/channels.json with each Channel ID

---

## Run the Automation

Once all API keys are configured:

```bash
cd C:\Users\docss\youtube-automation\scripts
pip install -r requirements.txt
python main.py run_all
```

---

## Cheat Sheet

| Item | Location | Value Needed |
|------|----------|--------------|
| Gmail | theyoutubeprojectca@gmail.com | Wordpass1! |
| YouTube API Key | console.cloud.google.com | Get from Credentials |
| OAuth Client ID | console.cloud.google.com | Get from Credentials |
| OAuth Client Secret | From downloaded JSON | Get from Credentials |
| Gemini API Key | aistudio.google.com | Get from API Key |
| n8n API Key | n8n.cloud/settings | Get from Settings |
| Daily Truth Channel ID | YouTube Studio | Copy from Settings |
| Hype Zone Channel ID | YouTube Studio | Copy from Settings |
| Wonder World Channel ID | YouTube Studio | Copy from Settings |

---

## Troubleshooting

**"API not enabled"** → Go to Google Cloud Console → Enable YouTube Data API v3

**"Quota exceeded"** → Wait 24 hours or request higher quota

**"Not verified"** → OAuth needs verification. Add Gmail as test user in OAuth consent screen

**"Channel not found"** → Make sure Channel ID is correct in config

---

## Files Ready

```
C:\Users\docss\youtube-automation\
├── config\channels.json          # ← Update with Channel IDs
├── config\api-config.env         # ← Add all API keys here
├── workflows\                    # Import to n8n
├── scripts\main.py               # Run to start
└── docs\                         # Setup guides
```
