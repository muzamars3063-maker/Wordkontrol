export const tariffs = [
  {
    id: 'free',
    price: { monthly: 0, yearly: 0 },
    limits: { wordsPerDay: 500, historyVersions: 3, teamMembers: 1 },
    highlight: false,
  },
  {
    id: 'standard',
    price: { monthly: 29000, yearly: 290000 },
    limits: { wordsPerDay: 10000, historyVersions: 20, teamMembers: 3 },
    highlight: false,
  },
  {
    id: 'pro',
    price: { monthly: 79000, yearly: 790000 },
    limits: { wordsPerDay: 50000, historyVersions: 100, teamMembers: 10 },
    highlight: true,
  },
  {
    id: 'team',
    price: { monthly: 199000, yearly: 1990000 },
    limits: { wordsPerDay: 200000, historyVersions: Infinity, teamMembers: Infinity },
    highlight: false,
  },
];

export const DEFAULT_PLAN_ID = 'free';
export const MAX_DAILY_WORDS = Math.max(...tariffs.map((item) => item.limits.wordsPerDay));

export function getPlan(id) {
  return tariffs.find((item) => item.id === id) ?? tariffs[0];
}

export function formatPrice(value) {
  return value.toLocaleString('ru-RU');
}
