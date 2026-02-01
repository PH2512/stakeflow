"use client";

import { Card } from '@/components/ui/card';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { ChartDataPoint, Bet } from '@/lib/types';
import { formatCurrency } from '@/lib/calculations';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, TrendingUp } from 'lucide-react';

interface PerformanceChartsProps {
  data: ChartDataPoint[];
  bets?: Bet[];
}

type PeriodType = 'daily' | 'weekly' | 'monthly' | 'yearly';

export function PerformanceCharts({ data, bets = [] }: PerformanceChartsProps) {
  if (data.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">
          Nenhum dado disponível. Registre suas primeiras apostas para ver os gráficos.
        </p>
      </Card>
    );
  }

  // Calcular distribuição de resultados incluindo cash outs
  const completedBets = bets.filter(b => b.result !== 'pending');
  const wonBets = completedBets.filter(b => b.result === 'win').length;
  const lostBets = completedBets.filter(b => b.result === 'loss').length;
  const cashoutPositive = completedBets.filter(b => b.result === 'cashout' && b.profit > 0).length;
  const cashoutNegative = completedBets.filter(b => b.result === 'cashout' && b.profit <= 0).length;
  const refundedBets = completedBets.filter(b => b.result === 'refund').length;

  const resultsData = [
    { name: 'Vitórias', value: wonBets, color: '#10b981' },
    { name: 'Derrotas', value: lostBets, color: '#ef4444' },
    { name: 'Cash Out +', value: cashoutPositive, color: '#8b5cf6' },
    { name: 'Cash Out -', value: cashoutNegative, color: '#f97316' },
    { name: 'Reembolsos', value: refundedBets, color: '#6b7280' }
  ].filter(item => item.value > 0);

  // Calcular lucro/prejuízo por tipo de resultado
  const profitByResult = [
    {
      name: 'Vitórias',
      value: completedBets.filter(b => b.result === 'win').reduce((sum, b) => sum + b.profit, 0),
      color: '#10b981'
    },
    {
      name: 'Derrotas',
      value: completedBets.filter(b => b.result === 'loss').reduce((sum, b) => sum + b.profit, 0),
      color: '#ef4444'
    },
    {
      name: 'Cash Out +',
      value: completedBets.filter(b => b.result === 'cashout' && b.profit > 0).reduce((sum, b) => sum + b.profit, 0),
      color: '#8b5cf6'
    },
    {
      name: 'Cash Out -',
      value: completedBets.filter(b => b.result === 'cashout' && b.profit <= 0).reduce((sum, b) => sum + b.profit, 0),
      color: '#f97316'
    }
  ].filter(item => item.value !== 0);

  // Função para agrupar dados por período
  const groupDataByPeriod = (period: PeriodType) => {
    if (bets.length === 0) return [];

    const grouped = new Map<string, {
      balance: number;
      profit: number;
      bets: number;
      date: string;
    }>();

    bets.forEach(bet => {
      const date = new Date(bet.date);
      let key = '';

      switch (period) {
        case 'daily':
          key = date.toLocaleDateString('pt-BR');
          break;
        case 'weekly':
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = `Sem ${weekStart.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`;
          break;
        case 'monthly':
          key = date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
          break;
        case 'yearly':
          key = date.getFullYear().toString();
          break;
      }

      if (!grouped.has(key)) {
        grouped.set(key, { balance: 0, profit: 0, bets: 0, date: key });
      }

      const current = grouped.get(key)!;
      current.bets += 1;
      if (bet.result !== 'pending') {
        current.profit += bet.profit;
      }
    });

    // Calcular balance acumulado
    let accumulatedBalance = data[0]?.balance || 0;
    const result = Array.from(grouped.values()).map(item => {
      accumulatedBalance += item.profit;
      return {
        ...item,
        balance: accumulatedBalance
      };
    });

    return result;
  };

  const renderPeriodCharts = (period: PeriodType) => {
    const periodData = groupDataByPeriod(period);

    if (periodData.length === 0) {
      return (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">
            Nenhum dado disponível para este período.
          </p>
        </Card>
      );
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Evolução da Banca por Período */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm">
          <h3 className="text-lg font-bold mb-4">Evolução da Banca</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={periodData}>
              <defs>
                <linearGradient id={`colorBalance-${period}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="date" 
                stroke="#888"
                tick={{ fill: '#888', fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                stroke="#888"
                tick={{ fill: '#888' }}
                tickFormatter={(value) => `R$ ${value}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px'
                }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Area 
                type="monotone" 
                dataKey="balance" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                fill={`url(#colorBalance-${period})`} 
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Lucro por Período */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm">
          <h3 className="text-lg font-bold mb-4">Lucro por Período</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={periodData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="date" 
                stroke="#888"
                tick={{ fill: '#888', fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                stroke="#888"
                tick={{ fill: '#888' }}
                tickFormatter={(value) => `R$ ${value}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px'
                }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Bar 
                dataKey="profit" 
                radius={[8, 8, 0, 0]}
              >
                {periodData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.profit >= 0 ? '#10b981' : '#ef4444'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Volume de Apostas por Período */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm lg:col-span-2">
          <h3 className="text-lg font-bold mb-4">Volume de Apostas</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={periodData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="date" 
                stroke="#888"
                tick={{ fill: '#888', fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                stroke="#888"
                tick={{ fill: '#888' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px'
                }}
              />
              <Bar 
                dataKey="bets" 
                fill="#ec4899" 
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    );
  };
  
  return (
    <div className="space-y-6">
      {/* Gráficos Gerais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Evolução da Banca */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm">
          <h3 className="text-lg font-bold mb-4">Evolução da Banca</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="date" 
                stroke="#888"
                tick={{ fill: '#888' }}
              />
              <YAxis 
                stroke="#888"
                tick={{ fill: '#888' }}
                tickFormatter={(value) => `R$ ${value}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px'
                }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Area 
                type="monotone" 
                dataKey="balance" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                fill="url(#colorBalance)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        
        {/* Lucro Acumulado */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm">
          <h3 className="text-lg font-bold mb-4">Lucro Acumulado</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="date" 
                stroke="#888"
                tick={{ fill: '#888' }}
              />
              <YAxis 
                stroke="#888"
                tick={{ fill: '#888' }}
                tickFormatter={(value) => `R$ ${value}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px'
                }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Line 
                type="monotone" 
                dataKey="profit" 
                stroke="#10b981" 
                strokeWidth={2}
                dot={{ fill: '#10b981', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Distribuição de Resultados */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm">
          <h3 className="text-lg font-bold mb-4">Distribuição de Resultados</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={resultsData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {resultsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {resultsData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-muted-foreground">{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Lucro/Prejuízo por Tipo de Resultado */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm">
          <h3 className="text-lg font-bold mb-4">Lucro/Prejuízo por Resultado</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={profitByResult}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="name" 
                stroke="#888"
                tick={{ fill: '#888' }}
              />
              <YAxis 
                stroke="#888"
                tick={{ fill: '#888' }}
                tickFormatter={(value) => `R$ ${value}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px'
                }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Bar 
                dataKey="value" 
                radius={[8, 8, 0, 0]}
              >
                {profitByResult.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        
        {/* Volume de Apostas */}
        <Card className="p-6 bg-card/50 backdrop-blur-sm lg:col-span-2">
          <h3 className="text-lg font-bold mb-4">Volume de Apostas por Dia</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="date" 
                stroke="#888"
                tick={{ fill: '#888' }}
              />
              <YAxis 
                stroke="#888"
                tick={{ fill: '#888' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: '1px solid #333',
                  borderRadius: '8px'
                }}
              />
              <Bar 
                dataKey="bets" 
                fill="#ec4899" 
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Gráficos Periódicos */}
      <Card className="p-6 bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-bold">Análise Periódica</h3>
        </div>
        
        <Tabs defaultValue="weekly" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-black/20">
            <TabsTrigger value="daily">Diário</TabsTrigger>
            <TabsTrigger value="weekly">Semanal</TabsTrigger>
            <TabsTrigger value="monthly">Mensal</TabsTrigger>
            <TabsTrigger value="yearly">Anual</TabsTrigger>
          </TabsList>
          
          <TabsContent value="daily" className="mt-6">
            {renderPeriodCharts('daily')}
          </TabsContent>
          
          <TabsContent value="weekly" className="mt-6">
            {renderPeriodCharts('weekly')}
          </TabsContent>
          
          <TabsContent value="monthly" className="mt-6">
            {renderPeriodCharts('monthly')}
          </TabsContent>
          
          <TabsContent value="yearly" className="mt-6">
            {renderPeriodCharts('yearly')}
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
