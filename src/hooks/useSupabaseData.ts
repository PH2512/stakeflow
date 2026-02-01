"use client";

import { useState, useEffect } from 'react';
import { supabase, getCurrentUser } from '@/lib/supabase';
import { Bet, BankrollSettings, BankrollTransaction } from '@/lib/types';

export function useSupabaseData() {
  const [bets, setBets] = useState<Bet[]>([]);
  const [bankroll, setBankroll] = useState<BankrollSettings>({
    initialBalance: 0,
    currentBalance: 0,
    maxBetPercentage: 5,
    stopLossPercentage: 20,
    isBlocked: false,
    blockReason: ''
  });
  const [transactions, setTransactions] = useState<BankrollTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // Carregar dados iniciais
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const user = await getCurrentUser();
      if (!user) return;
      
      setUserId(user.id);

      // Carregar configurações de banca
      const { data: bankrollData } = await supabase
        .from('bankroll_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (bankrollData) {
        setBankroll({
          initialBalance: parseFloat(bankrollData.initial_balance),
          currentBalance: parseFloat(bankrollData.current_balance),
          maxBetPercentage: parseFloat(bankrollData.max_bet_percentage),
          stopLossPercentage: parseFloat(bankrollData.stop_loss_percentage),
          isBlocked: bankrollData.is_blocked,
          blockReason: bankrollData.block_reason || ''
        });
      } else {
        // Criar configuração inicial
        await supabase.from('bankroll_settings').insert({
          user_id: user.id,
          initial_balance: 0,
          current_balance: 0,
          max_bet_percentage: 5,
          stop_loss_percentage: 20,
          is_blocked: false
        });
      }

      // Carregar apostas
      const { data: betsData } = await supabase
        .from('bets')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (betsData) {
        setBets(betsData.map(bet => ({
          id: bet.id,
          date: new Date(bet.date),
          event: bet.event,
          odd: parseFloat(bet.odd),
          stake: parseFloat(bet.stake),
          result: bet.result as 'win' | 'loss' | 'pending' | 'refunded',
          profit: parseFloat(bet.profit),
          notes: bet.notes || ''
        })));
      }

      // Carregar transações
      const { data: transactionsData } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (transactionsData) {
        setTransactions(transactionsData.map(t => ({
          id: t.id,
          date: new Date(t.date),
          type: t.type as 'deposit' | 'withdrawal' | 'bet_win' | 'bet_loss' | 'bet_refund',
          amount: parseFloat(t.amount),
          description: t.description || ''
        })));
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  // Adicionar aposta
  const addBet = async (bet: Omit<Bet, 'id'>) => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('bets')
        .insert({
          user_id: userId,
          date: bet.date.toISOString(),
          event: bet.event,
          odd: bet.odd,
          stake: bet.stake,
          result: bet.result,
          profit: bet.profit,
          notes: bet.notes
        })
        .select()
        .single();

      if (error) throw error;

      const newBet: Bet = {
        id: data.id,
        date: new Date(data.date),
        event: data.event,
        odd: parseFloat(data.odd),
        stake: parseFloat(data.stake),
        result: data.result,
        profit: parseFloat(data.profit),
        notes: data.notes || ''
      };

      setBets([newBet, ...bets]);

      // Atualizar saldo
      const newBalance = bankroll.currentBalance - bet.stake;
      await updateBankrollBalance(newBalance);
    } catch (error) {
      console.error('Erro ao adicionar aposta:', error);
    }
  };

  // Atualizar aposta
  const updateBet = async (id: string, updates: Partial<Bet>) => {
    if (!userId) return;

    try {
      const oldBet = bets.find(b => b.id === id);
      if (!oldBet) return;

      const { error } = await supabase
        .from('bets')
        .update({
          result: updates.result,
          profit: updates.profit,
          notes: updates.notes,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .eq('user_id', userId);

      if (error) throw error;

      setBets(bets.map(bet => 
        bet.id === id ? { ...bet, ...updates } : bet
      ));

      // Atualizar saldo se resultado mudou
      if (updates.result && updates.result !== oldBet.result) {
        let balanceChange = 0;
        
        if (updates.result === 'win') {
          balanceChange = (updates.profit || 0);
        } else if (updates.result === 'refunded') {
          balanceChange = oldBet.stake;
        }

        const newBalance = bankroll.currentBalance + balanceChange;
        await updateBankrollBalance(newBalance);
      }
    } catch (error) {
      console.error('Erro ao atualizar aposta:', error);
    }
  };

  // Adicionar transação
  const addTransaction = async (transaction: Omit<BankrollTransaction, 'id'>) => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert({
          user_id: userId,
          date: transaction.date.toISOString(),
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description
        })
        .select()
        .single();

      if (error) throw error;

      const newTransaction: BankrollTransaction = {
        id: data.id,
        date: new Date(data.date),
        type: data.type,
        amount: parseFloat(data.amount),
        description: data.description || ''
      };

      setTransactions([newTransaction, ...transactions]);

      // Atualizar saldo
      const newBalance = bankroll.currentBalance + transaction.amount;
      await updateBankrollBalance(newBalance);
      
      // Atualizar saldo inicial se for depósito
      if (transaction.type === 'deposit') {
        await updateBankrollInitialBalance(bankroll.initialBalance + transaction.amount);
      }
    } catch (error) {
      console.error('Erro ao adicionar transação:', error);
    }
  };

  // Salvar configurações de banca
  const saveBankroll = async (settings: BankrollSettings) => {
    if (!userId) return;

    try {
      const { error } = await supabase
        .from('bankroll_settings')
        .update({
          initial_balance: settings.initialBalance,
          current_balance: settings.currentBalance,
          max_bet_percentage: settings.maxBetPercentage,
          stop_loss_percentage: settings.stopLossPercentage,
          is_blocked: settings.isBlocked,
          block_reason: settings.blockReason,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      if (error) throw error;

      setBankroll(settings);
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
    }
  };

  // Helper para atualizar apenas o saldo
  const updateBankrollBalance = async (newBalance: number) => {
    if (!userId) return;

    try {
      await supabase
        .from('bankroll_settings')
        .update({
          current_balance: newBalance,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      setBankroll({ ...bankroll, currentBalance: newBalance });
    } catch (error) {
      console.error('Erro ao atualizar saldo:', error);
    }
  };

  // Helper para atualizar saldo inicial
  const updateBankrollInitialBalance = async (newInitialBalance: number) => {
    if (!userId) return;

    try {
      await supabase
        .from('bankroll_settings')
        .update({
          initial_balance: newInitialBalance,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      setBankroll({ ...bankroll, initialBalance: newInitialBalance });
    } catch (error) {
      console.error('Erro ao atualizar saldo inicial:', error);
    }
  };

  // Funções vazias para deleteBet e deleteTransaction (não implementadas por segurança)
  const deleteBet = async (id: string) => {
    console.log('Função de deletar não implementada por segurança');
  };

  const deleteTransaction = async (id: string) => {
    console.log('Função de deletar não implementada por segurança');
  };

  return {
    bets,
    bankroll,
    transactions,
    loading,
    addBet,
    updateBet,
    deleteBet,
    addTransaction,
    deleteTransaction,
    saveBankroll
  };
}
