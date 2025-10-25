#!/bin/bash
echo "Rebuilding extension without ES6 modules..."

rm -rf dist
mkdir -p dist dist/icons

# Copy manifest and icons
cp manifest.json dist/
cp -r icons/* dist/icons/ 2>/dev/null || true

# Build background.js (remove exports)
cat > dist/background.js << 'BGEOF'
// Background Service Worker (MV3)
// Storage utilities
const STORAGE_KEYS = {
  USER_CARDS: 'userCards',
  PREFERENCES: 'preferences',
  RECOMMENDATIONS: 'recommendations',
};

const storage = {
  async get(key) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        resolve(result[key]);
      });
    });
  },
  async set(key, value) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, resolve);
    });
  },
  async getUserCards() {
    const cards = await this.get(STORAGE_KEYS.USER_CARDS);
    return cards || [];
  },
  async setUserCards(cards) {
    await this.set(STORAGE_KEYS.USER_CARDS, cards);
  },
  async addCard(card) {
    const cards = await this.getUserCards();
    const exists = cards.find(c => c.id === card.id);
    if (!exists) {
      cards.push(card);
      await this.setUserCards(cards);
    }
    return cards;
  },
  async removeCard(cardId) {
    const cards = await this.getUserCards();
    const filtered = cards.filter(c => c.id !== cardId);
    await this.setUserCards(filtered);
    return filtered;
  },
  async getPreferences() {
    const prefs = await this.get(STORAGE_KEYS.PREFERENCES);
    return prefs || {
      useBackend: false,
      backendUrl: 'http://localhost:8001/api',
      showOverlay: true,
      autoDetect: true
    };
  },
  async setPreferences(prefs) {
    await this.set(STORAGE_KEYS.PREFERENCES, prefs);
  },
  async saveRecommendation(recommendation) {
    const history = await this.get(STORAGE_KEYS.RECOMMENDATIONS) || [];
    history.unshift({
      ...recommendation,
      timestamp: Date.now()
    });
    const trimmed = history.slice(0, 100);
    await this.set(STORAGE_KEYS.RECOMMENDATIONS, trimmed);
  },
  async getRecommendations() {
    return await this.get(STORAGE_KEYS.RECOMMENDATIONS) || [];
  }
};

console.log('Background service worker initialized');

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message);

  if (message.type === 'GET_RECOMMENDATION') {
    handleGetRecommendation(message.data)
      .then(sendResponse)
      .catch(error => {
        console.error('Error getting recommendation:', error);
        sendResponse({ error: error.message });
      });
    return true;
  }

  if (message.type === 'GET_USER_CARDS') {
    storage.getUserCards()
      .then(cards => sendResponse({ cards }))
      .catch(error => sendResponse({ error: error.message }));
    return true;
  }

  if (message.type === 'ADD_CARD') {
    storage.addCard(message.card)
      .then(cards => sendResponse({ cards }))
      .catch(error => sendResponse({ error: error.message }));
    return true;
  }

  if (message.type === 'REMOVE_CARD') {
    storage.removeCard(message.cardId)
      .then(cards => sendResponse({ cards }))
      .catch(error => sendResponse({ error: error.message }));
    return true;
  }

  if (message.type === 'LINK_ACCOUNT') {
    handleLinkAccount(message.data)
      .then(sendResponse)
      .catch(error => sendResponse({ error: error.message }));
    return true;
  }
});

async function handleGetRecommendation(data) {
  const { merchant, amount, category, pageTitle } = data;
  const prefs = await storage.getPreferences();
  const userCards = await storage.getUserCards();
  const userCardIds = userCards.map(c => c.id);

  let recommendation;

  if (prefs.useBackend) {
    try {
      recommendation = await fetchRecommendationFromBackend(
        prefs.backendUrl, merchant, amount, category, userCardIds, pageTitle
      );
    } catch (error) {
      console.warn('Backend failed, using fallback:', error);
      recommendation = null;
    }
  }

  if (!recommendation) {
    recommendation = {
      cardId: 'card-002',
      cardName: 'American Express Gold Card',
      network: 'Amex',
      totalRate: 4.0,
      expectedValue: amount * 4.0,
      breakdown: { baseRate: 1.0, categoryBonus: 3.0, merchantBoost: 0, promoBonus: 0 },
      explanation: 'Client-side fallback recommendation',
      merchant, amount, category: category || 'general',
      allRecommendations: []
    };
  }

  await storage.saveRecommendation(recommendation);
  return { recommendation };
}

async function fetchRecommendationFromBackend(backendUrl, merchant, amount, category, userCards, pageTitle) {
  const response = await fetch(`${backendUrl}/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ merchant, amount, category, userCards, pageTitle })
  });
  if (!response.ok) throw new Error(`Backend request failed: ${response.status}`);
  return await response.json();
}

async function handleLinkAccount(data) {
  const prefs = await storage.getPreferences();
  const { userId, publicToken } = data;

  if (prefs.useBackend) {
    try {
      const response = await fetch(`${prefs.backendUrl}/link/sandbox`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId || 'user-' + Date.now(), publicToken, accountType: 'lava_sandbox' })
      });
      const result = await response.json();
      if (result.success && result.linkedCards) {
        for (const card of result.linkedCards) {
          await storage.addCard(card);
        }
      }
      return result;
    } catch (error) {
      console.error('Link account failed:', error);
      throw error;
    }
  } else {
    const mockCards = [
      { id: 'card-001', issuer: 'Chase', product: 'Sapphire Reserve', lastFour: '4242', network: 'Visa' },
      { id: 'card-003', issuer: 'Citi', product: 'Double Cash', lastFour: '8888', network: 'Mastercard' }
    ];
    for (const card of mockCards) {
      await storage.addCard(card);
    }
    return { success: true, linkedCards: mockCards, message: 'Successfully linked cards (client-side mock)' };
  }
}

chrome.runtime.onInstalled.addListener((details) => {
  console.log('Extension installed:', details.reason);
  if (details.reason === 'install') {
    storage.setPreferences({
      useBackend: false,
      backendUrl: 'http://localhost:8001/api',
      showOverlay: true,
      autoDetect: true
    });
    const defaultCards = [
      { id: 'card-001', issuer: 'Chase', product: 'Sapphire Reserve', network: 'Visa', enabled: true },
      { id: 'card-003', issuer: 'Citi', product: 'Double Cash', network: 'Mastercard', enabled: true }
    ];
    storage.setUserCards(defaultCards);
  }
});
BGEOF

# Build content.js (inline everything)
cat src/content/checkoutDetector.js src/content/overlayManager.js > dist/content.js
cat >> dist/content.js << 'CTEOF'

// Content Script Main
console.log('PROJECT_NAME content script loaded');

let detector;
let overlayManager;

function init() {
  detector = new CheckoutDetector();
  overlayManager = new OverlayManager();

  detector.startDetection((checkoutInfo) => {
    console.log('Checkout detected:', checkoutInfo);
    getRecommendation(checkoutInfo).then(result => {
      if (result.recommendation) {
        overlayManager.show(checkoutInfo, result.recommendation);
      }
    });
  });
}

function getRecommendation(checkoutInfo) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      {
        type: 'GET_RECOMMENDATION',
        data: {
          merchant: checkoutInfo.merchant,
          amount: checkoutInfo.amount,
          category: checkoutInfo.category,
          pageTitle: document.title
        }
      },
      (response) => {
        resolve(response || {});
      }
    );
  });
}

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.preferences) {
    const newPrefs = changes.preferences.newValue;
    if (newPrefs.showOverlay === false) {
      overlayManager.hide();
    }
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
CTEOF

# Copy CSS
cp src/content/content.css dist/

# Copy popup files
cp src/popup/index.html dist/popup.html
cp src/popup/popup.js dist/popup.js  
cp src/popup/popup.css dist/popup.css

# Copy options files
cp src/options/index.html dist/options.html
cp src/options/options.js dist/options.js
cp src/options/options.css dist/options.css

echo "✓ Extension rebuilt successfully!"
echo ""
echo "Load in Chrome:"
echo "1. chrome://extensions/"
echo "2. Enable Developer mode"
echo "3. Load unpacked → select /app/extension/dist/"
