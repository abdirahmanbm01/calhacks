import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { MOCK_CARDS } from '../shared/mockCards.js';
import './options.css';

function Options() {
  const [preferences, setPreferences] = useState({
    useBackend: false,
    backendUrl: 'http://localhost:8001/api',
    showOverlay: true,
    autoDetect: true
  });
  const [userCards, setUserCards] = useState([]);
  const [allCards] = useState(MOCK_CARDS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    chrome.storage.local.get(['preferences', 'userCards'], (result) => {
      if (result.preferences) {
        setPreferences(result.preferences);
      }
      if (result.userCards) {
        setUserCards(result.userCards);
      }
    });
  };

  const handleSavePreferences = async () => {
    chrome.storage.local.set({ preferences }, () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  };

  const toggleCard = (cardId) => {
    const card = allCards.find(c => c.id === cardId);
    const exists = userCards.find(c => c.id === cardId);
    
    let newCards;
    if (exists) {
      newCards = userCards.filter(c => c.id !== cardId);
    } else {
      newCards = [...userCards, { ...card, enabled: true }];
    }
    
    setUserCards(newCards);
    chrome.storage.local.set({ userCards: newCards });
  };

  const isCardEnabled = (cardId) => {
    return userCards.some(c => c.id === cardId);
  };

  return (
    <div className="options-container">
      <div className="options-header">
        <h1>💳 PROJECT_NAME Settings</h1>
        <p className="subtitle">Configure your credit card advisor</p>
      </div>

      <div className="options-content">
        {/* Backend Settings */}
        <div className="settings-section">
          <h2 className="section-title">Backend Configuration</h2>
          <div className="setting-item">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={preferences.useBackend}
                onChange={(e) => setPreferences({...preferences, useBackend: e.target.checked})}
              />
              <span>Use backend API for recommendations</span>
            </label>
            <p className="setting-description">
              When enabled, recommendations are fetched from your backend server.
              Otherwise, calculations run locally in the extension.
            </p>
          </div>

          {preferences.useBackend && (
            <div className="setting-item">
              <label className="input-label">
                Backend URL
                <input
                  type="text"
                  className="text-input"
                  value={preferences.backendUrl}
                  onChange={(e) => setPreferences({...preferences, backendUrl: e.target.value})}
                  placeholder="http://localhost:8001/api"
                />
              </label>
            </div>
          )}
        </div>

        {/* Display Settings */}
        <div className="settings-section">
          <h2 className="section-title">Display Settings</h2>
          <div className="setting-item">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={preferences.showOverlay}
                onChange={(e) => setPreferences({...preferences, showOverlay: e.target.checked})}
              />
              <span>Show recommendation overlay on checkout pages</span>
            </label>
          </div>
          
          <div className="setting-item">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={preferences.autoDetect}
                onChange={(e) => setPreferences({...preferences, autoDetect: e.target.checked})}
              />
              <span>Auto-detect checkout pages</span>
            </label>
          </div>
        </div>

        {/* Card Management */}
        <div className="settings-section">
          <h2 className="section-title">Manage Your Cards</h2>
          <p className="section-description">
            Select which cards to include in recommendations. Only enabled cards will be considered.
          </p>
          
          <div className="cards-grid">
            {allCards.map(card => {
              const enabled = isCardEnabled(card.id);
              return (
                <div
                  key={card.id}
                  className={`card-toggle ${enabled ? 'enabled' : ''}`}
                  onClick={() => toggleCard(card.id)}
                >
                  <div className="card-toggle-header">
                    <div>
                      <div className="card-issuer">{card.issuer}</div>
                      <div className="card-product">{card.product}</div>
                    </div>
                    <div className="card-checkbox">
                      {enabled && '✓'}
                    </div>
                  </div>
                  <div className="card-details">
                    <div className="card-network-badge">{card.network}</div>
                    <div className="card-base-rate">{card.baseEarning}x base</div>
                  </div>
                  <div className="card-categories">
                    {card.categories.slice(0, 3).map(cat => (
                      <span key={cat.key} className="category-badge">
                        {cat.key}: {cat.rateMultiplier}x
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Privacy & Permissions */}
        <div className="settings-section">
          <h2 className="section-title">Privacy & Security</h2>
          <div className="privacy-info">
            <h3>🔒 What we collect:</h3>
            <ul>
              <li>Card metadata (issuer, product name, reward rates) - stored locally</li>
              <li>Recommendation history - stored locally in your browser</li>
              <li>Merchant names and transaction amounts - for recommendation calculation only</li>
            </ul>
            
            <h3>❌ What we DON'T collect:</h3>
            <ul>
              <li>Card numbers or CVV</li>
              <li>Personal identification information</li>
              <li>Transaction history beyond recommendations</li>
            </ul>
            
            <h3>🔑 Permissions explained:</h3>
            <ul>
              <li><strong>storage:</strong> Store your card preferences locally</li>
              <li><strong>activeTab:</strong> Read checkout page content to detect amounts</li>
              <li><strong>scripting:</strong> Inject recommendation overlay</li>
              <li><strong>host_permissions (all sites):</strong> Detect checkouts across all merchants (for demo; should be narrowed in production)</li>
            </ul>
          </div>
        </div>

        {/* Save Button */}
        <div className="save-section">
          <button
            className="save-btn"
            onClick={handleSavePreferences}
            data-testid="save-settings-btn"
          >
            {saved ? '✓ Saved!' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Render
const root = ReactDOM.createRoot(document.getElementById('options-root'));
root.render(<Options />);
