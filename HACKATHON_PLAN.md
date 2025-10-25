# HACKATHON PLAN - PROJECT_NAME

> **3-Day Development Timeline** for Smart Credit Card Advisor Extension

---

## \ud83c\udfaf Goal

Build a production-ready Chrome extension (MV3) + backend that recommends the best credit card at checkout for maximum rewards, with potential for Fetch.ai agent integration and Bright Data promo discovery.

---

## \ud83d\uddd3\ufe0f Day 1: Foundation & Core Detection

### Morning (4 hours)
**Scaffold & Setup**
- [x] Initialize extension structure (manifest.json MV3)
- [x] Set up FastAPI backend with MongoDB
- [x] Create mock card data (5 realistic cards with reward structures)
- [x] Create mock promo data (rotating categories, limited-time offers)
- [x] Configure build system (Vite + TailwindCSS)

**Deliverables:**
- Working extension loads in Chrome
- Backend `/api/` endpoint returns "Hello World"
- Mock data files ready

### Afternoon (4 hours)
**Merchant & Amount Detection**
- [x] Implement `checkoutDetector.js`:
  - Hostname parsing (e.g., `doordash.com` \u2192 "doordash")
  - Meta tag extraction (`og:site_name`)
  - Page title parsing
- [x] Amount detection with multiple selectors:
  - Common CSS classes (`.total`, `.cart-total`, `#order-total`)
  - E-commerce platform patterns (Shopify, WooCommerce)
  - Regex fallback for currency patterns
- [x] Category inference from merchant/URL keywords

**Testing:**
- Create 3 demo HTML pages (dining, travel, Amazon)
- Verify detection accuracy on each

**Deliverables:**
- `checkoutDetector.js` working on demo sites
- Console logs showing detected: merchant, amount, category

---

## \ud83e\udde0 Day 2: Recommendation Engine & Linking

### Morning (4 hours)
**Rule-Based Recommendation Engine**
- [x] Implement `rewardEngine.py` (backend):
  - `calculate_reward_rate()`: base + category + merchant + promo
  - `recommend_best_card()`: rank cards by expected value
  - Category detection heuristics
- [x] Mirror logic in `rewardEngine.js` (client-side fallback)
- [x] Create `/api/recommend` endpoint:
  - Input: `{merchant, amount, category?, userCards?}`
  - Output: `{cardId, cardName, totalRate, expectedValue, explanation, allRecommendations}`

**Testing:**
```bash
curl -X POST http://localhost:8001/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"merchant": "doordash", "amount": 50, "category": "dining", "userCards": ["card-001", "card-002"]}'
```

**Deliverables:**
- Backend returns accurate recommendations
- Client-side engine matches backend (when same inputs)

### Afternoon (4 hours)
**Lava Sandbox Integration (Mocked)**
- [x] Create `/api/link/sandbox` endpoint:
  - Accept `{userId, publicToken, accountType}`
  - Return mock linked cards (2-3 cards)
  - Add TODO comments for real Lava API integration
- [x] Document Lava flow:
  ```
  1. User clicks "Link Account" in popup
  2. Extension calls /api/link/sandbox
  3. Backend (would) exchange publicToken for access_token
  4. Backend (would) fetch credit cards from institution
  5. Store tokenized metadata (no card numbers)
  ```

**Promo Integration:**
- [x] Implement `/api/promos` endpoint
- [x] Load promos in recommendation calculation
- [x] Add promo breakdown to explanation

**Deliverables:**
- Link account flow works (mock)
- Promos influence recommendations correctly

---

## \ud83c\udfa8 Day 3: UI Polish, Analytics & Demo Prep

### Morning (4 hours)
**Extension UI Development**
- [x] **Popup** (`popup.js` + React):
  - Wallet view: list user cards, add/remove
  - History view: last 10 recommendations with sparkline chart (Chart.js)
  - "Link Account" button triggers sandbox flow
  - Quick-add demo cards
- [x] **Options Page** (`options.js` + React):
  - Backend toggle (client-only vs API mode)
  - Card management (enable/disable each card)
  - Promo schedule visualization
  - Privacy policy & permissions explanation
- [x] **Overlay** (`overlayManager.js`):
  - Gradient card design with merchant/amount
  - Recommended card with rate & expected value
  - "Why this card?" breakdown (collapsible)
  - "See other cards" comparison list
  - Close button with smooth animation

**Styling:**
- TailwindCSS utility classes
- Gradient backgrounds for recommended card
- Shadow DOM for style isolation in overlay

**Deliverables:**
- All UI components functional and styled
- Responsive design for different screen sizes

### Afternoon (3 hours)
**Analytics & Visualization**
- [x] Store recommendation history in `chrome.storage.local`
- [x] Build mini analytics in popup:
  - Last 10 recommendations
  - Total rewards earned (estimated)
  - Most-used card
  - (Optional) Chart.js sparkline of rewards over time

**Sponsored Offers (Placeholder):**
- [x] Create `applovinClient.ts` stub:
  - `getSponsoredOffer(merchant, category)` returns mock card ad
  - Display in overlay when user doesn't own best card
  - Add "Sponsored" badge
  - TODO: Integrate real Applovin SDK

**Deliverables:**
- Analytics working in popup
- Sponsored offer placeholder in overlay

### Evening (2 hours)
**Demo Recording & Documentation**
- [x] Write comprehensive README.md:
  - Elevator pitch
  - Architecture diagram (ASCII art)
  - File structure
  - Setup instructions
  - Privacy & security notes
  - Future work section
- [x] Create DEMO_SCRIPT.md:
  - 5-minute walkthrough for judges
  - 3 demo scenarios (dining, travel, Amazon)
  - Expected results table
- [x] Record screencast:
  - Extension installation
  - Demo site walkthroughs
  - Backend toggle demonstration
  - Card management in options
- [x] Prepare 2-minute pitch deck

**Final Testing:**
- Run through all 3 demo sites
- Test with backend on/off
- Verify all UI interactions
- Check browser console for errors

**Deliverables:**
- README.md complete
- DEMO_SCRIPT.md ready
- Screencast uploaded
- Extension packaged for judges

---

## \ud83d\udee0\ufe0f Technical Milestones

### \u2705 Must-Have (MVP)
- [x] Chrome extension loads and injects content script
- [x] Detects merchant + amount on 3 demo sites
- [x] Backend `/api/recommend` returns best card
- [x] Client-side fallback works (no backend needed)
- [x] Popup shows wallet + history
- [x] Overlay displays recommendation on checkout
- [x] Options page for settings + card management
- [x] Lava sandbox mock (link account button)
- [x] Promos influence recommendations

### \ud83c\udf1f Nice-to-Have (Stretch)
- [ ] Chart.js analytics in popup
- [ ] Sponsored offer integration (Applovin stub)
- [ ] E2E tests with Playwright
- [ ] Browser compatibility (Firefox, Edge)
- [ ] Unit tests for reward engine (Vitest)
- [ ] CI/CD pipeline for extension builds

---

## \ud83d\ude80 Future Enhancements (Post-Hackathon)

### Week 1-2: Production Readiness
- [ ] Real Lava API integration
  - OAuth flow for bank linking
  - Fetch actual credit cards from institutions
  - Store tokenized metadata (compliance: PCI-DSS)
- [ ] Issuer-level reward data ingestion
  - Partner APIs (Chase, Amex, Citi, etc.)
  - Real-time promo updates
- [ ] User authentication (Firebase/Supabase)
- [ ] Cloud sync for wallet across devices

### Month 1: Fetch.ai Agent Integration
```
Goal: Learn from spending patterns and optimize recommendations

Architecture:
1. Deploy Fetch.ai agent as microservice
2. Agent analyzes transaction history (from Lava)
3. Learns:
   - User's top spending categories
   - Rotating category optimal timing
   - Card application recommendations
4. Adjusts recommendation weights dynamically
5. Alerts:
   - "You're missing out on $X/month with current cards"
   - "Q2 rotating category starts tomorrow - activate Discover It"
   - "New card offer: Amex Gold ($200 bonus, worth it for your spending)"

Integration Points:
- Backend endpoint: /api/agent/optimize
- Agent trains on user's recommendation history
- Personalized models per user
- A/B test: rule-based vs agent-based recommendations
```

### Month 2-3: Bright Data Pipelines
```
Goal: Auto-discover promotions from issuer websites

Pipeline 1: Issuer Promo Scraping
- Target: chase.com/cards/..., americanexpress.com/offers, etc.
- Frequency: Daily
- Extract: Limited-time promos, merchant partnerships, bonus categories
- Rate-limit: Respect robots.txt, backoff on 429
- Store: PostgreSQL with version history

Pipeline 2: Rotating Category Tracking
- Target: Discover, Chase Freedom calendars
- Frequency: Quarterly
- Extract: Q1/Q2/Q3/Q4 category schedules
- Alert users 1 week before activation deadline

Pipeline 3: Merchant Category Mapping
- Target: Visa/Mastercard merchant category code (MCC) databases
- Validate: Our category detection heuristics
- Update: When merchants change categories

Bright Data Features:
- Residential proxies (avoid blocks)
- CAPTCHA solving
- Browser fingerprint rotation
- Webhook notifications on new promos
```

### Month 4+: Monetization & Scale
- [ ] Affiliate partnerships (card application revenue)
- [ ] Sponsored card offers (Applovin or direct)
- [ ] Premium tier ($5/mo):
  - Fetch.ai personalized agent
  - Real-time promo alerts
  - Receipt scanning for offline purchases
- [ ] Mobile app (React Native)
  - QR code scanner at POS
  - Apple Pay/Google Pay integration
- [ ] B2B: White-label for banks/fintechs

---

## \ud83d\udcca Success Metrics (Hackathon)

### Technical Excellence
- \u2705 Extension loads on first try (no errors)
- \u2705 Detects merchant/amount on 3/3 demo sites
- \u2705 Recommendations match backend calculations
- \u2705 Client-side fallback works when backend is off
- \u2705 All UI components render properly

### User Experience
- \u2705 Overlay appears within 2 seconds of page load
- \u2705 Recommendation is accurate (best card for scenario)
- \u2705 Explanation is clear ("4x dining + 2x promo = 6x total")
- \u2705 UI is polished (no rough edges)

### Demo Quality
- \u2705 5-minute walkthrough is smooth (no fumbling)
- \u2705 Showcases 3 different scenarios
- \u2705 Highlights key innovations (promo detection, dual-mode)
- \u2705 Explains future work (Fetch.ai, Bright Data)

---

## \ud83c\udfc6 Competitive Advantages

1. **Dual-mode operation**: Works offline (client-side) or with backend API
2. **Promo-aware**: Considers rotating categories + limited-time offers
3. **Privacy-first**: No card numbers stored, all data local
4. **Production-ready**: MV3, React, FastAPI, proper architecture
5. **Scalable**: Backend ready for Fetch.ai agent + Bright Data pipelines

---

## \ud83d\udcdd Notes for Development

### Debugging Tips
- **Content script not loading?** Check `chrome://extensions` for errors
- **Detection failing?** Log to console: `console.log('Detected:', {merchant, amount})`
- **Backend not responding?** Test with `curl` first
- **Overlay not showing?** Check Shadow DOM attachment

### Common Pitfalls
- \u26a0\ufe0f **CORS**: Backend must allow `chrome-extension://*` origin
- \u26a0\ufe0f **MV3 async**: Background service worker has lifecycle constraints
- \u26a0\ufe0f **Content script isolation**: Use `chrome.runtime.sendMessage` for communication
- \u26a0\ufe0f **Storage limits**: `chrome.storage.local` has 5MB quota (fine for MVP)

### Testing Checklist
- [ ] Extension installs without warnings
- [ ] Demo sites trigger overlay
- [ ] Popup opens and shows wallet
- [ ] Options page saves settings
- [ ] Backend API returns 200 OK
- [ ] Recommendations are deterministic (same input = same output)
- [ ] No console errors in any view

---

## \ud83d\ude80 Launch Plan (Post-Hackathon)

1. **Week 1**: Beta launch to 100 users
2. **Week 2-4**: Iterate on feedback, fix edge cases
3. **Month 2**: Public launch on Chrome Web Store
4. **Month 3**: Integrate Fetch.ai agent (closed beta)
5. **Month 4**: Bright Data pipelines (automated promo updates)
6. **Month 6**: Series A pitch ready ($1M ARR target)

---

## \ud83d\udc4f Credits

**Built for:** [Hackathon Name]  
**By:** [Your Team/Name]  
**Date:** January 2025  
**Tech Stack:** Chrome MV3, React, FastAPI, Lava, Fetch.ai, Bright Data

**Special Thanks:**
- Lava API for card linking sandbox
- Fetch.ai for agent framework
- Bright Data for web scraping infrastructure

---

**Let's build the future of rewards optimization!** \ud83d\udcb3\u2728
