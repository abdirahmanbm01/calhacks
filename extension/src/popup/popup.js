import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './popup.css';

function Popup() {
  const [cards, setCards] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [activeTab, setActiveTab] = useState('wallet');
  const [isLinking, setIsLinking] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // Get user cards
    chrome.runtime.sendMessage({ type: 'GET_USER_CARDS' }, (response) => {
      if (response.cards) {
        setCards(response.cards);
      }
    });

    // Get recommendation history
    chrome.storage.local.get(['recommendations'], (result) => {
      if (result.recommendations) {
        setRecommendations(result.recommendations.slice(0, 10));
      }
    });
  };

  const handleAddCard = (cardId) => {
    chrome.runtime.sendMessage(
      { type: 'ADD_CARD', card: { id: cardId, enabled: true } },
      (response) => {
        if (response.cards) {
          setCards(response.cards);
        }
      }
    );
  };

  const handleRemoveCard = (cardId) => {
    chrome.runtime.sendMessage(
      { type: 'REMOVE_CARD', cardId },
      (response) => {
        if (response.cards) {
          setCards(response.cards);
        }
      }
    );
  };

  const handleLinkAccount = () => {
    setIsLinking(true);
    chrome.runtime.sendMessage(
      {
        type: 'LINK_ACCOUNT',
        data: {
          userId: 'user-' + Date.now(),
          publicToken: 'sandbox-token-123'
        }
      },
      (response) => {
        setIsLinking(false);
        if (response.success) {
          loadData();
          alert('✓ Cards linked successfully!');
        } else {
          alert('Failed to link account: ' + (response.error || 'Unknown error'));
        }
      }
    );
  };

  const openOptions = () => {
    chrome.runtime.openOptionsPage();
  };

  return (
    <div className="popup-container">
      <div className="popup-header">
        <h1 className="popup-title">💳 PROJECT_NAME</h1>
        <button className="settings-btn" onClick={openOptions} title="Settings">
          ⚙️
        </button>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'wallet' ? 'active' : ''}`}
          onClick={() => setActiveTab('wallet')}
        >
          My Wallet
        </button>
        <button
          className={`tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          History
        </button>
      </div>

      <div className="popup-content">
        {activeTab === 'wallet' && (
          <div className="wallet-view">
            <div className="section-header">
              <h2 className="section-title">Your Cards ({cards.length})</h2>
              <button
                className="link-btn"
                onClick={handleLinkAccount}
                disabled={isLinking}
              >
                {isLinking ? 'Linking...' : '+ Link Account'}
              </button>
            </div>

            {cards.length === 0 ? (
              <div className="empty-state">
                <p>👋 No cards in your wallet yet!</p>
                <p className="empty-hint">Click "Link Account" to add cards via Lava sandbox</p>
              </div>
            ) : (
              <div className="cards-list">
                {cards.map(card => (
                  <div key={card.id} className="card-item" data-testid="wallet-card">
                    <div className="card-info">
                      <div className="card-name-row">
                        <span className="card-issuer">{card.issuer}</span>
                        <span className="card-network">{card.network}</span>
                      </div>
                      <div className="card-product">{card.product}</div>
                      {card.lastFour && (
                        <div className="card-number">•••• {card.lastFour}</div>
                      )}
                    </div>
                    <button
                      className="remove-btn"
                      onClick={() => handleRemoveCard(card.id)}
                      title="Remove card"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="quick-add">
              <p className="quick-add-title">Quick Add Demo Cards:</p>
              <div className="quick-add-buttons">
                <button
                  className="quick-add-btn"
                  onClick={() => handleAddCard('card-001')}
                >
                  Chase Sapphire
                </button>
                <button
                  className="quick-add-btn"
                  onClick={() => handleAddCard('card-002')}
                >
                  Amex Gold
                </button>
                <button
                  className="quick-add-btn"
                  onClick={() => handleAddCard('card-005')}
                >
                  Discover It
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-view">
            <h2 className="section-title">Recent Recommendations</h2>
            
            {recommendations.length === 0 ? (
              <div className="empty-state">
                <p>No recommendations yet</p>
                <p className="empty-hint">Visit a checkout page to see recommendations!</p>
              </div>
            ) : (
              <div className="history-list">
                {recommendations.map((rec, idx) => (
                  <div key={idx} className="history-item" data-testid="history-item">
                    <div className="history-header">
                      <span className="history-merchant">{rec.merchant}</span>
                      <span className="history-amount">${rec.amount}</span>
                    </div>
                    <div className="history-card">{rec.cardName}</div>
                    <div className="history-reward">
                      {rec.totalRate}x rewards → ${rec.expectedValue.toFixed(2)}
                    </div>
                    <div className="history-time">
                      {new Date(rec.timestamp).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Render
const root = ReactDOM.createRoot(document.getElementById('popup-root'));
root.render(<Popup />);
