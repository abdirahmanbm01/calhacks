// Storage utilities for Chrome extension

const STORAGE_KEYS = {
  USER_CARDS: 'userCards',
  PREFERENCES: 'preferences',
  RECOMMENDATIONS: 'recommendations',
  USE_BACKEND: 'useBackend',
  BACKEND_URL: 'backendUrl'
};

export const storage = {
  // Get data from chrome.storage.local
  async get(key) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        resolve(result[key]);
      });
    });
  },

  // Set data in chrome.storage.local
  async set(key, value) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, () => {
        resolve();
      });
    });
  },

  // Remove data from chrome.storage.local
  async remove(key) {
    return new Promise((resolve) => {
      chrome.storage.local.remove([key], () => {
        resolve();
      });
    });
  },

  // Get all user cards
  async getUserCards() {
    const cards = await this.get(STORAGE_KEYS.USER_CARDS);
    return cards || [];
  },

  // Set user cards
  async setUserCards(cards) {
    await this.set(STORAGE_KEYS.USER_CARDS, cards);
  },

  // Add a card to user's wallet
  async addCard(card) {
    const cards = await this.getUserCards();
    const exists = cards.find(c => c.id === card.id);
    if (!exists) {
      cards.push(card);
      await this.setUserCards(cards);
    }
    return cards;
  },

  // Remove a card from user's wallet
  async removeCard(cardId) {
    const cards = await this.getUserCards();
    const filtered = cards.filter(c => c.id !== cardId);
    await this.setUserCards(filtered);
    return filtered;
  },

  // Get preferences
  async getPreferences() {
    const prefs = await this.get(STORAGE_KEYS.PREFERENCES);
    return prefs || {
      useBackend: false,
      backendUrl: 'http://localhost:8001/api',
      showOverlay: true,
      autoDetect: true
    };
  },

  // Set preferences
  async setPreferences(prefs) {
    await this.set(STORAGE_KEYS.PREFERENCES, prefs);
  },

  // Save recommendation history
  async saveRecommendation(recommendation) {
    const history = await this.get(STORAGE_KEYS.RECOMMENDATIONS) || [];
    history.unshift({
      ...recommendation,
      timestamp: Date.now()
    });
    // Keep only last 100 recommendations
    const trimmed = history.slice(0, 100);
    await this.set(STORAGE_KEYS.RECOMMENDATIONS, trimmed);
  },

  // Get recommendation history
  async getRecommendations() {
    return await this.get(STORAGE_KEYS.RECOMMENDATIONS) || [];
  }
};

export { STORAGE_KEYS };
