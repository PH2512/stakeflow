"use client";

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Bet, BetResult } from '@/lib/types';
import { Plus, X } from 'lucide-react';
import { formatCurrency } from '@/lib/calculations';

interface AddBetFormProps {
  onAddBet: (bet: Omit<Bet, 'id'>) => void;
  currentBalance: number;
}

const SPORTS = [
  'Futebol', 'Basquete', 'Tênis', 'Vôlei', 'MMA', 'Boxe', 
  'Futebol Americano', 'Hóquei', 'E-Sports', 'Outro'
];

const BOOKMAKERS = [
  'Bet365', 'Betano', 'Sportingbet', 'Betfair', 'Rivalo',
  'Betway', 'KTO', 'Pixbet', 'Stake', 'Outro'
];

export function AddBetForm({ onAddBet, currentBalance }: AddBetFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    sport: '',
    championship: '',
    market: '',
    odd: '',
    stake: '',
    result: 'pending' as BetResult,
    bookmaker: '',
    notes: '',
    cashoutValue: ''
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const odd = parseFloat(formData.odd);
    const stake = parseFloat(formData.stake);
    const cashoutValue = formData.cashoutValue ? parseFloat(formData.cashoutValue) : undefined;
    
    let profit = 0;
    if (formData.result === 'win') {
      profit = stake * (odd - 1);
    } else if (formData.result === 'loss') {
      profit = -stake;
    } else if (formData.result === 'cashout' && cashoutValue !== undefined) {
      profit = cashoutValue - stake;
    }
    
    const bet: Omit<Bet, 'id'> = {
      date: new Date(formData.date),
      sport: formData.sport,
      championship: formData.championship,
      market: formData.market,
      odd,
      stake,
      result: formData.result,
      profit,
      bookmaker: formData.bookmaker,
      notes: formData.notes || undefined,
      cashoutValue
    };
    
    onAddBet(bet);
    setIsOpen(false);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      sport: '',
      championship: '',
      market: '',
      odd: '',
      stake: '',
      result: 'pending',
      bookmaker: '',
      notes: '',
      cashoutValue: ''
    });
  };
  
  const calculatePotentialProfit = () => {
    const odd = parseFloat(formData.odd);
    const stake = parseFloat(formData.stake);
    if (odd && stake) {
      return stake * (odd - 1);
    }
    return 0;
  };

  const calculateCashoutProfit = () => {
    const stake = parseFloat(formData.stake);
    const cashoutValue = parseFloat(formData.cashoutValue);
    if (stake && cashoutValue) {
      return cashoutValue - stake;
    }
    return 0;
  };
  
  if (!isOpen) {
    return (
      <Button 
        onClick={() => setIsOpen(true)}
        size="lg"
        className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
      >
        <Plus className="w-5 h-5 mr-2" />
        Registrar Aposta
      </Button>
    );
  }
  
  return (
    <Card className="p-6 bg-card/50 backdrop-blur-sm border-purple-500/20">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold">Nova Aposta</h3>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setIsOpen(false)}
        >
          <X className="w-5 h-5" />
        </Button>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="date">Data</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>
          
          <div>
            <Label htmlFor="sport">Esporte</Label>
            <Select 
              value={formData.sport}
              onValueChange={(value) => setFormData({ ...formData, sport: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o esporte" />
              </SelectTrigger>
              <SelectContent>
                {SPORTS.map(sport => (
                  <SelectItem key={sport} value={sport}>{sport}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="championship">Campeonato</Label>
            <Input
              id="championship"
              value={formData.championship}
              onChange={(e) => setFormData({ ...formData, championship: e.target.value })}
              placeholder="Ex: Brasileirão Série A"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="market">Mercado</Label>
            <Input
              id="market"
              value={formData.market}
              onChange={(e) => setFormData({ ...formData, market: e.target.value })}
              placeholder="Ex: Resultado Final"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="odd">Odd</Label>
            <Input
              id="odd"
              type="number"
              step="0.01"
              min="1.01"
              value={formData.odd}
              onChange={(e) => setFormData({ ...formData, odd: e.target.value })}
              placeholder="Ex: 2.50"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="stake">Valor Apostado</Label>
            <Input
              id="stake"
              type="number"
              step="0.01"
              min="0.01"
              value={formData.stake}
              onChange={(e) => setFormData({ ...formData, stake: e.target.value })}
              placeholder="Ex: 100.00"
              required
            />
            <p className="text-xs text-muted-foreground mt-1">
              Banca disponível: {formatCurrency(currentBalance)}
            </p>
          </div>
          
          <div>
            <Label htmlFor="bookmaker">Casa de Aposta</Label>
            <Select 
              value={formData.bookmaker}
              onValueChange={(value) => setFormData({ ...formData, bookmaker: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a casa" />
              </SelectTrigger>
              <SelectContent>
                {BOOKMAKERS.map(bookmaker => (
                  <SelectItem key={bookmaker} value={bookmaker}>{bookmaker}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="result">Resultado</Label>
            <Select 
              value={formData.result}
              onValueChange={(value) => setFormData({ ...formData, result: value as BetResult })}
            >
              <SelectTrigger>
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

          {formData.result === 'cashout' && (
            <div className="sm:col-span-2">
              <Label htmlFor="cashoutValue">Valor do Cash Out</Label>
              <Input
                id="cashoutValue"
                type="number"
                step="0.01"
                min="0.01"
                value={formData.cashoutValue}
                onChange={(e) => setFormData({ ...formData, cashoutValue: e.target.value })}
                placeholder="Ex: 150.00"
                required={formData.result === 'cashout'}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Digite o valor que você retirou da aposta
              </p>
            </div>
          )}
        </div>
        
        <div>
          <Label htmlFor="notes">Observações (opcional)</Label>
          <Textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Adicione notas sobre esta aposta..."
            rows={3}
          />
        </div>
        
        {formData.result === 'cashout' && formData.cashoutValue && formData.stake ? (
          <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Resultado do Cash Out</p>
            <p className={`text-2xl font-bold ${
              calculateCashoutProfit() >= 0 ? 'text-green-500' : 'text-red-500'
            }`}>
              {calculateCashoutProfit() >= 0 ? '+' : ''}{formatCurrency(calculateCashoutProfit())}
            </p>
          </div>
        ) : formData.odd && formData.stake ? (
          <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Lucro Potencial</p>
            <p className="text-2xl font-bold text-green-500">
              {formatCurrency(calculatePotentialProfit())}
            </p>
          </div>
        ) : null}
        
        <div className="flex gap-3">
          <Button 
            type="submit"
            className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            Adicionar Aposta
          </Button>
          <Button 
            type="button"
            variant="outline"
            onClick={() => setIsOpen(false)}
          >
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  );
}
