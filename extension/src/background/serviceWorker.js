// Background Service Worker (MV3)
// Handles extension lifecycle, message passing, and API calls

import { storage } from '../shared/storage.js';
import rewardEngine from '../shared/rewardEngine.js';

console.log('Background service worker initialized');

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message);

  if (message.type === 'GET_RECOMMENDATION') {
    handleGetRecommendation(message.data)
      .then(sendResponse)
      .catch(error => {
        console.error('Error getting recommendation:', error);
        sendResponse({ error: error.message });
      });
    return true; // Will respond asynchronously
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

// Handle recommendation request
async function handleGetRecommendation(data) {
  const { merchant, amount, category, pageTitle } = data;
  const prefs = await storage.getPreferences();
  const userCards = await storage.getUserCards();
  const userCardIds = userCards.map(c => c.id);

  let recommendation;

  // Try backend first if enabled
  if (prefs.useBackend) {
    try {
      recommendation = await fetchRecommendationFromBackend(
        prefs.backendUrl,
        merchant,
        amount,
        category,
        userCardIds,
        pageTitle
      );
    } catch (error) {
      console.warn('Backend request failed, falling back to client-side:', error);
      recommendation = null;
    }
  }

  // Fallback to client-side engine
  if (!recommendation) {
    recommendation = rewardEngine.recommendBestCard(
      merchant,
      amount,
      category,
      userCardIds,
      pageTitle
    );
  }

  // Save to history
  await storage.saveRecommendation(recommendation);

  return { recommendation };
}

// Fetch recommendation from backend API
async function fetchRecommendationFromBackend(backendUrl, merchant, amount, category, userCards, pageTitle) {
  const response = await fetch(`${backendUrl}/recommend`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      merchant,
      amount,
      category,
      userCards,
      pageTitle
    })
  });

  if (!response.ok) {
    throw new Error(`Backend request failed: ${response.status}`);
  }

  return await response.json();
}

// Handle account linking (Lava sandbox)
async function handleLinkAccount(data) {
  const prefs = await storage.getPreferences();
  const { userId, publicToken } = data;

  if (prefs.useBackend) {
    try {
      const response = await fetch(`${prefs.backendUrl}/link/sandbox`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: userId || 'user-' + Date.now(),
          publicToken,
          accountType: 'lava_sandbox'
        })
      });

      const result = await response.json();
      
      if (result.success && result.linkedCards) {
        // Add linked cards to wallet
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
    // Mock link for client-only mode
    const mockCards = [
      { id: 'card-001', issuer: 'Chase', product: 'Sapphire Reserve', lastFour: '4242', network: 'Visa' },
      { id: 'card-003', issuer: 'Citi', product: 'Double Cash', lastFour: '8888', network: 'Mastercard' }
    ];

    for (const card of mockCards) {
      await storage.addCard(card);
    }

    return {
      success: true,
      linkedCards: mockCards,
      message: 'Successfully linked cards (client-side mock)'
    };
  }
}

// Extension installation handler
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Extension installed:', details.reason);
  
  if (details.reason === 'install') {
    // Set default preferences on first install
    storage.setPreferences({
      useBackend: false,
      backendUrl: 'http://localhost:8001/api',
      showOverlay: true,
      autoDetect: true
    });

    // Add some default cards for demo
    const defaultCards = [
      { id: 'card-001', issuer: 'Chase', product: 'Sapphire Reserve', network: 'Visa', enabled: true },
      { id: 'card-003', issuer: 'Citi', product: 'Double Cash', network: 'Mastercard', enabled: true }
    ];

    storage.setUserCards(defaultCards);
  }
});
