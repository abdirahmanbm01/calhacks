// Mock card data (client-side mirror of backend data)
export const MOCK_CARDS = [
  {
    id: 'card-001',
    issuer: 'Chase',
    product: 'Sapphire Reserve',
    network: 'Visa',
    baseEarning: 1.0,
    categories: [
      {key: 'dining', rateMultiplier: 3.0},
      {key: 'travel', rateMultiplier: 3.0},
      {key: 'streaming', rateMultiplier: 1.0}
    ],
    merchantBoosts: [
      {merchantRegex: 'doordash|ubereats|grubhub', bonusRate: 2.0}
    ],
    annualFee: 550,
    notes: 'Premium travel and dining card with airport lounge access'
  },
  {
    id: 'card-002',
    issuer: 'American Express',
    product: 'Gold Card',
    network: 'Amex',
    baseEarning: 1.0,
    categories: [
      {key: 'dining', rateMultiplier: 4.0},
      {key: 'grocery', rateMultiplier: 4.0},
      {key: 'travel', rateMultiplier: 3.0}
    ],
    merchantBoosts: [
      {merchantRegex: 'wholefoodsmarket|trader', bonusRate: 1.0}
    ],
    annualFee: 250,
    notes: 'Best for dining and grocery shopping'
  },
  {
    id: 'card-003',
    issuer: 'Citi',
    product: 'Double Cash',
    network: 'Mastercard',
    baseEarning: 2.0,
    categories: [],
    merchantBoosts: [],
    annualFee: 0,
    notes: 'Simple 2% cashback on everything'
  },
  {
    id: 'card-004',
    issuer: 'Capital One',
    product: 'Venture X',
    network: 'Visa',
    baseEarning: 2.0,
    categories: [
      {key: 'travel', rateMultiplier: 5.0},
      {key: 'hotels', rateMultiplier: 5.0}
    ],
    merchantBoosts: [
      {merchantRegex: 'expedia|booking|hotels', bonusRate: 3.0}
    ],
    annualFee: 395,
    notes: 'Premium travel card with high earning on bookings'
  },
  {
    id: 'card-005',
    issuer: 'Discover',
    product: 'It Cash Back',
    network: 'Discover',
    baseEarning: 1.0,
    categories: [
      {key: 'rotating', rateMultiplier: 5.0}
    ],
    merchantBoosts: [],
    annualFee: 0,
    notes: '5% rotating categories each quarter (gas, grocery, Amazon, restaurants)'
  }
];
