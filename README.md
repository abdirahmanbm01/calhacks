# PROJECT_NAME - Smart Credit Card Advisor

> **Maximize your rewards at every checkout** 💳✨

A Chrome extension (MV3) that analyzes online checkout pages in real-time and recommends the best credit card from your wallet for maximum rewards (cashback/points/miles).

## 🎯 Problem → Solution

**Problem:** Most people carry multiple credit cards but don't know which one to use for maximum rewards at checkout. They lose hundreds of dollars in potential rewards annually.

**Solution:** PROJECT_NAME instantly analyzes the merchant, amount, and category at checkout, then recommends the optimal card considering:
- Base earning rates
- Category bonuses (dining, travel, gas, etc.)
- Merchant-specific boosts
- Rotating quarterly categories
- Limited-time promotions

**Result:** Never miss out on rewards again. Maximize every purchase automatically.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  WEB PAGE (Checkout)                                        │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  Content Script:                                       │ │
│  │  - Detects merchant & amount                           │ │
│  │  - Shows overlay with recommendation                   │ │
│  └───────────────────────────────────────────────────────┘ │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
         ┌─────────────────────────────┐
         │  Background Service Worker  │
         │  - Message routing          │
         │  - API calls                │
         │  - Storage management       │
         └──────────┬──────────────────┘
                    │
         ┌──────────┴──────────┐
         │                     │
         ▼                     ▼
  ┌─────────────┐      ┌─────────────────┐
  │  Popup UI   │      │  Backend API    │
  │  - Wallet   │      │  (FastAPI)      │
  │  - History  │      │  - /recommend   │
  └─────────────┘      │  - /promos      │
                       │  - /link/sandbox│
                       └─────────────────┘
```

---

## 📁 File Structure

```
/app/
├── extension/                    # Chrome Extension (MV3)
│   ├── manifest.json             # Extension manifest
│   ├── package.json              # Dependencies
│   ├── vite.config.js            # Build config
│   ├── build.sh                  # Build script
│   ├── icons/                    # Extension icons
│   └── src/
│       ├── background/
│       │   └── serviceWorker.js  # Background service worker
│       ├── content/
│       │   ├── index.js          # Content script entry
│       │   ├── checkoutDetector.js  # Merchant/amount detection
│       │   ├── overlayManager.js    # Overlay UI manager
│       │   └── content.css       # Content styles
│       ├── popup/
│       │   ├── index.html        # Popup page
│       │   ├── popup.js          # Popup UI (React)
│       │   └── popup.css         # Popup styles
│       ├── options/
│       │   ├── index.html        # Options page
│       │   ├── options.js        # Options UI (React)
│       │   └── options.css       # Options styles
│       └── shared/
│           ├── storage.js        # Chrome storage wrapper
│           ├── rewardEngine.js   # Client-side recommendation engine
│           ├── mockCards.js      # Card data (client)
│           └── mockPromos.js     # Promo data (client)
│
├── backend/                      # FastAPI Backend
│   ├── server.py                 # Main API server
│   ├── reward_engine.py          # Recommendation logic
│   ├── requirements.txt          # Python dependencies
│   ├── .env                      # Environment variables
│   └── data/
│       ├── cards.mock.json       # 5 realistic credit cards
│       └── promos.mock.json      # Rotating categories & promos
│
└── demo-sites/                   # Test checkout pages
    ├── dining-checkout.html      # Food delivery demo
    ├── travel-checkout.html      # Flight booking demo
    ├── amazon-checkout.html      # E-commerce demo
    └── README.md                 # Testing guide
```

---

## 🚀 Local Setup

### Prerequisites
- Python 3.9+
- Node.js 18+ (or yarn)
- Chrome browser
- MongoDB (for backend, already configured)

### 1. Backend Setup

```bash
cd /app/backend

# Install dependencies (if not already installed)
pip install -r requirements.txt

# Backend runs via supervisor - check status
sudo supervisorctl status backend

# Test API
curl http://localhost:8001/api/
curl -X POST http://localhost:8001/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"merchant": "doordash", "amount": 50, "category": "dining"}'
```

### 2. Extension Setup

```bash
cd /app/extension

# Install dependencies (already done)
yarn install

# Build extension
chmod +x build.sh
./build.sh

# OR use yarn build (when Vite setup is complete)
# yarn build
```

### 3. Load Extension in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right)
3. Click **Load unpacked**
4. Navigate to `/app/extension/dist` and select the folder
5. Extension should now appear in your browser!

### 4. Test with Demo Sites

```bash
# Open demo checkout pages
file:///app/demo-sites/dining-checkout.html
file:///app/demo-sites/travel-checkout.html
file:///app/demo-sites/amazon-checkout.html
```

Or use Python server:
```bash
cd /app/demo-sites
python3 -m http.server 8080
# Then visit http://localhost:8080/dining-checkout.html
```

---

## ⚙️ Configuration

### Environment Variables

**Backend** (`/app/backend/.env`):
```env
MONGO_URL=mongodb://localhost:27017/
DB_NAME=credit_card_advisor
CORS_ORIGINS=chrome-extension://*,http://localhost:*
```

**Extension** (set via Options page):
- **Use Backend:** Toggle client-side vs backend API
- **Backend URL:** `http://localhost:8001/api`
- **Show Overlay:** Auto-display recommendations
- **Auto-detect:** Automatically detect checkout pages

---

## 📊 Data & Logic

### Mock Cards (5 realistic cards)

1. **Chase Sapphire Reserve** - 3x dining/travel, $550 annual fee
2. **Amex Gold** - 4x dining/grocery, $250 annual fee  
3. **Citi Double Cash** - 2x everything, $0 annual fee
4. **Capital One Venture X** - 5x travel, $395 annual fee
5. **Discover It** - 5x rotating categories, $0 annual fee

### Reward Calculation

```javascript
totalRate = baseRate + categoryBonus + merchantBoost + promoBonus
expectedValue = totalRate × amount
```

**Example:** $50 at DoorDash
- Amex Gold: 1x base + 3x dining + 2x promo = **6x** → $3.00 cashback
- Chase Sapphire: 1x base + 2x dining + 2x merchant = **5x** → $2.50
- Citi Double: 2x base = **2x** → $1.00

**Best Card:** Amex Gold ✅

### Category Detection

Heuristics based on:
- URL/hostname (e.g., `doordash.com` → dining)
- Page title keywords
- Meta tags
- Merchant name patterns

---

## 🔒 Privacy & Security

### ✅ What We Collect:
- Card metadata (issuer, product, rewards) - **stored locally**
- Recommendation history - **stored locally**
- Merchant names & amounts - **for calculation only**

### ❌ What We DON'T Collect:
- Card numbers or CVV
- Personal identification
- Transaction history (beyond recommendations)
- Browsing data outside checkout pages

### Permissions Explained:

- **`storage`**: Store card preferences locally in browser
- **`activeTab`**: Read checkout page content to detect amounts
- **`scripting`**: Inject recommendation overlay
- **`host_permissions` (all sites)**: Detect checkouts across merchants
  - *Note: In production, narrow to specific merchant domains*

### Content Security Policy:

MV3 manifest with strict CSP:
```json
"content_security_policy": {
  "extension_pages": "script-src 'self'; object-src 'self'"
}
```

---

## 🧪 Testing

### Manual Testing

1. **Checkout Detection:**
   - Visit demo sites
   - Verify overlay appears with correct merchant/amount
   - Check category detection

2. **Card Recommendations:**
   - Add/remove cards in popup
   - Verify best card changes
   - Test with different amounts

3. **Promo Integration:**
   - Edit `/app/backend/data/promos.mock.json`
   - Change promo dates/amounts
   - Verify recommendations update

4. **Backend Integration:**
   - Enable "Use Backend" in options
   - Check API calls in Network tab
   - Compare client vs backend recommendations

### Unit Tests

**Reward Engine** (would implement with Vitest/Jest):
```javascript
test('recommends Amex Gold for dining', () => {
  const result = rewardEngine.recommendBestCard(
    'doordash', 50, 'dining', ['card-001', 'card-002']
  );
  expect(result.cardId).toBe('card-002'); // Amex Gold
  expect(result.totalRate).toBe(6.0);
});
```

---

## 🔮 Future Work

### Phase 1 (Post-MVP)
- **Real card linking** via Lava API (currently mocked)
- **Actual credit card data** from issuers
- **User accounts** with cloud sync
- **Sponsored card offers** (monetization)

### Phase 2 (Advanced)
- **Fetch.ai Agent Integration:**
  ```
  - Learn spending patterns
  - Predict rotating categories
  - Optimize card application timing
  - Alert on missed rewards
  ```
- **Bright Data Pipelines:**
  ```
  - Scrape issuer promo pages
  - Track rotating category schedules
  - Monitor merchant category changes
  - Rate-limit and backoff strategies
  ```

### Phase 3 (Scale)
- **Mobile wallets:** Apple Pay/Google Pay handoff
- **Bank integrations:** Direct issuer APIs
- **Affiliate partnerships:** Card application revenue
- **ML model:** Personalized recommendations

---

## 👥 For Hackathon Judges

### Demo Script

**5-Minute Walkthrough:**

1. **Install Extension** (30s)
   - Load unpacked from `/app/extension/dist`
   - Show popup with wallet

2. **Demo 1: Dining** (90s)
   - Open `dining-checkout.html` ($31.31)
   - Overlay appears → **Amex Gold (4x)** recommended
   - Show "Why this card?" breakdown
   - Compare with other cards

3. **Demo 2: Travel** (90s)
   - Open `travel-checkout.html` ($1,514.50)
   - **Capital One Venture X (8x with promo!)** recommended
   - Highlight active promo detection
   - Show expected value: $121.16

4. **Demo 3: Promo Power** (60s)
   - Open `amazon-checkout.html` ($118.14)
   - **Chase Sapphire (6x with Amazon promo)** wins
   - Show promo in options page
   - Toggle promo → recommendation changes

5. **Backend Integration** (60s)
   - Enable backend in options
   - Refresh demo page
   - Show API call in Network tab
   - Same recommendation (validates consistency)

### Key Innovations

✨ **Real-time checkout detection** with multi-heuristic parser  
✨ **Dual-mode operation** (client-only or backend API)  
✨ **Promo-aware recommendations** with rotating categories  
✨ **Privacy-first design** (no card numbers, local storage)  
✨ **Production-ready architecture** (MV3, React, FastAPI)  

---

## 🛠️ Tech Stack

**Extension:**
- Manifest V3 (latest Chrome extension standard)
- React 18 (UI components)
- Vanilla JS (content scripts for performance)
- Chrome Storage API (local data)

**Backend:**
- FastAPI (Python 3.9+)
- Motor (async MongoDB driver)
- Pydantic (data validation)

**Build:**
- Vite (bundler - configured but simple build script provided)
- Yarn (package manager)

---

## 📝 License & Credits

MIT License - Built for hackathon demonstration.

**Mock Data:** All credit card reward rates are realistic but simplified for demo purposes. Actual rates vary by issuer terms.

**Integrations (stubbed for MVP):**
- Lava API: Bank account/card linking
- Fetch.ai: Agentic learning & optimization
- Bright Data: Promo discovery pipelines

---

## 👋 Questions?

Check the demo sites README: `/app/demo-sites/README.md`  
Review hackathon plan: `/app/HACKATHON_PLAN.md`

**Happy reward maximizing!** 💳✨
