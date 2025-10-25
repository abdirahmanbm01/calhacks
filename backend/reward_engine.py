import re
import json
from typing import List, Dict, Optional, Any
from datetime import datetime
from pathlib import Path


class RewardEngine:
    """Core reward calculation engine for credit card recommendations"""
    
    def __init__(self):
        self.cards = self._load_cards()
        self.promos = self._load_promos()
        self.category_keywords = self._init_category_keywords()
    
    def _load_cards(self) -> List[Dict]:
        """Load card data from mock JSON"""
        cards_path = Path(__file__).parent / 'data' / 'cards.mock.json'
        with open(cards_path, 'r') as f:
            return json.load(f)
    
    def _load_promos(self) -> Dict:
        """Load promo data from mock JSON"""
        promos_path = Path(__file__).parent / 'data' / 'promos.mock.json'
        with open(promos_path, 'r') as f:
            return json.load(f)
    
    def _init_category_keywords(self) -> Dict[str, List[str]]:
        """Initialize keyword mapping for category detection"""
        return {
            'dining': ['restaurant', 'cafe', 'dine', 'food', 'bistro', 'grill', 'kitchen', 'doordash', 'ubereats', 'grubhub'],
            'grocery': ['grocery', 'supermarket', 'whole foods', 'trader joe', 'safeway', 'kroger', 'walmart'],
            'travel': ['airline', 'flight', 'hotel', 'booking', 'expedia', 'airbnb', 'trip', 'travel'],
            'gas': ['gas', 'fuel', 'shell', 'chevron', 'exxon', 'bp'],
            'streaming': ['netflix', 'spotify', 'hulu', 'disney', 'prime video', 'apple music'],
            'drugstore': ['pharmacy', 'cvs', 'walgreens', 'rite aid'],
            'amazon': ['amazon']
        }
    
    def detect_category(self, merchant: str, title: str = '') -> str:
        """Detect category from merchant name and page title"""
        text = f"{merchant.lower()} {title.lower()}"
        
        for category, keywords in self.category_keywords.items():
            for keyword in keywords:
                if keyword in text:
                    return category
        
        return 'general'
    
    def get_merchant_match(self, merchant: str, merchant_boosts: List[Dict]) -> Optional[Dict]:
        """Check if merchant matches any boost patterns"""
        merchant_lower = merchant.lower()
        for boost in merchant_boosts:
            pattern = boost.get('merchantRegex', '')
            if re.search(pattern, merchant_lower, re.IGNORECASE):
                return boost
        return None
    
    def get_active_promo(self, card_id: str, merchant: str, category: str) -> Optional[Dict]:
        """Find active promo for card/merchant/category"""
        now = datetime.now()
        
        # Check merchant-specific promos
        for promo in self.promos.get('merchantSpecificPromos', []):
            if promo['cardId'] == card_id:
                if merchant.lower() in [m.lower() for m in promo['merchants']]:
                    return promo
        
        # Check limited-time promos
        for promo in self.promos.get('limitedTimePromos', []):
            if promo['cardId'] == card_id:
                # Check merchant match
                if 'merchant' in promo and merchant.lower() == promo['merchant'].lower():
                    return promo
                # Check category match
                if 'category' in promo and category == promo['category']:
                    return promo
        
        # Check rotating categories
        for rotating in self.promos.get('rotatingCategories', []):
            if rotating['cardId'] == card_id:
                if category in rotating['categories']:
                    return rotating
        
        return None
    
    def calculate_reward_rate(self, card: Dict, merchant: str, category: str, amount: float) -> Dict[str, Any]:
        """Calculate total reward rate for a card"""
        base_rate = card['baseEarning']
        category_rate = 0.0
        merchant_boost = 0.0
        promo_bonus = 0.0
        
        # Category multiplier
        for cat in card['categories']:
            if cat['key'] == category or cat['key'] == 'rotating':
                category_rate = cat['rateMultiplier'] - base_rate  # Additional rate beyond base
        
        # Merchant boost
        merchant_match = self.get_merchant_match(merchant, card['merchantBoosts'])
        if merchant_match:
            merchant_boost = merchant_match['bonusRate']
        
        # Promo bonus
        active_promo = self.get_active_promo(card['id'], merchant, category)
        if active_promo:
            promo_bonus = active_promo.get('bonusRate', 0)
        
        # Total rate = base + category bonus + merchant boost + promo
        total_rate = base_rate + category_rate + merchant_boost + promo_bonus
        expected_value = total_rate * amount
        
        return {
            'baseRate': base_rate,
            'categoryBonus': category_rate,
            'merchantBoost': merchant_boost,
            'promoBonus': promo_bonus,
            'totalRate': total_rate,
            'expectedValue': expected_value,
            'activePromo': active_promo
        }
    
    def recommend_best_card(
        self,
        merchant: str,
        amount: float,
        category: Optional[str] = None,
        user_cards: Optional[List[str]] = None,
        page_title: str = ''
    ) -> Dict[str, Any]:
        """Main recommendation function - returns best card with breakdown"""
        
        # Auto-detect category if not provided
        if not category:
            category = self.detect_category(merchant, page_title)
        
        # Filter to user's cards or use all cards
        available_cards = self.cards
        if user_cards:
            available_cards = [c for c in self.cards if c['id'] in user_cards]
        
        if not available_cards:
            return {
                'error': 'No cards available',
                'merchant': merchant,
                'amount': amount,
                'category': category
            }
        
        # Calculate rewards for each card
        recommendations = []
        for card in available_cards:
            calc = self.calculate_reward_rate(card, merchant, category, amount)
            recommendations.append({
                'card': card,
                'calculation': calc
            })
        
        # Sort by expected value (highest first)
        recommendations.sort(key=lambda x: x['calculation']['expectedValue'], reverse=True)
        
        best = recommendations[0]
        best_card = best['card']
        calc = best['calculation']
        
        # Generate explanation
        explanation_parts = [f"Base rate: {calc['baseRate']}x"]
        if calc['categoryBonus'] > 0:
            explanation_parts.append(f"Category bonus ({category}): +{calc['categoryBonus']}x")
        if calc['merchantBoost'] > 0:
            explanation_parts.append(f"Merchant boost: +{calc['merchantBoost']}x")
        if calc['promoBonus'] > 0:
            promo_desc = calc['activePromo']['description'] if calc['activePromo'] else 'Active promo'
            explanation_parts.append(f"Promo: +{calc['promoBonus']}x ({promo_desc})")
        
        explanation = ' | '.join(explanation_parts)
        
        return {
            'cardId': best_card['id'],
            'cardName': f"{best_card['issuer']} {best_card['product']}",
            'network': best_card['network'],
            'totalRate': calc['totalRate'],
            'expectedValue': round(calc['expectedValue'], 2),
            'breakdown': {
                'baseRate': calc['baseRate'],
                'categoryBonus': calc['categoryBonus'],
                'merchantBoost': calc['merchantBoost'],
                'promoBonus': calc['promoBonus']
            },
            'explanation': explanation,
            'merchant': merchant,
            'amount': amount,
            'category': category,
            'allRecommendations': [
                {
                    'cardId': r['card']['id'],
                    'cardName': f"{r['card']['issuer']} {r['card']['product']}",
                    'totalRate': r['calculation']['totalRate'],
                    'expectedValue': round(r['calculation']['expectedValue'], 2)
                }
                for r in recommendations
            ]
        }


# TODO: Future enhancement - integrate with Fetch.ai agent
# The agent would learn from transaction history and optimize weights
# based on user spending patterns and rotating category schedules
