# QUICK START GUIDE - PROJECT_NAME

> Get up and running in **5 minutes**! ⚡

---

## 📋 Prerequisites

✅ Chrome browser (latest version)  
✅ Backend running (via supervisor - should be automatic)  
✅ Python 3.9+ and Node.js 18+ (already installed)

---

## 🚀 Installation (2 minutes)

### Step 1: Build the Extension

```bash
cd /app/extension
chmod +x build.sh
./build.sh
```

**Expected Output:**
```
Building PROJECT_NAME Extension...
Bundling background worker...
Bundling content script...
Copying popup...
Copying options...
✓ Build complete! Extension ready in ./dist/
```

### Step 2: Load in Chrome

1. Open Chrome
2. Navigate to `chrome://extensions/`
3. Enable **"Developer mode"** (toggle in top-right corner)
4. Click **"Load unpacked"**
5. Select folder: `/app/extension/dist`
6. Extension appears! ✅

### Step 3: Verify Backend

```bash
# Check backend is running
sudo supervisorctl status backend

# Test API
curl http://localhost:8001/api/
```

**Expected Response:**
```json
{"message":"PROJECT_NAME Credit Card Advisor API"}
```

---

## 🧪 Test Drive (3 minutes)

### Demo 1: Food Delivery

1. Open file: `/app/demo-sites/dining-checkout.html`
2. Wait 2-3 seconds
3. **Overlay should appear!** 🎉
4. Should recommend: **Amex Gold (6x rewards)**

### Demo 2: Flight Booking

1. Open file: `/app/demo-sites/travel-checkout.html`
2. Overlay appears
3. Should recommend: **Capital One Venture X (8x rewards)**

### Demo 3: Amazon

1. Open file: `/app/demo-sites/amazon-checkout.html`
2. Overlay appears
3. Should recommend: **Chase Sapphire (6x with promo)**

---

## ⚙️ Configuration

### Enable Backend API (Optional)

1. Click extension icon in Chrome toolbar
2. Click settings gear icon (⚙️)
3. Check: **"Use backend API for recommendations"**
4. Backend URL should be: `http://localhost:8001/api`
5. Click **"Save Settings"**
6. Refresh demo page - should still work!

### Manage Cards

**In Popup:**
- Click extension icon
- Go to "My Wallet" tab
- Click "+ Link Account" to add mock cards
- Or use "Quick Add" buttons for demo cards
- Remove cards with × button

**In Options:**
- Right-click extension icon → Options
- Check/uncheck cards to enable/disable
- Disabled cards won't be considered in recommendations

---

## 🔍 Verify Everything Works

### Checklist:

- [ ] Extension loads without errors in `chrome://extensions`
- [ ] Popup opens when clicking icon
- [ ] Demo sites show overlay automatically
- [ ] Merchant & amount are detected correctly
- [ ] Best card recommendation makes sense
- [ ] "See Other Cards" shows all alternatives
- [ ] Backend API returns 200 OK
- [ ] Options page saves settings successfully

### Common Issues:

**Overlay doesn't appear:**
- Check browser console (F12) for errors
- Verify content script loaded (should see console log)
- Try refreshing the page
- Ensure demo HTML file is fully loaded

**Wrong recommendation:**
- Check which cards are enabled in popup
- Verify category detection (should match merchant type)
- Look at promo dates in `/app/backend/data/promos.mock.json`

**Backend not responding:**
- Check: `sudo supervisorctl status backend`
- Check logs: `tail -f /var/log/supervisor/backend.out.log`
- Restart: `sudo supervisorctl restart backend`

---

## 📚 Next Steps

1. **Read Full Documentation:** `/app/README.md`
2. **Review Hackathon Plan:** `/app/HACKATHON_PLAN.md`
3. **Practice Demo:** `/app/DEMO_SCRIPT.md`
4. **Customize:**
   - Edit cards in `/app/backend/data/cards.mock.json`
   - Add promos in `/app/backend/data/promos.mock.json`
   - Adjust detection in `/app/extension/src/content/checkoutDetector.js`

---

## 🛠️ Development Mode

### Watch for Changes (Auto-rebuild)

```bash
cd /app/extension
yarn dev  # Watches for file changes
```

### Backend Development

```bash
cd /app/backend
# Edit server.py or reward_engine.py
sudo supervisorctl restart backend
tail -f /var/log/supervisor/backend.out.log
```

### Test API Directly

```bash
# Recommend card
curl -X POST http://localhost:8001/api/recommend \
  -H "Content-Type: application/json" \
  -d '{
    "merchant": "starbucks",
    "amount": 25.50,
    "category": "dining"
  }' | python3 -m json.tool

# Get all promos
curl http://localhost:8001/api/promos | python3 -m json.tool

# Link account (mock)
curl -X POST http://localhost:8001/api/link/sandbox \
  -H "Content-Type: application/json" \
  -d '{"userId": "user-123"}' | python3 -m json.tool
```

---

## 📊 File Overview

### Key Files to Know:

```
Extension:
- manifest.json          # Extension config
- src/content/checkoutDetector.js   # Finds merchant/amount
- src/shared/rewardEngine.js        # Calculates best card
- src/popup/popup.js                # Wallet UI
- src/options/options.js            # Settings UI

Backend:
- server.py              # FastAPI app with endpoints
- reward_engine.py       # Recommendation logic
- data/cards.mock.json   # Credit card data
- data/promos.mock.json  # Promotional offers

Demo:
- demo-sites/*.html      # Test checkout pages
```

---

## 🎯 Success Criteria

You'll know it's working when:

✅ Extension icon appears in Chrome toolbar  
✅ Clicking icon shows popup with wallet  
✅ Demo pages trigger overlay within 2 seconds  
✅ Recommendations change based on merchant/amount  
✅ Backend API responds to curl requests  
✅ No errors in browser console or backend logs  

---

## 🆘 Getting Help

1. **Check logs:**
   - Browser: F12 → Console tab
   - Backend: `tail -f /var/log/supervisor/backend.out.log`

2. **Verify services:**
   ```bash
   sudo supervisorctl status
   ```

3. **Rebuild extension:**
   ```bash
   cd /app/extension
   ./build.sh
   # Then reload in chrome://extensions
   ```

4. **Reset to defaults:**
   - Remove extension
   - Clear extension data in Chrome
   - Rebuild and reload

---

## 🎉 You're Ready!

Everything should be working now. Open a demo site and watch the magic happen! 💳✨

**Next:** Review `/app/DEMO_SCRIPT.md` for the full walkthrough you'll present to judges.

---

**Questions?** Check the main README: `/app/README.md`
