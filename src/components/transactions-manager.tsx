"use client";

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { BankrollTransaction } from '@/lib/types';
import { formatCurrency } from '@/lib/calculations';
import { ArrowUpCircle, ArrowDownCircle, Trash2, Plus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface TransactionsManagerProps {
  transactions: BankrollTransaction[];
  onAddTransaction: (transaction: Omit<BankrollTransaction, 'id'>) => void;
  onDeleteTransaction?: (id: string) => void;
}

export function TransactionsManager({ 
  transactions, 
  onAddTransaction,
  onDeleteTransaction 
}: TransactionsManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<'deposit' | 'withdrawal'>('deposit');
  const [formData, setFormData] = useState({
    amount: '',
    description: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      return;
    }

    const amount = parseFloat(formData.amount);
    const finalAmount = transactionType === 'withdrawal' ? -amount : amount;

    onAddTransaction({
      date: new Date(),
      type: transactionType,
      amount: finalAmount,
      description: formData.description || (transactionType === 'deposit' ? 'Depósito' : 'Saque')
    });

    setFormData({ amount: '', description: '' });
    setIsOpen(false);
  };

  // Filtrar apenas transações de depósito e saque
  const bankrollTransactions = transactions.filter(
    t => t.type === 'deposit' || t.type === 'withdrawal'
  );

  // Calcular totais
  const totalDeposits = transactions
    .filter(t => t.type === 'deposit')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalWithdrawals = transactions
    .filter(t => t.type === 'withdrawal')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  return (
    <div className="space-y-4">
      <Card className="p-6 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20">
        <div className="mb-6">
          <h3 className="text-xl font-bold">Depósitos e Saques</h3>
          <p className="text-sm text-muted-foreground">
            Registre depósitos e saques
          </p>
        </div>

        {/* Resumo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/20">
            <div className="flex items-center gap-2 mb-2">
              <ArrowDownCircle className="w-5 h-5 text-green-500" />
              <p className="text-sm text-muted-foreground">Total Depositado</p>
            </div>
            <p className="text-2xl font-bold text-green-500">
              {formatCurrency(totalDeposits)}
            </p>
          </div>
          
          <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/20">
            <div className="flex items-center gap-2 mb-2">
              <ArrowUpCircle className="w-5 h-5 text-red-500" />
              <p className="text-sm text-muted-foreground">Total Sacado</p>
            </div>
            <p className="text-2xl font-bold text-red-500">
              {formatCurrency(totalWithdrawals)}
            </p>
          </div>
        </div>

        {/* Botão Nova Transação */}
        <div className="mb-6">
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="w-full gap-2">
                <Plus className="w-4 h-4" />
                Nova Transação
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Registrar Transação</DialogTitle>
                <DialogDescription>
                  Adicione um depósito ou saque da sua banca
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <Tabs value={transactionType} onValueChange={(v) => setTransactionType(v as 'deposit' | 'withdrawal')}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="deposit" className="gap-2">
                      <ArrowDownCircle className="w-4 h-4" />
                      Depósito
                    </TabsTrigger>
                    <TabsTrigger value="withdrawal" className="gap-2">
                      <ArrowUpCircle className="w-4 h-4" />
                      Saque
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                <div>
                  <Label htmlFor="amount">Valor</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Descrição (opcional)</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder={transactionType === 'deposit' ? 'Ex: Depósito inicial' : 'Ex: Saque de lucros'}
                    rows={3}
                  />
                </div>

                <div className="flex gap-3">
                  <Button type="submit" className="flex-1">
                    Registrar {transactionType === 'deposit' ? 'Depósito' : 'Saque'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                    Cancelar
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Histórico de Transações */}
        {bankrollTransactions.length > 0 ? (
          <div className="space-y-2">
            <h4 className="font-semibold mb-3">Histórico de Transações</h4>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {bankrollTransactions
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-3 bg-card/50 rounded-lg hover:bg-card/70 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {transaction.type === 'deposit' ? (
                        <div className="p-2 rounded-lg bg-green-500/10">
                          <ArrowDownCircle className="w-5 h-5 text-green-500" />
                        </div>
                      ) : (
                        <div className="p-2 rounded-lg bg-red-500/10">
                          <ArrowUpCircle className="w-5 h-5 text-red-500" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold">
                          {transaction.type === 'deposit' ? 'Depósito' : 'Saque'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(transaction.date).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        {transaction.description && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {transaction.description}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <p className={`text-lg font-bold ${
                        transaction.type === 'deposit' ? 'text-green-500' : 'text-red-500'
                      }`}>
                        {transaction.type === 'deposit' ? '+' : '-'}
                        {formatCurrency(Math.abs(transaction.amount))}
                      </p>
                      
                      {onDeleteTransaction && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onDeleteTransaction(transaction.id)}
                          className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p>Nenhuma transação registrada ainda.</p>
            <p className="text-sm mt-1">Clique em "Nova Transação" para começar.</p>
          </div>
        )}
      </Card>
    </div>
  );
}
