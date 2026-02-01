"use client";

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, TrendingUp, AlertTriangle, ThumbsUp, Target, Award, Lightbulb } from 'lucide-react';
import { Bet, BankrollSettings } from '@/lib/types';

interface UserNotificationsProps {
  bets: Bet[];
  bankroll: BankrollSettings;
  metrics: {
    totalBets: number;
    wonBets: number;
    lostBets: number;
    winRate: number;
    totalProfit: number;
    roi: number;
    averageOdd: number;
    totalStaked: number;
  };
}

interface Notification {
  id: string;
  type: 'tip' | 'alert' | 'praise';
  icon: any;
  title: string;
  message: string;
  color: string;
}

export function UserNotifications({ bets, bankroll, metrics }: UserNotificationsProps) {
  const generateNotifications = (): Notification[] => {
    const notifications: Notification[] = [];
    const currentBalance = bankroll.currentBalance;
    const initialBalance = bankroll.initialBalance;
    const balanceChange = ((currentBalance - initialBalance) / initialBalance) * 100;
    const recentBets = bets.slice(-10);
    const recentWins = recentBets.filter(b => b.result === 'won').length;
    const recentLosses = recentBets.filter(b => b.result === 'lost').length;

    // Elogios
    if (metrics.winRate >= 70) {
      notifications.push({
        id: 'praise-winrate',
        type: 'praise',
        icon: Award,
        title: '🎉 Desempenho Excepcional!',
        message: `Sua taxa de acerto está em ${metrics.winRate.toFixed(1)}%! Continue com essa estratégia vencedora.`,
        color: 'text-green-500'
      });
    }

    if (balanceChange > 20) {
      notifications.push({
        id: 'praise-profit',
        type: 'praise',
        icon: TrendingUp,
        title: '💰 Lucro Impressionante!',
        message: `Sua banca cresceu ${balanceChange.toFixed(1)}%! Você está no caminho certo para o sucesso.`,
        color: 'text-green-500'
      });
    }

    if (metrics.roi > 15) {
      notifications.push({
        id: 'praise-roi',
        type: 'praise',
        icon: ThumbsUp,
        title: '📈 ROI Fantástico!',
        message: `Seu ROI de ${metrics.roi.toFixed(1)}% está acima da média. Excelente gestão de banca!`,
        color: 'text-green-500'
      });
    }

    // Alertas
    if (balanceChange < -20) {
      notifications.push({
        id: 'alert-loss',
        type: 'alert',
        icon: AlertTriangle,
        title: '⚠️ Atenção: Perdas Significativas',
        message: `Sua banca caiu ${Math.abs(balanceChange).toFixed(1)}%. Considere revisar sua estratégia e reduzir o valor das apostas.`,
        color: 'text-red-500'
      });
    }

    if (metrics.winRate < 40 && metrics.totalBets >= 10) {
      notifications.push({
        id: 'alert-winrate',
        type: 'alert',
        icon: AlertTriangle,
        title: '🎯 Taxa de Acerto Baixa',
        message: `Sua taxa de acerto está em ${metrics.winRate.toFixed(1)}%. Analise suas escolhas e considere apostas mais conservadoras.`,
        color: 'text-red-500'
      });
    }

    if (recentLosses >= 3 && recentLosses > recentWins) {
      notifications.push({
        id: 'alert-streak',
        type: 'alert',
        icon: AlertTriangle,
        title: '🔴 Sequência Negativa',
        message: `Você teve ${recentLosses} derrotas nas últimas 10 apostas. Faça uma pausa e reavalie sua estratégia.`,
        color: 'text-red-500'
      });
    }

    const currentRisk = (bankroll.currentBalance * (bankroll.maxBetPercentage / 100));
    if (currentRisk > currentBalance * 0.1) {
      notifications.push({
        id: 'alert-risk',
        type: 'alert',
        icon: AlertTriangle,
        title: '⚡ Risco Elevado',
        message: `Seu percentual de aposta por jogo está alto (${bankroll.maxBetPercentage}%). Considere reduzir para proteger sua banca.`,
        color: 'text-amber-500'
      });
    }

    // Dicas
    if (metrics.totalBets < 5) {
      notifications.push({
        id: 'tip-start',
        type: 'tip',
        icon: Lightbulb,
        title: '💡 Bem-vindo ao StakeFlow!',
        message: 'Comece com apostas pequenas e consistentes. A disciplina é a chave para o sucesso a longo prazo.',
        color: 'text-blue-500'
      });
    }

    if (metrics.averageOdd > 3.0) {
      notifications.push({
        id: 'tip-odds',
        type: 'tip',
        icon: Target,
        title: '🎲 Dica: Odds Altas',
        message: `Sua odd média é ${metrics.averageOdd.toFixed(2)}. Odds altas podem ser arriscadas. Considere equilibrar com apostas mais seguras.`,
        color: 'text-blue-500'
      });
    }

    if (bets.filter(b => b.result === 'pending').length > 5) {
      notifications.push({
        id: 'tip-pending',
        type: 'tip',
        icon: Lightbulb,
        title: '📊 Gestão de Apostas Pendentes',
        message: 'Você tem muitas apostas pendentes. Considere finalizar algumas antes de adicionar novas para melhor controle.',
        color: 'text-blue-500'
      });
    }

    if (metrics.totalBets >= 20 && metrics.winRate >= 50 && metrics.winRate < 70) {
      notifications.push({
        id: 'tip-consistency',
        type: 'tip',
        icon: TrendingUp,
        title: '🎯 Mantenha a Consistência',
        message: `Com ${metrics.winRate.toFixed(1)}% de acerto, você está no caminho certo. Foque em manter a disciplina e não aumentar riscos.`,
        color: 'text-blue-500'
      });
    }

    if (balanceChange > 0 && balanceChange < 10) {
      notifications.push({
        id: 'tip-growth',
        type: 'tip',
        icon: ThumbsUp,
        title: '📈 Crescimento Saudável',
        message: `Sua banca cresceu ${balanceChange.toFixed(1)}%. Continue com apostas responsáveis e gestão disciplinada.`,
        color: 'text-blue-500'
      });
    }

    // Se não houver notificações, adicione uma padrão
    if (notifications.length === 0) {
      notifications.push({
        id: 'default',
        type: 'tip',
        icon: Bell,
        title: '✨ Tudo em Ordem!',
        message: 'Sua gestão está equilibrada. Continue apostando com responsabilidade e disciplina.',
        color: 'text-blue-500'
      });
    }

    return notifications;
  };

  const notifications = generateNotifications();

  const getBackgroundColor = (type: string) => {
    switch (type) {
      case 'praise':
        return 'bg-green-500/10 border-green-500/20';
      case 'alert':
        return 'bg-red-500/10 border-red-500/20';
      case 'tip':
        return 'bg-blue-500/10 border-blue-500/20';
      default:
        return 'bg-card/50';
    }
  };

  const getBadgeVariant = (type: string) => {
    switch (type) {
      case 'praise':
        return 'default';
      case 'alert':
        return 'destructive';
      case 'tip':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <Card className="p-6 bg-card/50 backdrop-blur-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
          <Bell className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold">Notificações Personalizadas</h3>
          <p className="text-sm text-muted-foreground">
            Insights sobre sua gestão de apostas
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {notifications.map((notification) => {
          const Icon = notification.icon;
          return (
            <Card
              key={notification.id}
              className={`p-4 ${getBackgroundColor(notification.type)} border transition-all hover:scale-[1.02]`}
            >
              <div className="flex items-start gap-3">
                <div className={`${notification.color} mt-1`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-semibold text-sm">{notification.title}</h4>
                    <Badge variant={getBadgeVariant(notification.type)} className="text-xs">
                      {notification.type === 'praise' && 'Elogio'}
                      {notification.type === 'alert' && 'Alerta'}
                      {notification.type === 'tip' && 'Dica'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {notification.message}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 pt-4 border-t border-white/10">
        <p className="text-xs text-muted-foreground text-center">
          As notificações são atualizadas automaticamente com base no seu desempenho
        </p>
      </div>
    </Card>
  );
}
