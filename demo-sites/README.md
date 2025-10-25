# Demo Sites for PROJECT_NAME Extension

These HTML files simulate checkout pages from different merchants to test the extension.

## Demo Sites

### 1. dining-checkout.html - FoodieExpress
- **Category:** Dining / Food Delivery
- **Amount:** $31.31
- **Best Card:** Amex Gold (4x dining) or Chase Sapphire (3x + merchant boost)
- **Test:** Should detect "dining" category and recommend high dining rewards card

### 2. travel-checkout.html - TravelBooking
- **Category:** Travel
- **Amount:** $1,514.50
- **Best Card:** Capital One Venture X (5x travel) or Chase Sapphire (3x travel)
- **Test:** Should detect "travel" category and recommend travel rewards card
- **Promo:** Capital One Venture X has active promo for extra 3x miles

### 3. amazon-checkout.html - Amazon
- **Category:** Amazon / General
- **Amount:** $118.14
- **Best Card:** Chase Sapphire Reserve (5x promo on Amazon until Q1 2025)
- **Test:** Should detect Amazon merchant and apply active promo

## How to Test

1. **Load Extension:**
   ```bash
   cd /app/extension
   yarn build
   ```
   Then load `/app/extension/dist` as unpacked extension in Chrome

2. **Open Demo Sites:**
   - Open each demo HTML file in a new tab
   - File → Open File → select demo HTML
   - Or use `file:///app/demo-sites/dining-checkout.html`

3. **Verify Detection:**
   - Overlay should appear automatically showing best card recommendation
   - Check that merchant name is detected correctly
   - Verify amount is parsed accurately
   - Confirm category is identified properly

4. **Test Different Scenarios:**
   - Add/remove cards in the popup
   - Toggle cards in options page
   - Change promo dates in `/app/backend/data/promos.mock.json`
   - Verify recommendations change accordingly

## Testing with Backend

1. **Start Backend:**
   ```bash
   cd /app/backend
   # Backend should be running via supervisor
   ```

2. **Enable Backend in Extension:**
   - Open extension options
   - Check "Use backend API for recommendations"
   - Ensure backend URL is `http://localhost:8001/api`
   - Save settings

3. **Test API Integration:**
   - Visit demo sites again
   - Check browser console for API calls
   - Verify recommendations match backend calculations

## Expected Results

| Demo Site | Detected Merchant | Amount | Category | Best Card (Default Wallet) |
|-----------|------------------|---------|----------|---------------------------|
| Dining | FoodieExpress | $31.31 | dining | Amex Gold (4x) |
| Travel | TravelBooking | $1,514.50 | travel | Capital One Venture X (5x + promo) |
| Amazon | amazon | $118.14 | amazon | Chase Sapphire (1x base + 5x promo) |

## Troubleshooting

- **Overlay doesn't appear:** Check console for errors, verify content script loaded
- **Wrong amount detected:** Check selectors in checkoutDetector.js
- **Wrong category:** Update category keywords in rewardEngine.js
- **Backend not responding:** Verify backend is running and CORS is configured
