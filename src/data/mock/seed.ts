import type {
  ChatMessage,
  Contractor,
  Conversation,
  InventoryItem,
  Project,
  SiteUpdate,
  ContractorGrowthPlan,
  SubscriptionPlan,
  VerificationRequest,
} from './types';

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'luxury-villa-asokoro',
    title: 'Luxury Villa - Asokoro',
    location: 'Abuja, Nigeria',
    status: 'Active',
    scheduleLabel: 'On Schedule',
    progressPercent: 65,
    lastUpdated: 'Today, 08:30 AM',
    phases: [
      { name: 'Foundation', percent: 100, color: '#2e7d32' },
      { name: 'Structure', percent: 65 },
      { name: 'Finishing', percent: 20 },
    ],
    joinCode: '48291001',
    createdByUserId: 'seed-user',
    members: [],
  },
  {
    id: 'lekki-apartments',
    title: 'Lekki Phase 2 Apartments',
    location: 'Lagos, Nigeria',
    status: 'Active',
    scheduleLabel: 'On Schedule',
    progressPercent: 42,
    lastUpdated: 'Yesterday, 04:15 PM',
    phases: [
      { name: 'Foundation', percent: 100, color: '#2e7d32' },
      { name: 'Structure', percent: 42 },
      { name: 'Finishing', percent: 0 },
    ],
    joinCode: '48291002',
    createdByUserId: 'seed-user',
    members: [],
  },
];

export const MOCK_SITE_UPDATES: SiteUpdate[] = [
  {
    id: 'su-1',
    projectId: 'luxury-villa-asokoro',
    title: 'Foundation pour completed',
    body: 'Curing period started. Structural steel delivery scheduled for Monday.',
    author: 'A.N.A Zagi (Admin)',
    timestamp: 'Today, 10:24 AM',
  },
  {
    id: 'su-2',
    projectId: 'luxury-villa-asokoro',
    title: 'Site safety walkthrough',
    body: 'All PPE compliance verified. Minor signage update at east gate.',
    author: 'Site Engineer',
    timestamp: 'Yesterday, 3:45 PM',
  },
];

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    projectId: 'luxury-villa-asokoro',
    projectTitle: 'Luxury Villa - Asokoro',
    lastMessage: 'Steel delivery confirmed for Monday.',
    timestamp: '10:32 AM',
    unread: 2,
  },
  {
    id: 'conv-2',
    projectId: 'lekki-apartments',
    projectTitle: 'Lekki Phase 2 Apartments',
    lastMessage: 'Please review the updated BOQ.',
    timestamp: 'Yesterday',
    unread: 0,
  },
];

export const MOCK_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    projectId: 'luxury-villa-asokoro',
    sender: 'Site Engineer',
    text: 'Foundation pour completed. Curing started.',
    timestamp: '9:15 AM',
    isOwn: false,
  },
  {
    id: 'm2',
    projectId: 'luxury-villa-asokoro',
    sender: 'You',
    text: 'Great. Please confirm steel delivery date.',
    timestamp: '9:18 AM',
    isOwn: true,
  },
  {
    id: 'm3',
    projectId: 'luxury-villa-asokoro',
    sender: 'Site Engineer',
    text: 'Steel delivery confirmed for Monday.',
    timestamp: '10:32 AM',
    isOwn: false,
  },
];

export const MOCK_CONTRACTORS: Contractor[] = [
  {
    id: 'c1',
    name: 'BuildRight Nigeria Ltd.',
    specialty: 'Structural & Civil',
    rating: 4.8,
    location: 'Abuja',
    verified: true,
  },
  {
    id: 'c2',
    name: 'Lagos Prime Developers',
    specialty: 'Residential',
    rating: 4.6,
    location: 'Lagos',
    verified: true,
  },
  {
    id: 'c3',
    name: 'Northern Edge Construction',
    specialty: 'Commercial',
    rating: 4.4,
    location: 'Kano',
    verified: false,
  },
];

export const MOCK_INVENTORY: InventoryItem[] = [
  { id: 'i1', name: 'Portland Cement (50kg)', quantity: 240, unit: 'bags', status: 'In Stock' },
  { id: 'i2', name: '12mm Steel Rods', quantity: 45, unit: 'tons', status: 'Low' },
  { id: 'i3', name: 'Sharp Sand', quantity: 0, unit: 'm³', status: 'Out' },
];

export const MOCK_VERIFICATION_QUEUE: VerificationRequest[] = [
  {
    id: 'v1',
    name: 'Emeka Okafor',
    role: 'Contractor',
    submittedAt: '2 hours ago',
    status: 'pending',
  },
  {
    id: 'v2',
    name: 'Fatima Bello',
    role: 'Client',
    submittedAt: '1 day ago',
    status: 'pending',
  },
];

export const MOCK_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: '₦4,999/mo',
    features: ['3 active projects', 'Site updates', 'Basic chat'],
  },
  {
    id: 'pro',
    name: 'Professional',
    price: '₦12,999/mo',
    features: ['Unlimited projects', 'Material estimator', 'Priority support'],
  },
];

/** Contractor visibility & trust plans (not site subscriptions) */
export const MOCK_CONTRACTOR_PLANS: ContractorGrowthPlan[] = [
  {
    id: 'profile-boost',
    name: 'Profile Boost',
    price: '₦2,999/mo',
    tagline: 'Get in front of more clients searching for contractors',
    icon: 'campaign',
    features: [
      'Featured in Find Contractors',
      'Priority listing in your service areas',
      'Profile view analytics',
    ],
  },
  {
    id: 'verified-pro',
    name: 'Verified Pro',
    price: '₦5,999/mo',
    tagline: 'Build trust with the verified badge and promoted profile',
    icon: 'verified-user',
    highlighted: true,
    features: [
      'Verified badge on your profile',
      'Identity & credential review',
      'Everything in Profile Boost',
      '“Verified” filter eligibility',
    ],
  },
  {
    id: 'premium-showcase',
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
  },
];
