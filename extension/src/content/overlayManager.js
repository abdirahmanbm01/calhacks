// Overlay Manager - Handles showing/hiding the recommendation overlay
// Creates a React root and injects the overlay component

class OverlayManager {
  constructor() {
    this.overlayRoot = null;
    this.isVisible = false;
  }

  show(checkoutInfo, recommendation) {
    if (this.isVisible) {
      this.update(checkoutInfo, recommendation);
      return;
    }

    this.create(checkoutInfo, recommendation);
    this.isVisible = true;
  }

  create(checkoutInfo, recommendation) {
    // Create overlay container
    this.overlayRoot = document.createElement('div');
    this.overlayRoot.id = 'project-name-overlay-root';
    this.overlayRoot.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;

    // Create shadow DOM for style isolation
    const shadowRoot = this.overlayRoot.attachShadow({ mode: 'open' });

    // Inject Tailwind styles (simplified)
    const style = document.createElement('style');
    style.textContent = `
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      
      .overlay-card {
        background: white;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
        padding: 20px;
        max-width: 380px;
        font-size: 14px;
        line-height: 1.5;
        animation: slideIn 0.3s ease-out;
      }

      @keyframes slideIn {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }

      .overlay-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
      }

      .overlay-title {
        font-size: 16px;
        font-weight: 600;
        color: #111;
      }

      .close-btn {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #666;
        padding: 0;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .close-btn:hover {
        color: #000;
      }

      .merchant-info {
        margin-bottom: 12px;
        padding: 12px;
        background: #f8f9fa;
        border-radius: 8px;
      }

      .merchant-name {
        font-weight: 600;
        color: #333;
      }

      .amount {
        font-size: 18px;
        font-weight: 700;
        color: #6366f1;
      }

      .recommended-card {
        margin-top: 16px;
        padding: 16px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border-radius: 8px;
      }

      .card-name {
        font-size: 18px;
        font-weight: 700;
        margin-bottom: 8px;
      }

      .card-network {
        font-size: 12px;
        opacity: 0.9;
        margin-bottom: 12px;
      }

      .reward-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .rate {
        font-size: 24px;
        font-weight: 700;
      }

      .expected-value {
        text-align: right;
      }

      .expected-label {
        font-size: 11px;
        opacity: 0.9;
      }

      .expected-amount {
        font-size: 20px;
        font-weight: 700;
      }

      .explanation {
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid rgba(255, 255, 255, 0.3);
        font-size: 12px;
        opacity: 0.95;
      }

      .actions {
        margin-top: 16px;
        display: flex;
        gap: 8px;
      }

      .btn {
        flex: 1;
        padding: 10px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 600;
        font-size: 13px;
        transition: all 0.2s;
      }

      .btn-primary {
        background: #6366f1;
        color: white;
      }

      .btn-primary:hover {
        background: #4f46e5;
      }

      .btn-secondary {
        background: #e5e7eb;
        color: #374151;
      }

      .btn-secondary:hover {
        background: #d1d5db;
      }

      .all-cards {
        margin-top: 16px;
        padding: 12px;
        background: #f8f9fa;
        border-radius: 8px;
      }

      .all-cards-title {
        font-weight: 600;
        margin-bottom: 8px;
        color: #333;
      }

      .card-option {
        padding: 8px;
        margin-bottom: 6px;
        background: white;
        border-radius: 6px;
        display: flex;
        justify-content: space-between;
        font-size: 13px;
      }

      .card-option-name {
        font-weight: 500;
        color: #555;
      }

      .card-option-value {
        font-weight: 600;
        color: #6366f1;
      }
    `;

    shadowRoot.appendChild(style);

    // Create overlay content
    const card = this.createOverlayHTML(checkoutInfo, recommendation);
    shadowRoot.appendChild(card);

    // Append to body
    document.body.appendChild(this.overlayRoot);
  }

  createOverlayHTML(checkoutInfo, recommendation) {
    const container = document.createElement('div');
    container.className = 'overlay-card';
    container.setAttribute('data-testid', 'card-recommendation-overlay');

    container.innerHTML = `
      <div class="overlay-header">
        <div class="overlay-title">💳 Best Card Recommendation</div>
        <button class="close-btn" data-action="close">&times;</button>
      </div>

      <div class="merchant-info">
        <div class="merchant-name">${this.escapeHtml(checkoutInfo.merchant)}</div>
        <div class="amount">$${checkoutInfo.amount.toFixed(2)}</div>
      </div>

      <div class="recommended-card">
        <div class="card-name">${this.escapeHtml(recommendation.cardName)}</div>
        <div class="card-network">${recommendation.network}</div>
        <div class="reward-info">
          <div>
            <span class="rate">${recommendation.totalRate}x</span>
            <div style="font-size: 12px; opacity: 0.9;">Rewards</div>
          </div>
          <div class="expected-value">
            <div class="expected-label">You'll earn</div>
            <div class="expected-amount">$${recommendation.expectedValue.toFixed(2)}</div>
          </div>
        </div>
        <div class="explanation">
          ${this.escapeHtml(recommendation.explanation)}
        </div>
      </div>

      <div class="actions">
        <button class="btn btn-secondary" data-action="show-all">See Other Cards</button>
        <button class="btn btn-primary" data-action="close">Got It!</button>
      </div>

      <div class="all-cards" style="display: none;" data-section="all-cards">
        <div class="all-cards-title">All Your Cards:</div>
        ${this.renderAllCards(recommendation.allRecommendations)}
      </div>
    `;

    // Add event listeners
    container.querySelector('[data-action="close"]').addEventListener('click', () => {
      this.hide();
    });

    const showAllBtn = container.querySelector('[data-action="show-all"]');
    const allCardsSection = container.querySelector('[data-section="all-cards"]');
    
    showAllBtn.addEventListener('click', () => {
      const isVisible = allCardsSection.style.display !== 'none';
      allCardsSection.style.display = isVisible ? 'none' : 'block';
      showAllBtn.textContent = isVisible ? 'See Other Cards' : 'Hide Other Cards';
    });

    return container;
  }

  renderAllCards(cards) {
    return cards.map(card => `
      <div class="card-option">
        <span class="card-option-name">${this.escapeHtml(card.cardName)}</span>
        <span class="card-option-value">${card.totalRate}x ($${card.expectedValue.toFixed(2)})</span>
      </div>
    `).join('');
  }

  update(checkoutInfo, recommendation) {
    if (!this.overlayRoot) return;
    
    // Remove old overlay and create new one
    this.hide();
    this.create(checkoutInfo, recommendation);
    this.isVisible = true;
  }

  hide() {
    if (this.overlayRoot && this.overlayRoot.parentNode) {
      this.overlayRoot.parentNode.removeChild(this.overlayRoot);
    }
    this.overlayRoot = null;
    this.isVisible = false;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

export default OverlayManager;
