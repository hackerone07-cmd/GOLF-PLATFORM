export type UserRole = 'subscriber' | 'admin';
export type SubscriptionStatus = 'active' | 'inactive' | 'cancelled' | 'past_due';
export type SubscriptionPlan = 'monthly' | 'yearly';
export type DrawStatus = 'pending' | 'simulated' | 'published';
export type DrawType = 'random' | 'algorithmic';
export type MatchType = '5-match' | '4-match' | '3-match';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type PaymentStatus = 'pending' | 'paid';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  stripe_customer_id: string | null;
  subscription_status: SubscriptionStatus;
  subscription_plan: SubscriptionPlan | null;
  subscription_end_date: string | null;
  selected_charity_id: string | null;
  charity_contribution_percent: number;
  created_at: string;
}

export interface GolfScore {
  id: string;
  user_id: string;
  score: number;
  played_at: string;
  created_at: string;
}

export interface Charity {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  website: string | null;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Draw {
  id: string;
  month: number;
  year: number;
  draw_type: DrawType;
  winning_numbers: number[] | null;
  status: DrawStatus;
  jackpot_amount: number;
  pool_4match: number;
  pool_3match: number;
  rolled_over_jackpot: number;
  created_at: string;
}

export interface DrawEntry {
  id: string;
  draw_id: string;
  user_id: string;
  numbers: number[];
  match_count: number;
  is_winner: boolean;
  prize_amount: number;
  created_at: string;
}

export interface Winner {
  id: string;
  draw_id: string;
  user_id: string;
  match_type: MatchType;
  prize_amount: number;
  proof_url: string | null;
  verification_status: VerificationStatus;
  payment_status: PaymentStatus;
  created_at: string;
  profiles?: Profile;
  draws?: Draw;
}

export interface DashboardStats {
  totalDrawsEntered: number;
  totalWon: number;
  currentStreak: number;
  averageScore: number;
}
