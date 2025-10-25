// Mock promo data (client-side mirror of backend data)
export const MOCK_PROMOS = {
  currentQuarter: 'Q1-2025',
  rotatingCategories: [
    {
      cardId: 'card-005',
      quarter: 'Q1-2025',
      categories: ['grocery', 'drugstore'],
      bonusRate: 4.0,
      capAmount: 1500
    }
  ],
  limitedTimePromos: [
    {
      id: 'promo-001',
      cardId: 'card-001',
      merchant: 'amazon',
      bonusRate: 5.0,
      startDate: '2025-01-01',
      endDate: '2025-03-31',
      description: '5x points on Amazon purchases'
    },
    {
      id: 'promo-002',
      cardId: 'card-004',
      category: 'travel',
      bonusRate: 3.0,
      startDate: '2025-01-15',
      endDate: '2025-12-31',
      description: 'Extra 3x miles on all travel bookings'
    }
  ],
  merchantSpecificPromos: [
    {
      id: 'promo-003',
      merchants: ['doordash', 'ubereats'],
      cardId: 'card-002',
      bonusRate: 2.0,
      endDate: '2025-06-30',
      description: 'Extra 2x points on food delivery'
    }
  ]
};
