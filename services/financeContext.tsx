import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, Account, Goal, TransactionType, CategoryType, Budget, Alert, TimelineEvent, FinancialInsight, Toast, UserProfile } from '../types';

const INITIAL_ACCOUNTS: Account[] = [];
const INITIAL_GOALS: Goal[] = [];
const INITIAL_TRANSACTIONS: Transaction[] = [];
const INITIAL_BUDGETS: Budget[] = [];

const INITIAL_PROFILE: UserProfile = {
  name: 'Novo Usuário',
  email: 'usuario@email.com',
  jobTitle: '',
  currency: 'BRL',
  language: 'pt-BR',
  themePreference: 'system',
  notifications: {
    email: true,
    push: true,
    weeklyDigest: false,
    unusualSpending: false,
    cardLimit: false
  },
  security: {
    appLockEnabled: false,
    twoFactorEnabled: false
  }
};

interface FinanceContextType {
  transactions: Transaction[];
  accounts: Account[];
  goals: Goal[];
  budgets: Budget[];
  alerts: Alert[];
  isBalanceVisible: boolean;
  toasts: Toast[];
  userProfile: UserProfile;
  categories: string[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  duplicateTransaction: (id: string) => void;
  addTransfer: (fromAccountId: string, toAccountId: string, amount: number, date: string) => void;
  addAccount: (account: Omit<Account, 'id'>) => void;
  addGoal: (goal: Omit<Goal, 'id' | 'currentAmount'>) => void;
  editGoal: (id: string, goal: Partial<Omit<Goal, 'id' | 'currentAmount'>>) => void;
  deleteGoal: (id: string) => void;
  updateGoalAmount: (id: string, amount: number) => void;
  updateBudget: (category: string, limit: number) => void;
  markAlertAsRead: (id: string) => void;
  getAccountName: (id: string) => string;
  refreshData: () => void;
  toggleBalanceVisibility: () => void;
  getInsights: () => FinancialInsight[];
  getTimeline: () => TimelineEvent[];
  addToast: (message: string, type?: 'success' | 'error' | 'info', onUndo?: () => void) => void;
  removeToast: (id: string) => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  resetData: () => void;
  addCategory: (category: string) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('finflow_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('finflow_accounts');
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('finflow_goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('finflow_budgets');
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('finflow_categories');
    return saved ? JSON.parse(saved) : Object.values(CategoryType);
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('finflow_profile');
    const parsed = saved ? JSON.parse(saved) : INITIAL_PROFILE;
    return { ...INITIAL_PROFILE, ...parsed, notifications: { ...INITIAL_PROFILE.notifications, ...(parsed.notifications || {}) } };
  });

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isBalanceVisible, setIsBalanceVisible] = useState(() => {
    const saved = localStorage.getItem('finflow_balance_visible');
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => { localStorage.setItem('finflow_transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('finflow_accounts', JSON.stringify(accounts)); }, [accounts]);
  useEffect(() => { localStorage.setItem('finflow_goals', JSON.stringify(goals)); }, [goals]);
  useEffect(() => { localStorage.setItem('finflow_budgets', JSON.stringify(budgets)); }, [budgets]);
  useEffect(() => { localStorage.setItem('finflow_balance_visible', JSON.stringify(isBalanceVisible)); }, [isBalanceVisible]);
  useEffect(() => { localStorage.setItem('finflow_profile', JSON.stringify(userProfile)); }, [userProfile]);
  useEffect(() => { localStorage.setItem('finflow_categories', JSON.stringify(categories)); }, [categories]);

  useEffect(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const today = new Date().getDate();

    const categorySpending: Record<string, number> = {};
    transactions.forEach(t => {
      const d = new Date(t.date);
      if (t.type === TransactionType.EXPENSE && d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
      }
    });

    const updatedBudgets = budgets.map(b => ({ ...b, spent: categorySpending[b.category] || 0 }));
    if (JSON.stringify(updatedBudgets) !== JSON.stringify(budgets)) setBudgets(updatedBudgets);

    const newAlerts: Alert[] = [];
    updatedBudgets.forEach(b => {
      if (b.spent > b.limit) {
        newAlerts.push({
          id: `budget-${b.category}-${currentMonth}`,
          title: 'Orçamento Excedido',
          message: `Você excedeu o limite de ${b.category} em ${b.spent - b.limit}.`,
          type: 'danger',
          date: new Date().toISOString(),
          isRead: false
        });
      }
    });

    setAlerts(prev => {
        const existingIds = new Set(prev.map(a => a.id));
        const uniqueNewAlerts = newAlerts.filter(a => !existingIds.has(a.id));
        return [...uniqueNewAlerts, ...prev];
    });
  }, [transactions, accounts, budgets]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success', onUndo?: () => void) => {
    const id = crypto.randomUUID();
    setToasts(prev => [...prev, { id, message, type, onUndo }]);
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  const addTransaction = (transactionData: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = { ...transactionData, id: crypto.randomUUID() };
    setTransactions(prev => [newTransaction, ...prev]);
    setAccounts(prevAccounts => prevAccounts.map(acc => {
      if (acc.id === transactionData.accountId) {
        const adjustment = transactionData.type === TransactionType.INCOME ? transactionData.amount : -transactionData.amount;
        return { ...acc, balance: acc.balance + adjustment };
      }
      return acc;
    }));
    addToast('Transação adicionada!', 'success');
  };

  const addTransfer = (fromAccountId: string, toAccountId: string, amount: number, date: string) => {
    const expenseTx: Transaction = {
        id: crypto.randomUUID(),
        date,
        description: `Transferência enviada`,
        amount,
        type: TransactionType.TRANSFER,
        category: CategoryType.OTHER,
        accountId: fromAccountId,
        destinationAccountId: toAccountId
    };
    const incomeTx: Transaction = {
        id: crypto.randomUUID(),
        date,
        description: `Transferência recebida`,
        amount,
        type: TransactionType.TRANSFER,
        category: CategoryType.OTHER,
        accountId: toAccountId
    };
    setTransactions(prev => [expenseTx, incomeTx, ...prev]);
    setAccounts(prev => prev.map(acc => {
        if (acc.id === fromAccountId) return { ...acc, balance: acc.balance - amount };
        if (acc.id === toAccountId) return { ...acc, balance: acc.balance + amount };
        return acc;
    }));
    addToast('Transferência realizada!', 'success');
  };

  const deleteTransaction = (id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (tx) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      setAccounts(prevAccounts => prevAccounts.map(acc => {
        if (acc.id === tx.accountId) {
            const adjustment = tx.type === TransactionType.INCOME ? -tx.amount : tx.amount;
            return { ...acc, balance: acc.balance + adjustment };
        }
        return acc;
      }));
      addToast('Transação removida.', 'info');
    }
  };

  const duplicateTransaction = (id: string) => {
      const original = transactions.find(t => t.id === id);
      if (original) {
          const newTx = { ...original, id: crypto.randomUUID(), date: new Date().toISOString().split('T')[0] };
          setTransactions(prev => [newTx, ...prev]);
          addToast('Transação duplicada!', 'success');
      }
  };

  const addAccount = (accountData: Omit<Account, 'id'>) => setAccounts(prev => [...prev, { ...accountData, id: crypto.randomUUID() }]);
  const addGoal = (goalData: Omit<Goal, 'id' | 'currentAmount'>) => setGoals(prev => [...prev, { ...goalData, id: crypto.randomUUID(), currentAmount: 0 }]);
  const editGoal = (id: string, goalData: Partial<Omit<Goal, 'id' | 'currentAmount'>>) => setGoals(prev => prev.map(g => g.id === id ? { ...g, ...goalData } : g));
  const deleteGoal = (id: string) => setGoals(prev => prev.filter(g => g.id !== id));
  const updateGoalAmount = (id: string, amount: number) => setGoals(prev => prev.map(g => g.id === id ? { ...g, currentAmount: g.currentAmount + amount } : g));
  const updateBudget = (category: string, limit: number) => setBudgets(prev => {
      const exists = prev.find(b => b.category === category);
      if (exists) return prev.map(b => b.category === category ? { ...b, limit } : b);
      return [...prev, { category, limit, spent: 0 }];
  });
  const updateUserProfile = (profile: Partial<UserProfile>) => {
      setUserProfile(prev => ({ ...prev, ...profile }));
      addToast('Perfil atualizado!', 'success');
  };
  const resetData = () => {
      setTransactions(INITIAL_TRANSACTIONS);
      setAccounts(INITIAL_ACCOUNTS);
      setGoals(INITIAL_GOALS);
      setBudgets(INITIAL_BUDGETS);
      setCategories(Object.values(CategoryType));
      addToast('Dados resetados.', 'info');
  };
  const addCategory = (category: string) => { if (!categories.includes(category)) setCategories(prev => [...prev, category].sort()); };
  const markAlertAsRead = (id: string) => setAlerts(prev => prev.map(a => a.id === id ? { ...a, isRead: true } : a));
  const getAccountName = (id: string) => accounts.find(a => a.id === id)?.name || 'Conta';
  const refreshData = () => {};
  const toggleBalanceVisibility = () => setIsBalanceVisible(prev => !prev);

  // --- ENHANCED INSIGHTS LOGIC ---
  const getInsights = (): FinancialInsight[] => {
    const insights: FinancialInsight[] = [];
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const today = now.getDate();

    const currentMonthTx = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const totalIncome = currentMonthTx.filter(t => t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = currentMonthTx.filter(t => t.type === TransactionType.EXPENSE).reduce((sum, t) => sum + t.amount, 0);

    // 1. Weekend Warrior Heuristic
    const weekendExpenses = currentMonthTx.filter(t => {
        const d = new Date(t.date);
        return d.getDay() === 0 || d.getDay() === 6;
    }).reduce((sum, t) => sum + t.amount, 0);

    if (weekendExpenses > totalExpense * 0.4 && totalExpense > 500) {
        insights.push({
            id: 'weekend-warrior',
            type: 'warning',
            title: 'Weekend Warrior',
            message: 'Mais de 40% dos seus gastos ocorrem nos fins de semana. Tente planejar melhor as refeições fora.'
        });
    }

    // 2. Velocity Alert (Fast Spending)
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const budgetUsedPercent = (totalExpense / totalIncome) * 100;
    const monthElapsedPercent = (today / daysInMonth) * 100;

    if (budgetUsedPercent > monthElapsedPercent + 15 && totalIncome > 0) {
        insights.push({
            id: 'velocity-alert',
            type: 'prediction',
            title: 'Alerta de Velocidade',
            message: `Você já consumiu ${budgetUsedPercent.toFixed(0)}% da renda em apenas ${monthElapsedPercent.toFixed(0)}% do mês. Risco de fechar no vermelho.`
        });
    }

    // 3. Subscription Creep (Many small micro-transactions)
    const microTxs = currentMonthTx.filter(t => t.type === TransactionType.EXPENSE && t.amount < 50).length;
    if (microTxs > 15) {
        insights.push({
            id: 'subscription-creep',
            type: 'info',
            title: 'Vazamento Oculto',
            message: `Detectamos ${microTxs} pequenas transações este mês. Esses gastos "invisíveis" podem somar um valor alto.`
        });
    }

    // 4. Positive Saving Projection
    if (totalIncome > totalExpense && totalIncome > 0) {
        const savingsRate = ((totalIncome - totalExpense) / totalIncome) * 100;
        if (savingsRate > 20) {
            insights.push({
                id: 'high-savings',
                type: 'success',
                title: 'Excelente Poupança',
                message: `Sua taxa de poupança está em ${savingsRate.toFixed(0)}%. Continue assim para atingir seus objetivos mais rápido!`
            });
        }
    }

    return insights;
  };

  const getTimeline = (): TimelineEvent[] => {
    const events: TimelineEvent[] = [];
    const today = new Date();
    const next30Days = new Date();
    next30Days.setDate(today.getDate() + 30);

    transactions.filter(t => t.isRecurring).forEach(t => {
        const originalDate = new Date(t.date);
        const projectedDate = new Date(today.getFullYear(), today.getMonth(), originalDate.getDate());
        if (projectedDate < today) projectedDate.setMonth(projectedDate.getMonth() + 1);
        if (projectedDate <= next30Days) {
            events.push({
                id: `rec-${t.id}`,
                date: projectedDate.toISOString().split('T')[0],
                description: t.description,
                amount: t.amount,
                type: t.type === TransactionType.INCOME ? 'income' : 'bill',
                status: 'pending'
            });
        }
    });

    return events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  return (
    <FinanceContext.Provider value={{ 
      transactions, accounts, goals, budgets, alerts, isBalanceVisible, toasts, userProfile, categories,
      addTransaction, deleteTransaction, duplicateTransaction, addTransfer, addAccount, addGoal, editGoal, deleteGoal, 
      updateGoalAmount, updateBudget, markAlertAsRead, getAccountName, 
      refreshData, toggleBalanceVisibility, getInsights, getTimeline, addToast, removeToast, updateUserProfile, resetData, addCategory
    }}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within a FinanceProvider');
  return context;
};