"use client";

import { useState, useEffect } from 'react';
import { Bet, BankrollSettings, BankrollTransaction } from '@/lib/types';

const STORAGE_KEYS = {
  BETS: 'stakeflow_bets',
  BANKROLL: 'stakeflow_bankroll',
  TRANSACTIONS: 'stakeflow_transactions'
};

export function useLocalStorage() {
  // Bets
  const [bets, setBets] = useState<Bet[]>([]);
  
  // Bankroll
  const [bankroll, setBankroll] = useState<BankrollSettings>({
    initialBalance: 1000,
    currentBalance: 1000,
    isBlocked: false
  });
  
  // Transactions
  const [transactions, setTransactions] = useState<BankrollTransaction[]>([]);
  
  // Load data on mount
  useEffect(() => {
    const loadedBets = localStorage.getItem(STORAGE_KEYS.BETS);
    const loadedBankroll = localStorage.getItem(STORAGE_KEYS.BANKROLL);
    const loadedTransactions = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    
    if (loadedBets) {
      const parsedBets = JSON.parse(loadedBets);
      setBets(parsedBets.map((bet: Bet) => ({
        ...bet,
        date: new Date(bet.date)
      })));
    }
    
    if (loadedBankroll) {
      setBankroll(JSON.parse(loadedBankroll));
    }
    
    if (loadedTransactions) {
      const parsedTransactions = JSON.parse(loadedTransactions);
      setTransactions(parsedTransactions.map((t: BankrollTransaction) => ({
        ...t,
        date: new Date(t.date)
      })));
    }
  }, []);
  
  // Save bets
  const saveBets = (newBets: Bet[]) => {
    setBets(newBets);
    localStorage.setItem(STORAGE_KEYS.BETS, JSON.stringify(newBets));
  };
  
  // Save bankroll
  const saveBankroll = (newBankroll: BankrollSettings) => {
    setBankroll(newBankroll);
    localStorage.setItem(STORAGE_KEYS.BANKROLL, JSON.stringify(newBankroll));
  };
  
  // Save transactions
  const saveTransactions = (newTransactions: BankrollTransaction[]) => {
    setTransactions(newTransactions);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(newTransactions));
  };
  
  // Add bet
  const addBet = (bet: Omit<Bet, 'id'>) => {
    const newBet: Bet = {
      ...bet,
      id: Date.now().toString()
    };
    saveBets([...bets, newBet]);
    
    // Update bankroll if bet is completed
    if (bet.result !== 'pending') {
      const newBalance = bankroll.currentBalance + bet.profit;
      saveBankroll({
        ...bankroll,
        currentBalance: newBalance
      });
      
      // Add transaction
      const transaction: BankrollTransaction = {
        id: Date.now().toString(),
        date: new Date(),
        type: bet.result === 'win' ? 'win' : 'bet',
        amount: bet.result === 'win' ? bet.profit : -bet.stake,
        description: `${bet.sport} - ${bet.market}`
      };
      saveTransactions([...transactions, transaction]);
    }
  };
  
  // Update bet
  const updateBet = (id: string, updates: Partial<Bet>) => {
    const updatedBets = bets.map(bet => 
      bet.id === id ? { ...bet, ...updates } : bet
    );
    saveBets(updatedBets);
  };
  
  // Delete bet
  const deleteBet = (id: string) => {
    saveBets(bets.filter(bet => bet.id !== id));
  };
  
  // Add transaction
  const addTransaction = (transaction: Omit<BankrollTransaction, 'id'>) => {
    const newTransaction: BankrollTransaction = {
      ...transaction,
      id: Date.now().toString()
    };
    saveTransactions([...transactions, newTransaction]);
    
    // Update bankroll
    const newBalance = bankroll.currentBalance + transaction.amount;
    saveBankroll({
      ...bankroll,
      currentBalance: newBalance
    });
  };
  
  // Delete transaction
  const deleteTransaction = (id: string) => {
    const transaction = transactions.find(t => t.id === id);
    if (transaction) {
      // Revert the balance change
      const newBalance = bankroll.currentBalance - transaction.amount;
      saveBankroll({
        ...bankroll,
        currentBalance: newBalance
      });
      
      // Remove transaction
      saveTransactions(transactions.filter(t => t.id !== id));
    }
  };
  
  // Reset all data
  const resetData = () => {
    localStorage.removeItem(STORAGE_KEYS.BETS);
    localStorage.removeItem(STORAGE_KEYS.BANKROLL);
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    setBets([]);
    setBankroll({
      initialBalance: 1000,
      currentBalance: 1000,
      isBlocked: false
    });
    setTransactions([]);
  };
  
  return {
    bets,
    bankroll,
    transactions,
    addBet,
    updateBet,
    deleteBet,
    saveBankroll,
    addTransaction,
    deleteTransaction,
    resetData
  };
}
