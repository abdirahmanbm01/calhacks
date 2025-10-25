// Client-side reward engine (mirrors backend logic)
// Can work standalone when backend is unavailable

import { MOCK_CARDS } from './mockCards.js';
import { MOCK_PROMOS } from './mockPromos.js';

class RewardEngine {
  constructor() {
    this.cards = MOCK_CARDS;
    this.promos = MOCK_PROMOS;
    this.categoryKeywords = this.initCategoryKeywords();
  }

  initCategoryKeywords() {
    return {
      dining: ['restaurant', 'cafe', 'dine', 'food', 'bistro', 'grill', 'kitchen', 'doordash', 'ubereats', 'grubhub'],
      grocery: ['grocery', 'supermarket', 'whole foods', 'trader joe', 'safeway', 'kroger', 'walmart'],
      travel: ['airline', 'flight', 'hotel', 'booking', 'expedia', 'airbnb', 'trip', 'travel'],
      gas: ['gas', 'fuel', 'shell', 'chevron', 'exxon', 'bp'],
      streaming: ['netflix', 'spotify', 'hulu', 'disney', 'prime video', 'apple music'],
      drugstore: ['pharmacy', 'cvs', 'walgreens', 'rite aid'],
      amazon: ['amazon']
    };
  }

  detectCategory(merchant, title = '') {
    const text = `${merchant.toLowerCase()} ${title.toLowerCase()}`;
    
    for (const [category, keywords] of Object.entries(this.categoryKeywords)) {
      for (const keyword of keywords) {
        if (text.includes(keyword)) {
          return category;
        }
      }
    }
    
    return 'general';
  }

  getMerchantMatch(merchant, merchantBoosts) {
    const merchantLower = merchant.toLowerCase();
    for (const boost of merchantBoosts) {
      const pattern = new RegExp(boost.merchantRegex, 'i');
      if (pattern.test(merchantLower)) {
        return boost;
      }
    }
    return null;
  }

  getActivePromo(cardId, merchant, category) {
    const now = new Date();
    
    // Check merchant-specific promos
    for (const promo of this.promos.merchantSpecificPromos || []) {
      if (promo.cardId === cardId) {
        const merchants = promo.merchants.map(m => m.toLowerCase());
        if (merchants.includes(merchant.toLowerCase())) {
          return promo;
        }
      }
    }
    
    // Check limited-time promos
    for (const promo of this.promos.limitedTimePromos || []) {
      if (promo.cardId === cardId) {
        if (promo.merchant && merchant.toLowerCase() === promo.merchant.toLowerCase()) {
          return promo;
        }
        if (promo.category && category === promo.category) {
          return promo;
        }
      }
    }
    
    // Check rotating categories
    for (const rotating of this.promos.rotatingCategories || []) {
      if (rotating.cardId === cardId && rotating.categories.includes(category)) {
        return rotating;
      }
    }
    
    return null;
  }

  calculateRewardRate(card, merchant, category, amount) {
    let baseRate = card.baseEarning;
    let categoryRate = 0;
    let merchantBoost = 0;
    let promoBonus = 0;
    
    // Category multiplier
    for (const cat of card.categories) {
      if (cat.key === category || cat.key === 'rotating') {
        categoryRate = cat.rateMultiplier - baseRate;
      }
    }
    
    // Merchant boost
    const merchantMatch = this.getMerchantMatch(merchant, card.merchantBoosts);
    if (merchantMatch) {
      merchantBoost = merchantMatch.bonusRate;
    }
    
    // Promo bonus
    const activePromo = this.getActivePromo(card.id, merchant, category);
    if (activePromo) {
      promoBonus = activePromo.bonusRate || 0;
    }
    
    const totalRate = baseRate + categoryRate + merchantBoost + promoBonus;
    const expectedValue = totalRate * amount;
    
    return {
      baseRate,
      categoryBonus: categoryRate,
      merchantBoost,
      promoBonus,
      totalRate,
      expectedValue,
      activePromo
    };
  }

  recommendBestCard(merchant, amount, category = null, userCards = null, pageTitle = '') {
    // Auto-detect category if not provided
    if (!category) {
      category = this.detectCategory(merchant, pageTitle);
    }
    
    // Filter to user's cards or use all cards
    let availableCards = this.cards;
    if (userCards && userCards.length > 0) {
      availableCards = this.cards.filter(c => userCards.includes(c.id));
    }
    
    if (availableCards.length === 0) {
      return {
        error: 'No cards available',
        merchant,
        amount,
        category
      };
    }
    
    // Calculate rewards for each card
    const recommendations = availableCards.map(card => {
      const calc = this.calculateRewardRate(card, merchant, category, amount);
      return { card, calculation: calc };
    });
    
    // Sort by expected value
    recommendations.sort((a, b) => b.calculation.expectedValue - a.calculation.expectedValue);
    
    const best = recommendations[0];
    const bestCard = best.card;
    const calc = best.calculation;
    
    // Generate explanation
    const explanationParts = [`Base rate: ${calc.baseRate}x`];
    if (calc.categoryBonus > 0) {
      explanationParts.push(`Category bonus (${category}): +${calc.categoryBonus}x`);
    }
    if (calc.merchantBoost > 0) {
      explanationParts.push(`Merchant boost: +${calc.merchantBoost}x`);
    }
    if (calc.promoBonus > 0) {
      const promoDesc = calc.activePromo?.description || 'Active promo';
      explanationParts.push(`Promo: +${calc.promoBonus}x (${promoDesc})`);
    }
    
    const explanation = explanationParts.join(' | ');
    
    return {
      cardId: bestCard.id,
      cardName: `${bestCard.issuer} ${bestCard.product}`,
      network: bestCard.network,
      totalRate: calc.totalRate,
      expectedValue: Math.round(calc.expectedValue * 100) / 100,
      breakdown: {
        baseRate: calc.baseRate,
        categoryBonus: calc.categoryBonus,
        merchantBoost: calc.merchantBoost,
        promoBonus: calc.promoBonus
      },
      explanation,
      merchant,
      amount,
      category,
      allRecommendations: recommendations.map(r => ({
        cardId: r.card.id,
        cardName: `${r.card.issuer} ${r.card.product}`,
        totalRate: r.calculation.totalRate,
        expectedValue: Math.round(r.calculation.expectedValue * 100) / 100
      }))
    };
  }
}

// TODO: Future enhancement - integrate with Fetch.ai agent
// The agent would learn from transaction history and optimize weights
export default new RewardEngine();
