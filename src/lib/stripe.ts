import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
  typescript: true,
});

export const PLANS = {
  monthly: {
    priceId: process.env.STRIPE_MONTHLY_PRICE_ID!,
    name: 'Monthly',
    price: 10,
    interval: 'month' as const,
    charityMin: 1,        // £1 minimum charity contribution
    prizePool: 8,         // £8 goes to prize pool
  },
  yearly: {
    priceId: process.env.STRIPE_YEARLY_PRICE_ID!,
    name: 'Yearly',
    price: 96,
    interval: 'year' as const,
    charityMin: 9.6,
    prizePool: 76.8,
  },
};

// Prize pool split constants
export const PRIZE_SPLIT = {
  FIVE_MATCH: 0.40,
  FOUR_MATCH: 0.35,
  THREE_MATCH: 0.25,
};
