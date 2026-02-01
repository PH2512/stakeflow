"use client";

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bet } from '@/lib/types';
import { formatCurrency } from '@/lib/calculations';
import { Trophy, XCircle, RefreshCw, Clock, Trash2, DollarSign, Edit } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';

interface BetsHistoryProps {
  bets: Bet[];
  onDeleteBet: (id: string) => void;
  onUpdateBet?: (id: string, updates: Partial<Bet>) => void;
}

export function BetsHistory({ bets, onDeleteBet, onUpdateBet }: BetsHistoryProps) {
  const [editingBet, setEditingBet] = useState<Bet | null>(null);
  const [newResult, setNewResult] = useState<Bet['result']>('pending');
  const [cashoutValue, setCashoutValue] = useState('');
  
  const sortedBets = [...bets].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  
  const getResultIcon = (result: Bet['result']) => {
    switch (result) {
      case 'win':
        return <Trophy className="w-4 h-4" />;
      case 'loss':
        return <XCircle className="w-4 h-4" />;
      case 'refund':
        return <RefreshCw className="w-4 h-4" />;
      case 'cashout':
        return <DollarSign className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };
  
  const getResultBadge = (result: Bet['result']) => {
    const variants = {
      win: 'bg-green-500/10 text-green-500 border-green-500/20',
      loss: 'bg-red-500/10 text-red-500 border-red-500/20',
      refund: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      cashout: 'bg-purple-500/10 text-purple-500 border-purple-500/20'
    };
    
    const labels = {
      win: 'Vitória',
      loss: 'Derrota',
      refund: 'Reembolso',
      pending: 'Pendente',
      cashout: 'Cash Out'
    };
    
    return (
      <Badge className={`${variants[result]} border`}>
        <span className="mr-1">{getResultIcon(result)}</span>
        {labels[result]}
      </Badge>
    );
  };
  
  const handleEditClick = (bet: Bet) => {
    setEditingBet(bet);
    setNewResult(bet.result);
    setCashoutValue(bet.cashoutValue?.toString() || '');
  };
  
  const handleSaveEdit = () => {
    if (!editingBet || !onUpdateBet) return;
    
    let profit = 0;
    let updatedCashoutValue: number | undefined = undefined;
    
    if (newResult === 'win') {
      profit = editingBet.stake * editingBet.odd - editingBet.stake;
    } else if (newResult === 'loss') {
      profit = -editingBet.stake;
    } else if (newResult === 'refund') {
      profit = 0;
    } else if (newResult === 'cashout') {
      const cashout = parseFloat(cashoutValue) || 0;
      updatedCashoutValue = cashout;
      profit = cashout - editingBet.stake;
    }
    
    onUpdateBet(editingBet.id, {
      result: newResult,
      profit,
      cashoutValue: updatedCashoutValue
    });
    
    setEditingBet(null);
    setNewResult('pending');
    setCashoutValue('');
  };
  
  if (bets.length === 0) {
    return (
      <Card className="p-8 text-center bg-card/50 backdrop-blur-sm">
        <Clock className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-semibold mb-2">Nenhuma aposta registrada</h3>
        <p className="text-muted-foreground">
          Comece registrando sua primeira aposta para acompanhar seu desempenho.
        </p>
      </Card>
    );
  }
  
  return (
    <>
      <div className="space-y-4">
        <h3 className="text-xl font-bold">Histórico de Apostas</h3>
        
        <div className="grid gap-4">
          {sortedBets.map((bet) => (
            <Card 
              key={bet.id}
              className="p-4 bg-card/50 backdrop-blur-sm hover:bg-card/70 transition-all duration-300"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getResultBadge(bet.result)}
                    <span className="text-sm text-muted-foreground">
                      {format(new Date(bet.date), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                    </span>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-lg">{bet.sport}</h4>
                    <p className="text-sm text-muted-foreground">
                      {bet.championship} • {bet.market}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm flex-wrap">
                    <div>
                      <span className="text-muted-foreground">Odd:</span>
                      <span className="ml-1 font-semibold">{bet.odd.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Stake:</span>
                      <span className="ml-1 font-semibold">{formatCurrency(bet.stake)}</span>
                    </div>
                    {bet.result === 'cashout' && bet.cashoutValue && (
                      <div>
                        <span className="text-muted-foreground">Cash Out:</span>
                        <span className="ml-1 font-semibold text-purple-500">{formatCurrency(bet.cashoutValue)}</span>
                      </div>
                    )}
                    <div>
                      <span className="text-muted-foreground">Casa:</span>
                      <span className="ml-1 font-semibold">{bet.bookmaker}</span>
                    </div>
                  </div>
                  
                  {bet.notes && (
                    <p className="text-sm text-muted-foreground italic">
                      "{bet.notes}"
                    </p>
                  )}
                </div>
                
                <div className="flex sm:flex-col items-center sm:items-end gap-3">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground mb-1">Resultado</p>
                    <p className={`text-2xl font-bold ${
                      bet.profit > 0 ? 'text-green-500' : 
                      bet.profit < 0 ? 'text-red-500' : 
                      'text-muted-foreground'
                    }`}>
                      {bet.profit >= 0 ? '+' : ''}{formatCurrency(bet.profit)}
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEditClick(bet)}
                      className="text-blue-500 hover:text-blue-600 hover:bg-blue-500/10"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDeleteBet(bet.id)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
      
      {/* Edit Dialog */}
      <Dialog open={!!editingBet} onOpenChange={(open) => !open && setEditingBet(null)}>
        <DialogContent className="bg-card/95 backdrop-blur-xl border-white/10">
          <DialogHeader>
            <DialogTitle>Editar Resultado da Aposta</DialogTitle>
            <DialogDescription>
              Altere o resultado da aposta conforme necessário.
            </DialogDescription>
          </DialogHeader>
          
          {editingBet && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">{editingBet.sport}</h4>
                <p className="text-sm text-muted-foreground">
                  {editingBet.championship} • {editingBet.market}
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="result">Resultado</Label>
                <Select value={newResult} onValueChange={(value) => setNewResult(value as Bet['result'])}>
                  <SelectTrigger id="result">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pendente</SelectItem>
                    <SelectItem value="win">Vitória</SelectItem>
                    <SelectItem value="loss">Derrota</SelectItem>
                    <SelectItem value="refund">Reembolso</SelectItem>
                    <SelectItem value="cashout">Cash Out</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {newResult === 'cashout' && (
                <div className="space-y-2">
                  <Label htmlFor="cashout">Valor do Cash Out (R$)</Label>
                  <Input
                    id="cashout"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={cashoutValue}
                    onChange={(e) => setCashoutValue(e.target.value)}
                  />
                </div>
              )}
              
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setEditingBet(null)}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleSaveEdit}
                  className="bg-gradient-to-r from-purple-500 to-pink-500"
                >
                  Salvar Alterações
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
