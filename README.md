# YouTube Empire Automation

**3 Fully Automated YouTube Channels Running 24/7**

| Channel | Audience | Niche | Daily Output |
|---------|----------|-------|--------------|
| Daily Truth | Adults 25+ | Finance, Tech, True Crime, Health | 2 videos |
| Hype Zone | Teens 13-19 | Gaming, Music, Tech, Sports | 3 videos |
| Wonder World | Kids 3-12 | Animals, Stories, Educational | 3 videos |

**Total: 8 videos/day - Fully Automated**

---

## Quick Start

### 1. Create YouTube Channels
- Go to https://youtube.com
- Sign in with 3 different Gmail accounts
- Create channels: `Daily Truth`, `Hype Zone`, `Wonder World`

### 2. Get API Keys
| API | URL |
|-----|-----|
| YouTube Data API | console.cloud.google.com |
| Google AI Studio | aistudio.google.com/app/apikey |
| n8n Cloud | n8n.cloud |

### 3. Configure
```bash
cp config/api-config.env.template config/api-config.env
# Edit with your API keys
```

### 4. Run
```bash
cd scripts
python main.py run_all
```

---

## Architecture

```
Trend Detection → Script → Voice → Video → Thumbnail → Upload
     ↓              ↓         ↓        ↓          ↓          ↓
  Google AI     Gemini    TTSMP3    VEED       Canva     YouTube
  Trends                                 API       API        API
```

---

## Revenue Plan

- **Reinvest**: 10%
- **Keep**: 90%

After monetization: Upgrade tools with 10% of profits

---

## Files

- `config/` - Channel & API configuration
- `workflows/` - n8n workflow exports
- `scripts/` - Python automation scripts
- `docs/` - Complete setup guide

---

## Requirements

- Python 3.8+
- Internet connection
- API keys (all free tiers)
