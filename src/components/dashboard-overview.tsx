"use client";

import { Card } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, Target, Award, AlertTriangle } from 'lucide-react';
import { PerformanceMetrics } from '@/lib/types';
import { formatCurrency, formatPercentage } from '@/lib/calculations';

interface DashboardOverviewProps {
  metrics: PerformanceMetrics;
  currentBalance: number;
  initialBalance: number;
}

export function DashboardOverview({ metrics, currentBalance, initialBalance }: DashboardOverviewProps) {
  const balanceChange = currentBalance - initialBalance;
  const balanceChangePercent = (balanceChange / initialBalance) * 100;
  
  const stats = [
    {
      label: 'Banca Atual',
      value: formatCurrency(currentBalance),
      change: formatPercentage(balanceChangePercent),
      icon: DollarSign,
      positive: balanceChange >= 0,
      highlight: true
    },
    {
      label: 'ROI',
      value: formatPercentage(metrics.roi),
      subtitle: `${metrics.totalBets} apostas`,
      icon: Target,
      positive: metrics.roi >= 0
    },
    {
      label: 'Taxa de Acerto',
      value: `${metrics.winRate.toFixed(1)}%`,
      subtitle: `${metrics.wonBets}/${metrics.totalBets} vitórias`,
      icon: Award,
      positive: metrics.winRate >= 50
    },
    {
      label: 'Lucro Total',
      value: formatCurrency(metrics.totalProfit),
      subtitle: `Yield: ${formatPercentage(metrics.yield)}`,
      icon: metrics.totalProfit >= 0 ? TrendingUp : TrendingDown,
      positive: metrics.totalProfit >= 0
    }
  ];
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <Card 
          key={index}
          className={`p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 ${
            stat.highlight 
              ? 'bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20' 
              : 'bg-card/50 backdrop-blur-sm'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm text-muted-foreground font-medium mb-2">
                {stat.label}
              </p>
              <h3 className="text-2xl font-bold mb-1">
                {stat.value}
              </h3>
              {stat.change && (
                <p className={`text-sm font-semibold ${
                  stat.positive ? 'text-green-500' : 'text-red-500'
                }`}>
                  {stat.change}
                </p>
              )}
              {stat.subtitle && (
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.subtitle}
                </p>
              )}
            </div>
            <div className={`p-3 rounded-xl ${
              stat.positive 
                ? 'bg-green-500/10 text-green-500' 
                : 'bg-red-500/10 text-red-500'
            }`}>
              <stat.icon className="w-6 h-6" />
            </div>
          </div>
        </Card>
      ))}
      
      {/* Streak Card */}
      {metrics.currentStreak > 0 && (
        <Card className="p-6 col-span-full bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/20">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-amber-500/10">
              <AlertTriangle className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">
                Sequência Atual
              </p>
              <h3 className="text-xl font-bold">
                {metrics.currentStreak} {metrics.streakType === 'win' ? 'vitórias' : 'derrotas'} consecutivas
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Maior sequência: {metrics.longestWinStreak} vitórias / {metrics.longestLossStreak} derrotas
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
