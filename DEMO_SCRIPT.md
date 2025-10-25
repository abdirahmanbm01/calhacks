# DEMO SCRIPT - PROJECT_NAME

> **5-Minute Walkthrough for Judges** 🎯

---

## 🎬 Setup (30 seconds)

**Before Demo:**
1. Chrome browser open with extensions page ready
2. `/app/extension/dist` folder prepared
3. Demo HTML files open in tabs (but hidden)
4. Backend running (already via supervisor)

**Opening Line:**
> "Hi! I'm here to show you PROJECT_NAME - a Chrome extension that maximizes your credit card rewards by recommending the best card to use at every checkout. Let me show you how it works!"

---

## 🎪 Act 1: Installation (30 seconds)

**Action:**
1. Go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select `/app/extension/dist`
5. Extension appears! Click the icon

**Script:**
> "First, I'll install the extension. It's built with Manifest V3 - the latest Chrome standard - so it's fast, secure, and privacy-first."

**Show:**
- Extension icon in toolbar
- Click icon → Popup opens with wallet view
- Point out: "Here's my wallet with 2 cards currently"

**Expected Result:**
- ✅ Extension loads without errors
- ✅ Popup shows 2 default cards (Chase Sapphire, Citi Double Cash)

---

## 🍔 Act 2: Dining Scenario (90 seconds)

**Action:**
1. Navigate to `file:///app/demo-sites/dining-checkout.html`
2. Wait 2 seconds for overlay to appear

**Script:**
> "I'm ordering food from FoodieExpress - a food delivery app. My cart total is $31.31. Watch what happens..."

**Overlay Appears:**
> "There it is! The extension detected this is a dining purchase and automatically recommended my **Amex Gold Card** - why? Let me show you."

**Click "Why this card?":**
> "The Amex Gold earns **6x rewards** on this purchase:
> - 1x base rate
> - +3x for dining category bonus
> - +2x from an active promo on food delivery apps
> 
> That's $1.88 in rewards on a $31 order. If I had used my Citi Double Cash, I'd only get 2x = 62 cents. That's a **3x difference!**"

**Click "See Other Cards":**
> "I can also compare all my cards side-by-side. Chase Sapphire would give me 5x, Amex Gold wins at 6x."

**Expected Result:**
- ✅ Overlay appears automatically
- ✅ Merchant detected: "FoodieExpress"
- ✅ Amount detected: "$31.31"
- ✅ Best card: Amex Gold (6x = $1.88)
- ✅ Explanation shows breakdown

---

## ✈️ Act 3: Travel Scenario (90 seconds)

**Action:**
1. Navigate to `file:///app/demo-sites/travel-checkout.html`
2. Wait for overlay

**Script:**
> "Now let's book a flight - round trip to Paris for 2 people. Total: $1,514.50."

**Overlay Appears:**
> "This time it recommends my **Capital One Venture X** at **8x rewards**! That's an amazing rate. Let's see why..."

**Show breakdown:**
> "The Venture X has:
> - 2x base rate on everything
> - +3x for travel category
> - +3x from an active promotional offer on all travel bookings
> 
> Total: **8x = $121.16 in rewards!** That essentially pays for a nice dinner in Paris."

**Key Point:**
> "Notice how the extension is **promo-aware**. It knows about limited-time offers, rotating quarterly categories, and merchant-specific bonuses. This isn't just looking at base rates - it's doing the math you should do but never have time for."

**Expected Result:**
- ✅ Travel category detected
- ✅ Best card: Capital One Venture X (8x = $121.16)
- ✅ Promo bonus highlighted in explanation

---

## 🛍️ Act 4: Amazon Promo (60 seconds)

**Action:**
1. Navigate to `file:///app/demo-sites/amazon-checkout.html`
2. Wait for overlay

**Script:**
> "Finally, shopping on Amazon - $118.14 total."

**Overlay Appears:**
> "It recommends **Chase Sapphire Reserve** - interesting! Normally Amazon is just general spending, but the extension detected an **active Q1 promo**: 5x points on Amazon purchases through March."

**Show:**
> "So I get:
> - 1x base + 5x promo = **6x total**
> - That's $7.09 in rewards
> 
> Without this promo, my Citi Double Cash (2x on everything) would have been better. But PROJECT_NAME is always watching for these deals."

**Expected Result:**
- ✅ Amazon detected from URL
- ✅ Promo applied: 5x bonus
- ✅ Best card: Chase Sapphire (6x = $7.09)

---

## ⚙️ Act 5: Backend Integration (60 seconds)

**Action:**
1. Click extension icon → Open Options
2. Check "Use backend API for recommendations"
3. Show backend URL: `http://localhost:8001/api`
4. Save settings
5. Refresh one demo page

**Script:**
> "What's cool is this works **two ways**:
> 1. **Client-side**: All calculations happen in the extension itself - super fast, works offline
> 2. **Backend mode**: Connects to our FastAPI server for more complex logic
> 
> Let me enable the backend..."

**After refresh:**
> "Same recommendation! That validates our algorithm is consistent. In production, the backend would handle:
> - Real-time promo updates from issuers
> - Personalized AI recommendations (more on that in a sec)
> - Multi-user data sync"

**Open Network tab:**
> "You can see the API call here - POST to `/api/recommend` with the transaction details, returns the best card recommendation."

**Expected Result:**
- ✅ Backend toggle works
- ✅ Same recommendation appears
- ✅ Network tab shows API call

---

## 🔮 Act 6: Future Work (60 seconds)

**Action:**
Open README.md "Future Work" section (or show a slide)

**Script:**
> "This is our MVP, but here's where it gets really exciting..."

### **Fetch.ai Agent Integration**
> "We're planning to integrate a **Fetch.ai agent** that:
> - Learns YOUR spending patterns over time
> - Predicts when you should activate rotating category bonuses
> - Recommends when to apply for new cards based on your habits
> - Alerts you when you're missing out on rewards
> 
> Example: 'Hey, you spend $500/month on dining. If you got the Amex Gold, you'd earn an extra $120/year.'"

### **Bright Data Pipelines**
> "We'll use **Bright Data** to automatically scrape:
> - Issuer promo pages (Chase, Amex, etc.) for new limited-time offers
> - Rotating category schedules (Discover publishes these quarterly)
> - Merchant category changes
> 
> This keeps our promo database fresh without manual updates. We'll implement rate-limiting, backoff strategies, and webhook notifications when new promos drop."

### **Privacy & Monetization**
> "Privacy is core:
> - We NEVER store card numbers or PII
> - All data stays local in your browser
> - Backend only sees: merchant name + amount (for recommendation)
> 
> Monetization:
> - Sponsored card offers (when you don't have the best card, we show 'Consider applying for X')
> - Affiliate revenue from card applications
> - Premium tier with AI personalization"

**Expected Result:**
- ✅ Clear vision for scale
- ✅ Technical integrations explained (Fetch.ai, Bright Data)
- ✅ Privacy & business model covered

---

## 📊 Summary Table

| Demo Site | Merchant | Amount | Category | Detected? | Best Card | Rate | Expected Value |
|-----------|----------|--------|----------|-----------|-----------|------|----------------|
| Dining | FoodieExpress | $31.31 | dining | ✅ | Amex Gold | 6x | $1.88 |
| Travel | TravelBooking | $1,514.50 | travel | ✅ | Venture X | 8x | $121.16 |
| Amazon | amazon | $118.14 | amazon | ✅ | Chase Sapphire | 6x | $7.09 |

**Total Rewards in Demo:** $130.13  
**If used wrong card (2x everywhere):** $33.29  
**Difference:** **$96.84 saved!** 🎉

---

## 🏆 Closing (30 seconds)

**Script:**
> "To recap, PROJECT_NAME:
> 1. ✅ **Detects checkouts** automatically across any merchant
> 2. ✅ **Calculates optimal card** considering base rates, categories, promos
> 3. ✅ **Shows real-time recommendations** in a beautiful overlay
> 4. ✅ **Privacy-first** - no card numbers stored
> 5. ✅ **Extensible** - ready for Fetch.ai agent learning and Bright Data promo discovery
> 
> Most people carry 3-5 credit cards and lose hundreds of dollars per year by using the wrong one. We solve that in 2 seconds at every checkout.
> 
> Thank you! I'm happy to answer questions or dive deeper into the code."

---

## 🛠️ Technical Deep-Dive (If Judges Ask)

### Architecture
- **Extension:** Manifest V3, React 18, Chrome Storage API
- **Backend:** FastAPI (Python), Motor (async MongoDB)
- **Detection:** Multi-heuristic (hostname, meta tags, selectors, regex)
- **Recommendation:** Expected value maximization: `(base + category + merchant + promo) × amount`

### Key Files
- `checkoutDetector.js`: Merchant/amount extraction
- `rewardEngine.py`: Backend recommendation logic (mirrored in `rewardEngine.js`)
- `overlayManager.js`: Shadow DOM overlay with style isolation
- `serviceWorker.js`: MV3 background worker for message routing

### Challenges Solved
1. **Dynamic checkout pages:** Different selectors across sites → multi-selector fallback
2. **Amount parsing:** Currency symbols, commas, decimals → robust regex
3. **Category inference:** Limited data → keyword mapping + learning hooks
4. **MV3 constraints:** No eval(), async service worker → careful event handling

### Testing
- Unit tests: Reward engine logic (deterministic)
- E2E tests: Demo sites with known expected outputs
- Backend/client parity: Same inputs → same recommendations

---

## 🐛 Troubleshooting (During Demo)

**If overlay doesn't appear:**
- Check console for errors
- Verify content script injected: `console.log('Content script loaded')`
- Refresh page and wait 3 seconds

**If wrong recommendation:**
- Check detected category: Should match merchant type
- Verify promo is active (check dates in `promos.mock.json`)
- Compare backend vs client-side result

**If backend fails:**
- Fall back to client-side mode (should happen automatically)
- Show error in options page: "Backend unavailable, using local engine"

---

## 📝 Q&A Prep

**Q: How accurate is merchant detection?**
> A: Very accurate for major sites (uses hostname, meta tags). For ambiguous sites, we show manual override button. In production, we'd use ML on merchant patterns.

**Q: What about privacy? Do you store card numbers?**
> A: Never. We only store card metadata (issuer, product, reward rates) - information you can find on the issuer's website. No card numbers, CVVs, or PII. All storage is local via Chrome Storage API.

**Q: How do you handle international cards?**
> A: MVP is US-focused, but architecture supports it. We'd add currency conversion, international merchant networks, and region-specific reward programs.

**Q: Why Fetch.ai specifically for the agent?**
> A: Fetch.ai agents are autonomous, can run continuously in background, learn from patterns, and execute actions (like sending alerts). Perfect for ongoing reward optimization.

**Q: What about browser compatibility?**
> A: Built on MV3 which works in Chrome, Edge, Brave. Firefox support requires minor manifest changes (we'd maintain two versions).

**Q: How do you monetize without compromising privacy?**
> A: Sponsored card offers (affiliate links), premium features (AI recommendations, real-time alerts), B2B white-label for banks/fintechs. We never sell user data.

---

**Good luck! You've got this!** 🚀💳✨
