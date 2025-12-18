export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
  TRANSFER = 'transfer',
}

export enum CategoryType {
  HOUSING = 'Moradia',
  FOOD = 'Alimentação',
  TRANSPORT = 'Transporte',
  UTILITIES = 'Contas',
  INSURANCE = 'Seguros',
  HEALTHCARE = 'Saúde',
  SAVINGS = 'Economias',
  ENTERTAINMENT = 'Lazer',
  SALARY = 'Salário',
  FREELANCE = 'Freelance',
  INVESTMENT = 'Investimentos',
  EDUCATION = 'Educação',
  SHOPPING = 'Compras',
  OTHER = 'Outros',
}

export interface Account {
  id: string;
  name: string;
  type: 'Conta Corrente' | 'Poupança' | 'Cartão de Crédito' | 'Dinheiro' | 'Investimento';
  balance: number;
  color: string;
  dueDay?: number; // Dia de vencimento (para cartões)
  closingDay?: number; // Dia de fechamento (para cartões)
  limit?: number; // Limite do cartão
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string; // Changed from CategoryType to string to allow custom categories
  accountId: string;
  isRecurring?: boolean;
  destinationAccountId?: string; // For transfers
  attachment?: string; // Base64 or URL
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  color: string;
  icon?: string;
}

export interface DashboardStats {
  totalBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  savingsRate: number;
}

export interface Budget {
  category: string; // Changed from CategoryType to string
  limit: number;
  spent: number; // Calculated field
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  type: 'warning' | 'info' | 'danger';
  date: string;
  isRead: boolean;
}

export interface TimelineEvent {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'bill' | 'income' | 'card_closing' | 'card_due';
  status: 'pending' | 'paid' | 'overdue';
}

export interface FinancialInsight {
  id: string;
  type: 'warning' | 'success' | 'info' | 'prediction';
  title: string;
  message: string;
  icon?: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  onUndo?: () => void;
}

export interface UserProfile {
  name: string;
  email: string;
  jobTitle?: string;
  phone?: string;
  avatar?: string;
  currency: string;
  language: string;
  themePreference: 'light' | 'dark' | 'system';
  notifications: {
    email: boolean;
    push: boolean;
    weeklyDigest: boolean;
    unusualSpending: boolean; // New
    cardLimit: boolean;      // New
  };
  security: {
    appLockEnabled: boolean;
    appLockPin?: string;
    twoFactorEnabled: boolean;
  }
}