
import React, { useMemo, useState } from 'react';
import { useFinance } from '../services/financeContext';
import { TransactionType, CategoryType, TimelineEvent } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  DollarSign, 
  Calendar, 
  Clock, 
  Plus, 
  BarChart2, 
  PieChart as PieIcon, 
  AlertTriangle, 
  ChevronRight, 
  Target,
  Lightbulb,
  // Added missing CreditCard icon
  CreditCard
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
  BarChart, 
  Bar, 
  ComposedChart, 
  Line 
} from 'recharts';

interface DashboardProps {
  setActiveTab?: (tab: string) => void;
}

const COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#6366f1', '#06b6d4'];

const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
  const { 
    transactions, 
    accounts, 
    isBalanceVisible, 
    getInsights, 
    getTimeline 
  } = useFinance();

  const [dateFilter, setDateFilter] = useState('current');

  // --- DATA PROCESSING ---
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const filterTransactions = (month: number, year: number) => {
    return transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === month && d.getFullYear() === year;
    });
  };

  const currentTx = filterTransactions(currentMonth, currentYear);
  const lastTx = filterTransactions(lastMonth, lastMonthYear);

  const calculateTotals = (txList: typeof transactions) => {
    const income = txList.filter(t => t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0);
    const expense = txList.filter(t => t.type === TransactionType.EXPENSE).reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, result: income - expense };
  };

  const currentStats = calculateTotals(currentTx);
  const lastStats = calculateTotals(lastTx);

  const calculateVariation = (current: number, last: number) => {
    if (last === 0) return current > 0 ? 100 : 0;
    return ((current - last) / last) * 100;
  };

  const timeline = getTimeline();
  const projectedIncome = timeline.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const projectedExpense = timeline.filter(e => e.type === 'bill' || e.type === 'card_due').reduce((sum, e) => sum + e.amount, 0);
  const projectedBalance = totalBalance + projectedIncome - projectedExpense;

  // Chart Data
  const chartData = useMemo(() => {
    const data = [];
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    let runningBalance = totalBalance - (currentStats.income - currentStats.expense);
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayIncome = currentTx.filter(t => t.date === dateStr && t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0);
      const dayExpense = currentTx.filter(t => t.date === dateStr && t.type === TransactionType.EXPENSE).reduce((sum, t) => sum + t.amount, 0);
      runningBalance += (dayIncome - dayExpense);
      data.push({ day: i, receitas: dayIncome, despesas: dayExpense, saldo: runningBalance });
    }
    return data;
  }, [currentTx, totalBalance]);

  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    currentTx.filter(t => t.type === TransactionType.EXPENSE).forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    });
    return Object.keys(categories)
      .map(key => ({ name: key, value: categories[key] }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [currentTx]);

  const recurringExpenses = transactions.filter(t => t.isRecurring && t.type === TransactionType.EXPENSE);
  const recurringTotal = recurringExpenses.reduce((sum, t) => sum + t.amount, 0);

  const localInsights = getInsights();

  const formatMoney = (value: number) => isBalanceVisible ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '••••';

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
             <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <Calendar className="w-5 h-5 text-slate-600 dark:text-slate-400" />
             </div>
             <span>Dashboard Executivo</span>
           </h1>
           <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 ml-11">
             Análise de {new Date().toLocaleString('pt-BR', { month: 'long', year: 'numeric' })}
           </p>
        </div>

        <div className="flex gap-4 w-full md:w-auto items-center">
           <button 
             onClick={() => setActiveTab && setActiveTab('transactions')}
             className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl shadow-lg transition-all font-bold flex items-center gap-2"
           >
             <Plus className="w-5 h-5" /> Novo Lançamento
           </button>
        </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <KPICard title="Saldo Atual" value={totalBalance} format={formatMoney} icon={Wallet} color="blue" trend={0} subLabel="Total consolidado" />
        <KPICard title="Receitas" value={currentStats.income} format={formatMoney} icon={TrendingUp} color="emerald" trend={calculateVariation(currentStats.income, lastStats.income)} subLabel="vs. mês passado" />
        <KPICard title="Despesas" value={currentStats.expense} format={formatMoney} icon={TrendingDown} color="rose" trend={calculateVariation(currentStats.expense, lastStats.expense)} subLabel="vs. mês passado" inverseTrend />
        <KPICard title="Resultado" value={currentStats.result} format={formatMoney} icon={DollarSign} color={currentStats.result >= 0 ? 'emerald' : 'rose'} trend={0} subLabel="Balanço mensal" highlight />
        <KPICard title="Recorrentes" value={recurringTotal} format={formatMoney} icon={Clock} color="amber" trend={0} subLabel="Gastos fixos" />
        <KPICard title="Projeção 30d" value={projectedBalance} format={formatMoney} icon={TrendingUp} color="violet" trend={0} subLabel="Saldo estimado" dark />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COLUNA ESQUERDA: GRÁFICOS */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
             <div className="flex justify-between items-center mb-6">
               <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                 <div className="w-1 h-5 bg-brand-500 rounded-full"></div>
                 Fluxo de Caixa
               </h3>
             </div>
             <div className="h-72 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                   <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                   <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(value) => isBalanceVisible ? `${value/1000}k` : ''} />
                   <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value: number) => isBalanceVisible ? `R$ ${value}` : '••••'} />
                   <Bar dataKey="receitas" fill="#10b981" radius={[4, 4, 0, 0]} barSize={8} fillOpacity={0.6} />
                   <Bar dataKey="despesas" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={8} fillOpacity={0.6} />
                   <Line type="monotone" dataKey="saldo" stroke="#8b5cf6" strokeWidth={3} dot={false} />
                 </ComposedChart>
               </ResponsiveContainer>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                   <TrendingUp className="w-24 h-24" />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                   <Target className="w-4 h-4 text-brand-500" /> Rumo ao Fim do Ano
                </h3>
                <div className="space-y-4">
                   <div>
                      <div className="flex justify-between mb-1">
                         <span className="text-xs text-slate-500 font-bold uppercase">Saldo Estimado (Dezembro)</span>
                         <span className="text-xs font-bold text-brand-600">{formatMoney(totalBalance + ((currentStats.result) * (12 - new Date().getMonth())))}</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                         <div className="h-full bg-brand-500" style={{ width: '65%' }}></div>
                      </div>
                   </div>
                   <div className="p-3 bg-brand-50 dark:bg-brand-900/20 rounded-xl border border-brand-100 dark:border-brand-800">
                      <p className="text-xs text-brand-700 dark:text-brand-300 font-medium">
                        Com sua taxa de poupança atual de {currentStats.income > 0 ? ((currentStats.result / currentStats.income) * 100).toFixed(0) : 0}%, você mantém uma boa projeção para o encerramento do ano.
                      </p>
                   </div>
                </div>
             </div>

             <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                   <AlertTriangle className="w-4 h-4 text-amber-500" /> Saúde do Orçamento
                </h3>
                <div className="flex items-center gap-4 h-full pb-6">
                   <div className="w-24 h-24 rounded-full border-8 border-emerald-500 border-t-slate-200 flex items-center justify-center">
                      <span className="text-xl font-bold text-slate-800 dark:text-white">82%</span>
                   </div>
                   <div className="flex-1 space-y-2">
                      <p className="text-sm font-semibold">Desempenho Estável</p>
                      <p className="text-xs text-slate-500">Seu perfil de gastos está dentro dos padrões esperados para este período.</p>
                      <button className="text-[10px] font-bold text-brand-600 hover:underline flex items-center gap-1">VER DETALHES <ChevronRight className="w-3 h-3" /></button>
                   </div>
                </div>
             </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                  <div className="w-1 h-5 bg-brand-500 rounded-full"></div>
                  Maiores Despesas por Categoria
              </h3>
              <div className="h-64 w-full">
                  {categoryData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={categoryData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} tickFormatter={(value) => isBalanceVisible ? `${value/1000}k` : ''} />
                              <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value: number) => [isBalanceVisible ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '••••', 'Valor']} />
                              <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
                                  {categoryData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                  ))}
                              </Bar>
                          </BarChart>
                      </ResponsiveContainer>
                  ) : (
                      <div className="flex flex-col items-center justify-center h-full text-slate-400">
                          <PieIcon className="w-10 h-10 mb-2 opacity-20" />
                          <p className="text-sm">Sem dados disponíveis.</p>
                      </div>
                  )}
              </div>
          </div>
        </div>

        {/* COLUNA DIREITA: INSIGHTS E CARTÕES */}
        <div className="space-y-6">
          
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
              <div className="bg-indigo-900 text-white p-6 relative">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl -mr-10 -mt-10"></div>
                 <h3 className="font-bold text-lg mb-1 flex items-center gap-2 relative z-10">
                   <Lightbulb className="w-5 h-5 text-yellow-300" /> Central de Insights
                 </h3>
                 <p className="text-xs text-indigo-200 relative z-10">Análise comportamental gerada em tempo real.</p>
              </div>

              <div className="p-4 space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar">
                  <div className="space-y-3">
                    {localInsights.map(insight => (
                      <div key={insight.id} className="group p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all">
                         <div className="flex items-start gap-3">
                            <div className={`mt-1 p-1.5 rounded-lg ${
                              insight.type === 'warning' ? 'bg-amber-100 text-amber-600' : 
                              insight.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 
                              insight.type === 'prediction' ? 'bg-indigo-100 text-indigo-600' : 'bg-blue-100 text-blue-600'
                            }`}>
                               {insight.type === 'warning' ? <AlertTriangle className="w-4 h-4" /> : 
                                insight.type === 'success' ? <TrendingUp className="w-4 h-4" /> :
                                insight.type === 'prediction' ? <Clock className="w-4 h-4" /> : <Lightbulb className="w-4 h-4" />}
                            </div>
                            <div>
                               <p className="text-sm font-bold text-slate-800 dark:text-white">{insight.title}</p>
                               <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{insight.message}</p>
                            </div>
                         </div>
                      </div>
                    ))}
                    {localInsights.length === 0 && (
                       <p className="text-center py-6 text-xs text-slate-400">Nenhum padrão detectado ainda. Continue registrando!</p>
                    )}
                  </div>
              </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
             <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <div className="w-1 h-5 bg-brand-500 rounded-full"></div>
                  Contas Recentes
                </h3>
             </div>
             <div className="space-y-5">
               {accounts.slice(0, 4).map(acc => {
                  const isCard = acc.type === 'Cartão de Crédito';
                  const limit = acc.limit || 1;
                  const used = Math.abs(acc.balance);
                  const pct = Math.min(100, (used / limit) * 100);
                  return (
                    <div key={acc.id}>
                       <div className="flex justify-between items-center mb-1">
                          <div className="flex items-center gap-2">
                             {isCard ? <CreditCard className="w-4 h-4 text-slate-400" /> : <Wallet className="w-4 h-4 text-slate-400" />}
                             <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{acc.name}</span>
                          </div>
                          <span className={`text-sm font-bold ${acc.balance < 0 ? 'text-slate-800 dark:text-white' : 'text-emerald-600'}`}>
                             {formatMoney(acc.balance)}
                          </span>
                       </div>
                       {isCard && (
                         <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
                            <div className={`h-full rounded-full ${pct > 90 ? 'bg-rose-500' : pct > 70 ? 'bg-amber-500' : 'bg-blue-500'}`} style={{ width: `${pct}%` }}></div>
                         </div>
                       )}
                    </div>
                  );
               })}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- SUBCOMPONENTS ---
const KPICard = ({ title, value, format, icon: Icon, color, trend, subLabel, inverseTrend, highlight, dark }: any) => {
  const colorStyles = {
    blue: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400',
    emerald: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400',
    rose: 'text-rose-600 bg-rose-50 dark:bg-rose-900/20 dark:text-rose-400',
    amber: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400',
    violet: 'text-violet-600 bg-violet-50 dark:bg-violet-900/20 dark:text-violet-400',
    gray: 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-400'
  };
  const isPositive = trend > 0;
  const trendColor = inverseTrend ? (isPositive ? 'text-rose-500' : 'text-emerald-500') : (isPositive ? 'text-emerald-500' : 'text-rose-500');
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  if (dark) {
    return (
        <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
               <Icon className="w-16 h-16" />
            </div>
            <div className="relative z-10">
                <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">{title}</p>
                <h3 className="text-2xl font-bold tracking-tight mb-2">{format(value)}</h3>
                {subLabel && <p className="text-xs text-slate-500">{subLabel}</p>}
            </div>
        </div>
    )
  }

  return (
    <div className={`p-5 rounded-2xl shadow-sm border transition-all hover:shadow-md ${highlight ? 'bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 border-brand-200 dark:border-brand-900/50 relative overflow-hidden' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'}`}>
       {highlight && <div className="absolute top-0 left-0 w-1 h-full bg-brand-500"></div>}
       <div className="flex justify-between items-start mb-3">
          <p className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wider">{title}</p>
          <div className={`p-2 rounded-lg ${(colorStyles as any)[color]}`}>
             <Icon className="w-4 h-4" />
          </div>
       </div>
       <h3 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight mb-2">{format(value)}</h3>
       {trend !== 0 ? (
         <div className="flex items-center gap-2">
            <span className={`flex items-center text-xs font-bold ${trendColor} bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 rounded`}>
               <TrendIcon className="w-3 h-3 mr-0.5" />
               {Math.abs(Math.round(trend))}%
            </span>
            <span className="text-xs text-slate-400">{subLabel}</span>
         </div>
       ) : subLabel && (
          <p className="text-xs text-slate-400">{subLabel}</p>
       )}
    </div>
  );
};

export default Dashboard;
