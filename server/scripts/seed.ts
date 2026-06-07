/* eslint-disable no-console */
import { connectMongo, disconnectMongo } from '../src/db/mongoose.js';
import { SubscriptionPlan } from '../src/models/SubscriptionPlan.js';
import { InventoryItem } from '../src/models/InventoryItem.js';

const CLIENT_PLANS = [
  {
    slug: 'starter',
    audience: 'client' as const,
    name: 'Starter',
    price: '₦4,999/mo',
    features: ['3 active projects', 'Site updates', 'Basic chat'],
    order: 1,
  },
  {
    slug: 'pro',
    audience: 'client' as const,
    name: 'Professional',
    price: '₦12,999/mo',
    features: ['Unlimited projects', 'Material estimator', 'Priority support'],
    order: 2,
  },
];

const CONTRACTOR_PLANS = [
  {
    slug: 'profile-boost',
    audience: 'contractor' as const,
    name: 'Profile Boost',
    price: '₦2,999/mo',
    tagline: 'Get in front of more clients searching for contractors',
    icon: 'campaign',
    features: [
      'Featured in Find Contractors',
      'Priority listing in your service areas',
      'Profile view analytics',
    ],
    order: 1,
  },
  {
    slug: 'verified-pro',
    audience: 'contractor' as const,
    name: 'Verified Pro',
    price: '₦5,999/mo',
    tagline: 'Build trust with the verified badge and promoted profile',
    icon: 'verified-user',
    highlighted: true,
    features: [
      'Verified badge on your profile',
      'Identity & credential review',
      'Everything in Profile Boost',
      '"Verified" filter eligibility',
    ],
    order: 2,
  },
  {
    slug: 'premium-showcase',
    audience: 'contractor' as const,
    name: 'Premium Showcase',
    price: '₦9,999/mo',
    tagline: 'Maximum visibility for established contractors',
    icon: 'star',
    features: [
      'Top placement in search results',
      'Portfolio highlight carousel',
      'Verified Pro included',
      'Dedicated support line',
    ],
    order: 3,
  },
];

const INVENTORY = [
  { name: 'Portland Cement (50kg)', quantity: 240, unit: 'bags', status: 'In Stock' as const },
  { name: '12mm Steel Rods', quantity: 45, unit: 'tons', status: 'Low' as const },
  { name: 'Sharp Sand', quantity: 0, unit: 'm³', status: 'Out' as const },
];

async function main(): Promise<void> {
  await connectMongo();

  for (const p of [...CLIENT_PLANS, ...CONTRACTOR_PLANS]) {
    const filter = { audience: p.audience, slug: p.slug };
    await SubscriptionPlan.updateOne(filter, { $set: p }, { upsert: true });
  }
  console.log(`✓ Upserted ${CLIENT_PLANS.length} client + ${CONTRACTOR_PLANS.length} contractor plans`);

  for (const item of INVENTORY) {
    await InventoryItem.updateOne({ name: item.name }, { $setOnInsert: item }, { upsert: true });
  }
  console.log(`✓ Upserted ${INVENTORY.length} inventory items`);

  await disconnectMongo();
  console.log('Seed complete.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
