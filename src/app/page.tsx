"use client";

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { calculateMetrics, generateChartData, checkRiskAlerts } from '@/lib/calculations';
import { DashboardOverview } from '@/components/dashboard-overview';
import { PerformanceCharts } from '@/components/performance-charts';
import { AddBetForm } from '@/components/add-bet-form';
import { BetsHistory } from '@/components/bets-history';
import { BankrollManagement } from '@/components/bankroll-management';
import { TransactionsManager } from '@/components/transactions-manager';
import { UserNotifications } from '@/components/user-notifications';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { TrendingUp, History, Settings, BarChart3, AlertCircle, Wallet } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function Home() {
  const { bets, bankroll, transactions, addBet, deleteBet, updateBet, saveBankroll, addTransaction, deleteTransaction } = useLocalStorage();
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const metrics = calculateMetrics(bets);
  const chartData = generateChartData(bets, bankroll.initialBalance);
  const riskAlert = checkRiskAlerts(bankroll.currentBalance, bankroll.initialBalance, bankroll);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  StakeFlow
                </h1>
                <p className="text-xs text-muted-foreground">
                  Gestão Premium de Apostas
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        {/* Risk Alert */}
        {riskAlert && (
          <Alert className={`mb-6 ${
            riskAlert.type === 'danger' 
              ? 'bg-red-500/10 border-red-500/20 text-red-500' 
              : 'bg-amber-500/10 border-amber-500/20 text-amber-500'
          }`}>
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>{riskAlert.message}</AlertDescription>
          </Alert>
        )}
        
        {/* Bankroll Blocked Alert */}
        {bankroll.isBlocked && (
          <Alert className="mb-6 bg-red-500/10 border-red-500/20 text-red-500">
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>
              Apostas bloqueadas. {bankroll.blockReason || 'Desbloqueie nas configurações para continuar.'}
            </AlertDescription>
          </Alert>
        )}
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid bg-black/20 backdrop-blur-sm">
            <TabsTrigger value="dashboard" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="bets" className="gap-2">
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">Apostas</span>
            </TabsTrigger>
            <TabsTrigger value="charts" className="gap-2">
              <TrendingUp className="w-4 h-4" />
              <span className="hidden sm:inline">Gráficos</span>
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-2">
              <Wallet className="w-4 h-4" />
              <span className="hidden sm:inline">Banca</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Gestão</span>
            </TabsTrigger>
          </TabsList>
          
          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <DashboardOverview 
              metrics={metrics}
              currentBalance={bankroll.currentBalance}
              initialBalance={bankroll.initialBalance}
            />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <UserNotifications 
                  bets={bets}
                  bankroll={bankroll}
                  metrics={metrics}
                />
              </div>
              
              <div className="space-y-6">
                <Card className="p-6 bg-card/50 backdrop-blur-sm">
                  <h3 className="text-lg font-bold mb-4">Resumo Rápido</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Apostado</span>
                      <span className="font-semibold">R$ {metrics.totalStaked.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Odd Média</span>
                      <span className="font-semibold">{metrics.averageOdd.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Apostas Pendentes</span>
                      <span className="font-semibold">
                        {bets.filter(b => b.result === 'pending').length}
                      </span>
                    </div>
                  </div>
                </Card>
                
                {!bankroll.isBlocked && (
                  <AddBetForm 
                    onAddBet={addBet}
                    currentBalance={bankroll.currentBalance}
                  />
                )}
              </div>
            </div>
          </TabsContent>
          
          {/* Bets Tab */}
          <TabsContent value="bets" className="space-y-6">
            {!bankroll.isBlocked && (
              <AddBetForm 
                onAddBet={addBet}
                currentBalance={bankroll.currentBalance}
              />
            )}
            <BetsHistory bets={bets} onDeleteBet={deleteBet} onUpdateBet={updateBet} />
          </TabsContent>
          
          {/* Charts Tab */}
          <TabsContent value="charts" className="space-y-6">
            <PerformanceCharts data={chartData} bets={bets} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-4 bg-card/50 backdrop-blur-sm">
                <p className="text-sm text-muted-foreground mb-1">Melhor Sequência</p>
                <p className="text-2xl font-bold text-green-500">
                  {metrics.longestWinStreak} vitórias
                </p>
              </Card>
              <Card className="p-4 bg-card/50 backdrop-blur-sm">
                <p className="text-sm text-muted-foreground mb-1">Pior Sequência</p>
                <p className="text-2xl font-bold text-red-500">
                  {metrics.longestLossStreak} derrotas
                </p>
              </Card>
              <Card className="p-4 bg-card/50 backdrop-blur-sm">
                <p className="text-sm text-muted-foreground mb-1">Yield Médio</p>
                <p className="text-2xl font-bold">
                  R$ {metrics.yield.toFixed(2)}
                </p>
              </Card>
              <Card className="p-4 bg-card/50 backdrop-blur-sm">
                <p className="text-sm text-muted-foreground mb-1">Reembolsos</p>
                <p className="text-2xl font-bold">
                  {metrics.refundedBets}
                </p>
              </Card>
            </div>
          </TabsContent>
          
          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <TransactionsManager 
              transactions={transactions}
              onAddTransaction={addTransaction}
              onDeleteTransaction={deleteTransaction}
            />
          </TabsContent>
          
          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <BankrollManagement 
              settings={bankroll}
              onUpdateSettings={saveBankroll}
            />
          </TabsContent>
        </Tabs>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/20 backdrop-blur-xl mt-12">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            StakeFlow - Gestão Inteligente de Apostas Esportivas
          </p>
        </div>
      </footer>
    </div>
  );
}
