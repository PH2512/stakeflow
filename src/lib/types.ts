// Tipos do StakeFlow

export type BetResult = 'win' | 'loss' | 'refund' | 'pending' | 'cashout';

export interface Bet {
  id: string;
  date: Date;
  sport: string;
  championship: string;
  market: string;
  odd: number;
  stake: number;
  result: BetResult;
  profit: number;
  bookmaker: string;
  notes?: string;
  cashoutValue?: number; // Valor retirado no cash out
}

export interface BankrollTransaction {
  id: string;
  date: Date;
  type: 'deposit' | 'withdrawal' | 'bet' | 'win';
  amount: number;
  description: string;
}

export interface BankrollSettings {
  initialBalance: number;
  currentBalance: number;
  targetBalance?: number;
  riskLimit?: number;
  maxLossPerDay?: number;
  isBlocked: boolean;
  blockReason?: string;
}

export interface PerformanceMetrics {
  totalBets: number;
  wonBets: number;
  lostBets: number;
  refundedBets: number;
  totalStaked: number;
  totalProfit: number;
  roi: number;
  yield: number;
  winRate: number;
  averageOdd: number;
  longestWinStreak: number;
  longestLossStreak: number;
  currentStreak: number;
  streakType: 'win' | 'loss' | 'none';
}

export interface ChartDataPoint {
  date: string;
  balance: number;
  profit: number;
  bets: number;
}
