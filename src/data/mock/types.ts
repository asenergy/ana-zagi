export type UserRole = 'client' | 'contractor' | 'admin';

export type ProjectMember = {
  userId: string;
  displayName: string;
  role: UserRole;
  joinedAt: string;
};

export type Project = {
  id: string;
  title: string;
  location: string;
  status: 'Active' | 'Paused' | 'Completed';
  scheduleLabel: string;
  progressPercent: number;
  lastUpdated: string;
  phases: { name: string; percent: number; color?: string }[];
  joinCode: string;
  createdByUserId: string;
  members: ProjectMember[];
};

export type SiteUpdate = {
  id: string;
  projectId: string;
  title: string;
  body: string;
  author: string;
  timestamp: string;
  imageUri?: string;
};

export type ChatMessage = {
  id: string;
  projectId: string;
  sender: string;
  text: string;
  timestamp: string;
  isOwn: boolean;
};

export type Conversation = {
  id: string;
  projectId: string;
  projectTitle: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
};

export type Contractor = {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  location: string;
  verified: boolean;
};

export type PortfolioItem = {
  id: string;
  title: string;
  buildingTypeId: string;
  location: string;
  year: string;
  description: string;
  imageUri?: string;
};

export type ContractorProfile = {
  headline: string;
  bio: string;
  expertise: string[];
  serviceAreas: string[];
  yearsExperience: number;
  portfolioItems: PortfolioItem[];
  certifications: { name: string; issuer?: string; year?: string }[];
};

export type InventoryItem = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  status: 'In Stock' | 'Low' | 'Out';
};

export type VerificationRequest = {
  id: string;
  name: string;
  role: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
};

export type SubscriptionPlan = {
  id: string;
  name: string;
  price: string;
  features: string[];
};

export type ContractorGrowthPlan = {
  id: string;
  name: string;
  price: string;
  tagline: string;
  features: string[];
  icon: 'verified-user' | 'campaign' | 'star';
  highlighted?: boolean;
};
