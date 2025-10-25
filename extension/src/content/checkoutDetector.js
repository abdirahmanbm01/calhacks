// Checkout Detection Logic
// Detects merchant, amount, and category from page

class CheckoutDetector {
  constructor() {
    this.checkInterval = null;
    this.lastDetection = null;
  }

  startDetection(callback) {
    // Check immediately
    this.detect(callback);

    // Check periodically for dynamic content
    this.checkInterval = setInterval(() => {
      this.detect(callback);
    }, 2000);
  }

  stopDetection() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  detect(callback) {
    const merchant = this.detectMerchant();
    const amount = this.detectAmount();

    // Only trigger if we have valid data and it's different from last time
    if (merchant && amount > 0) {
      const detection = {
        merchant,
        amount,
        url: window.location.href,
        timestamp: Date.now()
      };

      // Check if this is a new detection
      const detectionKey = `${merchant}-${amount}`;
      if (this.lastDetection !== detectionKey) {
        this.lastDetection = detectionKey;
        callback(detection);
      }
    }
  }

  detectMerchant() {
    // Try multiple methods to detect merchant
    
    // 1. From hostname
    const hostname = window.location.hostname;
    const domain = hostname.replace('www.', '').split('.')[0];
    
    // 2. From meta tags
    const siteName = document.querySelector('meta[property="og:site_name"]')?.content;
    
    // 3. From title
    const title = document.title;
    
    return siteName || domain || this.extractMerchantFromTitle(title);
  }

  extractMerchantFromTitle(title) {
    // Try to extract merchant name from page title
    // Usually in format "Checkout - MerchantName" or "MerchantName - Checkout"
    const parts = title.split(/[-|]/)
      .map(p => p.trim())
      .filter(p => p.length > 0);
    
    return parts[0] || 'Unknown Merchant';
  }

  detectAmount() {
    // Try multiple selectors to find total amount
    const selectors = [
      // Common checkout selectors
      '[data-testid*="total"]',
      '[class*="total"]',
      '[id*="total"]',
      '[class*="grand-total"]',
      '[class*="order-total"]',
      '.cart-total',
      '.order-summary-total',
      '#order-total',
      '#cart-total',
      '.payment-due',
      '.amount-due',
      // E-commerce platforms
      '.checkout__order-summary-total',
      '.total-line__price',
      '[data-test="total-amount"]',
      '.subtotal-value',
    ];

    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      for (const el of elements) {
        const amount = this.extractAmount(el.textContent);
        if (amount > 0) {
          return amount;
        }
      }
    }

    // Fallback: search for currency patterns in visible text
    return this.detectAmountFromText();
  }

  extractAmount(text) {
    if (!text) return 0;
    
    // Remove currency symbols and extract number
    // Matches patterns like: $123.45, 123.45, $1,234.56, €123.45, £123.45
    const match = text.match(/[\$€£¥]?\s*([\d,]+\.\d{2})/)
    if (match) {
      const numStr = match[1].replace(/,/g, '');
      const amount = parseFloat(numStr);
      return isNaN(amount) ? 0 : amount;
    }
    
    return 0;
  }

  detectAmountFromText() {
    // Last resort: scan page text for "Total: $X.XX" patterns
    const bodyText = document.body.innerText;
    const lines = bodyText.split('\n');
    
    for (const line of lines) {
      if (/total|subtotal|amount due/i.test(line)) {
        const amount = this.extractAmount(line);
        if (amount > 0) {
          return amount;
        }
      }
    }
    
    return 0;
  }
}

export default CheckoutDetector;
