# YouTube Empire - Complete Setup Guide

## Overview
This project automates 3 YouTube channels running 24/7 with AI-generated content:
- **Daily Truth** (Adults) - 2 videos/day
- **Hype Zone** (Teens) - 3 videos/day  
- **Wonder World** (Kids) - 3 videos/day

**Total: 8 videos/day, fully automated**

---

## Prerequisites
- Computer with internet access
- Gmail account (for YouTube)
- Google Chrome browser

---

## Step 1: Create YouTube Channels

### Create Gmail Accounts
1. Go to https://accounts.google.com/signup
2. Create 3 separate accounts:
   - `dailytruth.official@gmail.com`
   - `hypezone.official@gmail.com`
   - `wonderworld.kids@gmail.com`

### Create YouTube Channels
1. Sign in to each Gmail account
2. Go to https://youtube.com
3. Click profile icon → Create a channel
4. Set channel names:
   - **Daily Truth**
   - **Hype Zone**
   - **Wonder World**

---

## Step 2: Get API Keys

### YouTube Data API v3
1. Go to https://console.cloud.google.com/
2. Create new project: "YouTube Automation"
3. Enable "YouTube Data API v3"
4. Create Credentials → API Key
5. Create OAuth 2.0 Client ID (for uploading)
6. Save Client ID and Client Secret

### Google AI Studio (Gemini)
1. Go to https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy and save the key

### n8n Cloud Account
1. Go to https://n8n.cloud/signup
2. Create free account
3. Get your API key from settings

---

## Step 3: Configure Project

### Copy API Config
```bash
cd youtube-automation
cp config/api-config.env.template config/api-config.env
```

### Edit api-config.env
Fill in your API keys:
```
YOUTUBE_CLIENT_ID=your_client_id
YOUTUBE_CLIENT_SECRET=your_client_secret
YOUTUBE_API_KEY=your_api_key
GEMINI_API_KEY=your_gemini_key
N8N_API_KEY=your_n8n_key
```

---

## Step 4: Import n8n Workflows

### Method 1: Manual Import
1. Log into n8n.cloud
2. Go to Workflows → Import from File
3. Import each workflow in `/workflows/` folder:
   - `00_Master_Coordinator.json`
   - `01_Trend_Detection.json`
   - `02_Script_Generation.json`
   - `03_Voice_Generation.json`
   - `04_Video_Creation.json`
   - `05_Thumbnail_Creation.json`
   - `06_YouTube_Upload.json`

### Method 2: Use Python Script (Alternative)
```bash
cd scripts
python main.py run_all
```

---

## Step 5: Test the System

### Test Each Channel
1. Edit `scripts/main.py` to select specific channel
2. Run: `python main.py run_all`
3. Check that files are created in `/assets/` folder

### Check YouTube Upload
1. Go to YouTube Studio
2. Check the "Content" tab
3. Verify videos appear

---

## Step 6: Schedule Automation

### Option A: n8n Cloud (Recommended)
1. Open each workflow in n8n
2. Set the Cron trigger to your desired schedule
3. Activate workflow

### Option B: Local Cron (Windows Task Scheduler)
1. Open Task Scheduler
2. Create task to run `python main.py run_all` daily

---

## Daily Schedule

| Time | Channel | Content | Format |
|------|---------|---------|--------|
| 6:00 AM | Wonder World | Stories | Long |
| 9:00 AM | Daily Truth | Finance | Long |
| 9:00 AM | Hype Zone | Gaming | Short |
| 12:00 PM | Hype Zone | Music | Long |
| 12:00 PM | Wonder World | Animals | Short |
| 3:00 PM | Daily Truth | Tech | Short |
| 3:00 PM | Hype Zone | Sports | Short |
| 6:00 PM | Wonder World | Educational | Long |
| 6:00 PM | Hype Zone | Anime | Short |
| 9:00 PM | Wonder World | Songs | Short |
| 9:00 PM | Daily Truth | Health | Short |

---

## Troubleshooting

### API Rate Limited
- Wait 24 hours for reset
- Reduce video frequency
- Use free tier limits wisely

### Video Not Uploading
- Check YouTube API credentials
- Verify video file exists
- Check API quota in Google Console

### n8n Workflow Failing
- Check credentials in n8n
- Verify API keys are correct
- Check error logs in n8n

### Content Not Trending
- Increase niche variety
- Check trending topics manually
- Adjust video titles

---

## Monitoring & Analytics

### Check YouTube Studio
- Daily: Views, watch time
- Weekly: Subscriber growth
- Monthly: Revenue

### Key Metrics to Watch
- CTR (Click-Through Rate): Target 5%+
- Average View Duration: Target 50%+
- Subscriber Growth: Target 10%/week

---

## Revenue & Budget

### Free Tier Limits
| Tool | Limit |
|------|-------|
| n8n Cloud | 100 runs/month |
| Google AI | 1M tokens/month |
| VEED.io | 10 min video/month |
| YouTube API | 10,000 units/day |

### After Revenue Starts
- Keep 90% profits
- Reinvest 10% into upgrades:
  - $20/mo: n8n Pro
  - $15/mo: VEED Pro
  - $10/mo: Better TTS

---

## File Structure
```
youtube-automation/
├── config/
│   ├── channels.json          # Channel configuration
│   └── api-config.env.template # API keys template
├── workflows/
│   ├── 00_Master_Coordinator.json
│   ├── 01_Trend_Detection.json
│   ├── 02_Script_Generation.json
│   ├── 03_Voice_Generation.json
│   ├── 04_Video_Creation.json
│   ├── 05_Thumbnail_Creation.json
│   └── 06_YouTube_Upload.json
├── scripts/
│   └── main.py               # Main Python script
├── docs/
│   └── SETUP_GUIDE.md        # This file
└── assets/                   # Generated content
    ├── scripts/
    ├── audio/
    ├── video/
    └── thumbnails/
```

---

## Next Steps

1. ✅ Set up Gmail accounts
2. ✅ Get all API keys
3. ⬜ Configure API keys in config file
4. ⬜ Import workflows into n8n
5. ⬜ Test with 1 video per channel
6. ⬜ Schedule automation
7. ⬜ Monitor and optimize

---

## Support
- n8n Docs: https://docs.n8n.io/
- YouTube API: https://developers.google.com/youtube/v3
- Google AI: https://ai.google.dev/docs
