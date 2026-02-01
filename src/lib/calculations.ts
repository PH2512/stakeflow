import { Bet, PerformanceMetrics, ChartDataPoint } from './types';

// Calcular métricas de performance
export function calculateMetrics(bets: Bet[]): PerformanceMetrics {
  const completedBets = bets.filter(b => b.result !== 'pending');
  const wonBets = completedBets.filter(b => b.result === 'win');
  const lostBets = completedBets.filter(b => b.result === 'loss');
  const refundedBets = completedBets.filter(b => b.result === 'refund');
  
  const totalStaked = completedBets.reduce((sum, bet) => sum + bet.stake, 0);
  const totalProfit = completedBets.reduce((sum, bet) => sum + bet.profit, 0);
  
  const roi = totalStaked > 0 ? (totalProfit / totalStaked) * 100 : 0;
  const yield_ = completedBets.length > 0 ? totalProfit / completedBets.length : 0;
  const winRate = completedBets.length > 0 ? (wonBets.length / completedBets.length) * 100 : 0;
  const averageOdd = wonBets.length > 0 ? wonBets.reduce((sum, bet) => sum + bet.odd, 0) / wonBets.length : 0;
  
  // Calcular streaks
  let currentStreak = 0;
  let streakType: 'win' | 'loss' | 'none' = 'none';
  let longestWinStreak = 0;
  let longestLossStreak = 0;
  let tempWinStreak = 0;
  let tempLossStreak = 0;
  
  const sortedBets = [...completedBets].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  sortedBets.forEach((bet, index) => {
    if (bet.result === 'win') {
      tempWinStreak++;
      tempLossStreak = 0;
      if (tempWinStreak > longestWinStreak) longestWinStreak = tempWinStreak;
      if (index === sortedBets.length - 1) {
        currentStreak = tempWinStreak;
        streakType = 'win';
      }
    } else if (bet.result === 'loss') {
      tempLossStreak++;
      tempWinStreak = 0;
      if (tempLossStreak > longestLossStreak) longestLossStreak = tempLossStreak;
      if (index === sortedBets.length - 1) {
        currentStreak = tempLossStreak;
        streakType = 'loss';
      }
    }
  });
  
  return {
    totalBets: completedBets.length,
    wonBets: wonBets.length,
    lostBets: lostBets.length,
    refundedBets: refundedBets.length,
    totalStaked,
    totalProfit,
    roi,
    yield: yield_,
    winRate,
    averageOdd,
    longestWinStreak,
    longestLossStreak,
    currentStreak,
    streakType
  };
}

// Gerar dados para gráficos
export function generateChartData(bets: Bet[], initialBalance: number): ChartDataPoint[] {
  const sortedBets = [...bets]
    .filter(b => b.result !== 'pending')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const dataPoints: ChartDataPoint[] = [];
  let runningBalance = initialBalance;
  let runningProfit = 0;
  
  // Agrupar por data
  const betsByDate = new Map<string, Bet[]>();
  sortedBets.forEach(bet => {
    const dateKey = new Date(bet.date).toISOString().split('T')[0];
    if (!betsByDate.has(dateKey)) {
      betsByDate.set(dateKey, []);
    }
    betsByDate.get(dateKey)!.push(bet);
  });
  
  // Criar pontos do gráfico
  betsByDate.forEach((bets, date) => {
    const dayProfit = bets.reduce((sum, bet) => sum + bet.profit, 0);
    runningBalance += dayProfit;
    runningProfit += dayProfit;
    
    dataPoints.push({
      date,
      balance: runningBalance,
      profit: runningProfit,
      bets: bets.length
    });
  });
  
  return dataPoints;
}

// Formatar moeda
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

// Formatar porcentagem
export function formatPercentage(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

// Calcular stake recomendado
export function calculateRecommendedStake(
  bankroll: number,
  percentage: number
): number {
  return (bankroll * percentage) / 100;
}

// Verificar alertas de risco
export function checkRiskAlerts(
  currentBalance: number,
  initialBalance: number,
  settings: { riskLimit?: number; maxLossPerDay?: number }
): { type: 'warning' | 'danger' | null; message: string } | null {
  const lossPercentage = ((initialBalance - currentBalance) / initialBalance) * 100;
  
  if (settings.riskLimit && lossPercentage >= settings.riskLimit) {
    return {
      type: 'danger',
      message: `Você atingiu ${lossPercentage.toFixed(1)}% de perda. Considere pausar as apostas.`
    };
  }
  
  if (settings.riskLimit && lossPercentage >= settings.riskLimit * 0.7) {
    return {
      type: 'warning',
      message: `Atenção: Você está próximo do limite de risco (${lossPercentage.toFixed(1)}% de perda).`
    };
  }
  
  return null;
}
