// Content Script Entry Point
// Injected into all web pages to detect checkout and show overlay

import CheckoutDetector from './checkoutDetector.js';
import OverlayManager from './overlayManager.js';

console.log('PROJECT_NAME content script loaded');

let detector;
let overlayManager;

// Initialize
function init() {
  detector = new CheckoutDetector();
  overlayManager = new OverlayManager();

  // Start detecting checkout pages
  detector.startDetection((checkoutInfo) => {
    console.log('Checkout detected:', checkoutInfo);
    
    // Get recommendation and show overlay
    getRecommendation(checkoutInfo).then(result => {
      if (result.recommendation) {
        overlayManager.show(checkoutInfo, result.recommendation);
      }
    });
  });
}

// Get recommendation via background script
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

// Listen for preference changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.preferences) {
    const newPrefs = changes.preferences.newValue;
    if (newPrefs.showOverlay === false) {
      overlayManager.hide();
    }
  }
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
