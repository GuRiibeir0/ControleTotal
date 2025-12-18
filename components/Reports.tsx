import React, { useState, useMemo } from 'react';
import { useFinance } from '../services/financeContext';
import { TransactionType, CategoryType } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area,
  LineChart,
  Line
} from 'recharts';
import { 
  Download, 
  Printer, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart as PieIcon,
  Filter
} from 'lucide-react';

const COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#6366f1', '#06b6d4', '#84cc16'];

const Reports: React.FC = () => {
  const { transactions, isBalanceVisible } = useFinance();
  
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number | 'all'>('all');

  // --- DATA PROCESSING ---

  // 1. Filter Transactions by Year
  const yearTransactions = useMemo(() => {
    return transactions.filter(t => new Date(t.date).getFullYear() === selectedYear);
  }, [transactions, selectedYear]);

  // 2. Filter by Month (if selected)
  const filteredTransactions = useMemo(() => {
    if (selectedMonth === 'all') return yearTransactions;
    return yearTransactions.filter(t => new Date(t.date).getMonth() === selectedMonth);
  }, [yearTransactions, selectedMonth]);

  // 3. Calculate Summaries
  const summary = useMemo(() => {
    const income = filteredTransactions.filter(t => t.type === TransactionType.INCOME).reduce((sum, t) => sum + t.amount, 0);
    const expense = filteredTransactions.filter(t => t.type === TransactionType.EXPENSE).reduce((sum, t) => sum + t.amount, 0);
    const balance = income - expense;
    const savingsRate = income > 0 ? ((income - expense) / income) * 100 : 0;
    return { income, expense, balance, savingsRate };
  }, [filteredTransactions]);

  // 4. Monthly Evolution Data (For Bar Chart)
  const evolutionData = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => {
      const date = new Date(selectedYear, i, 1);
      return {
        month: date.toLocaleDateString('pt-BR', { month: 'short' }),
        monthIndex: i,
        Receitas: 0,
        Despesas: 0,
        Saldo: 0
      };
    });

    yearTransactions.forEach(t => {
      const monthIndex = new Date(t.date).getMonth();
      if (t.type === TransactionType.INCOME) months[monthIndex].Receitas += t.amount;
      if (t.type === TransactionType.EXPENSE) months[monthIndex].Despesas += t.amount;
    });

    return months.map(m => ({
      ...m,
      Saldo: m.Receitas - m.Despesas
    }));
  }, [yearTransactions, selectedYear]);

  // 5. Category Distribution (Pie Chart)
  const categoryData = useMemo(() => {
    const grouping: Record<string, number> = {};
    filteredTransactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .forEach(t => {
        grouping[t.category] = (grouping[t.category] || 0) + t.amount;
      });

    return Object.keys(grouping)
      .map(key => ({ name: key, value: grouping[key] }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions]);

  // 6. Daily Flow (Area Chart) - Only shown when a specific month is selected
  const dailyData = useMemo(() => {
    if (selectedMonth === 'all') return [];
    
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const days = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      accumulated: 0,
      daily: 0
    }));

    let runningTotal = 0;
    // Sort transactions by date first
    const sortedTx = [...filteredTransactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // We need to map transactions to days
    // This is a simplified "Cash Flow" view (Income - Expense)
    for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const dayTxs = sortedTx.filter(t => t.date === dateStr);
        const dayNet = dayTxs.reduce((sum, t) => {
            return sum + (t.type === TransactionType.INCOME ? t.amount : t.type === TransactionType.EXPENSE ? -t.amount : 0);
        }, 0);
        
        runningTotal += dayNet;
        days[i-1].daily = dayNet;
        days[i-1].accumulated = runningTotal;
    }

    return days;
  }, [filteredTransactions, selectedMonth, selectedYear]);

  // --- ACTIONS ---

  const handleExportCSV = () => {
    const headers = ['Data', 'Descrição', 'Categoria', 'Conta', 'Tipo', 'Valor'];
    const rows = filteredTransactions.map(t => [
        t.date,
        `"${t.description}"`, // Quote strings to handle commas
        t.category,
        t.accountId, // Ideally map to account name
        t.type,
        t.amount.toFixed(2)
    ]);

    const csvContent = [
        headers.join(','),
        ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `relatorio_financeiro_${selectedYear}_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const formatMoney = (val: number) => isBalanceVisible ? val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '••••';

  return (
    <div className="space-y-8 animate-fade-in pb-12 print:p-0 print:bg-white">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
             <div className="p-2 bg-brand-100 dark:bg-brand-900/30 rounded-xl">
               <PieIcon className="w-6 h-6 text-brand-600 dark:text-brand-400" />
             </div>
             Relatórios Avançados
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 ml-14">
            Análise detalhada da sua performance financeira
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
            {/* Year Selector */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <select 
                    value={selectedYear} 
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="bg-transparent outline-none text-slate-700 dark:text-white font-medium cursor-pointer"
                >
                    {Array.from({ length: 5 }, (_, i) => currentYear - 2 + i).map(year => (
                        <option key={year} value={year}>{year}</option>
                    ))}
                </select>
            </div>

            {/* Month Selector */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <select 
                    value={selectedMonth} 
                    onChange={(e) => setSelectedMonth(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                    className="bg-transparent outline-none text-slate-700 dark:text-white font-medium cursor-pointer"
                >
                    <option value="all">Ano Completo</option>
                    {Array.from({ length: 12 }, (_, i) => (
                        <option key={i} value={i}>{new Date(2000, i, 1).toLocaleDateString('pt-BR', { month: 'long' })}</option>
                    ))}
                </select>
            </div>

            <div className="h-10 w-px bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block"></div>

            <button 
                onClick={handleExportCSV}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-medium text-sm"
            >
                <Download className="w-4 h-4" /> CSV
            </button>
            <button 
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-500/20 transition-colors font-medium text-sm"
            >
                <Printer className="w-4 h-4" /> PDF
            </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 print:grid-cols-4 print:gap-4">
          <ReportCard 
            title="Receita Total" 
            value={summary.income} 
            format={formatMoney}
            icon={TrendingUp} 
            color="emerald" 
          />
          <ReportCard 
            title="Despesa Total" 
            value={summary.expense} 
            format={formatMoney}
            icon={TrendingDown} 
            color="rose" 
          />
          <ReportCard 
            title="Resultado Líquido" 
            value={summary.balance} 
            format={formatMoney}
            icon={DollarSign} 
            color={summary.balance >= 0 ? 'blue' : 'rose'} 
          />
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 print:border-slate-200">
             <div className="flex justify-between items-start mb-4">
                 <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">Taxa de Economia</p>
                 <div className="p-2 bg-violet-50 dark:bg-violet-900/20 rounded-lg">
                    <PieIcon className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                 </div>
             </div>
             <div className="flex items-end gap-3">
                 <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{summary.savingsRate.toFixed(1)}%</h3>
             </div>
             <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-3">
                <div 
                   className={`h-full rounded-full transition-all ${summary.savingsRate > 20 ? 'bg-emerald-500' : summary.savingsRate > 0 ? 'bg-amber-500' : 'bg-rose-500'}`}
                   style={{ width: `${Math.max(0, Math.min(100, summary.savingsRate))}%` }}
                ></div>
             </div>
          </div>
      </div>

      {/* Charts Row 1: Evolution & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Evolution Chart */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 print:break-inside-avoid print:border-slate-200">
              <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                 <div className="w-1 h-5 bg-brand-500 rounded-full"></div>
                 Evolução Financeira ({selectedYear})
              </h3>
              <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={evolutionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => isBalanceVisible ? `${val/1000}k` : ''} />
                        <Tooltip 
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            formatter={(value: number) => isBalanceVisible ? `R$ ${value.toLocaleString('pt-BR')}` : '••••'}
                        />
                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                        <Bar dataKey="Receitas" fill="#10b981" radius={[4, 4, 0, 0]} barSize={12} stackId="a" />
                        <Bar dataKey="Despesas" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={12} stackId="a" />
                      </BarChart>
                  </ResponsiveContainer>
              </div>
          </div>

          {/* Category Pie */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 print:break-inside-avoid print:border-slate-200">
             <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                 <div className="w-1 h-5 bg-brand-500 rounded-full"></div>
                 Despesas por Categoria
             </h3>
             <div className="h-64 w-full">
                 {categoryData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={categoryData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                formatter={(value: number) => isBalanceVisible ? `R$ ${value.toLocaleString('pt-BR')}` : '••••'}
                            />
                            <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: '11px', maxWidth: '50%' }} />
                        </PieChart>
                    </ResponsiveContainer>
                 ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                        <PieIcon className="w-10 h-10 mb-2 opacity-20" />
                        <p className="text-sm">Sem dados para este período</p>
                    </div>
                 )}
             </div>
          </div>
      </div>

      {/* Row 2: Detailed Month View (Only if month selected) */}
      {selectedMonth !== 'all' && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 print:break-inside-avoid print:border-slate-200 animate-in slide-in-from-bottom-4">
              <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                 <div className="w-1 h-5 bg-brand-500 rounded-full"></div>
                 Fluxo Diário Acumulado ({new Date(selectedYear, selectedMonth, 1).toLocaleDateString('pt-BR', { month: 'long' })})
              </h3>
              <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={dailyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorAccumulated" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                        <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => isBalanceVisible ? `${val/1000}k` : ''} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            formatter={(value: number) => isBalanceVisible ? `R$ ${value.toLocaleString('pt-BR')}` : '••••'}
                            labelFormatter={(day) => `Dia ${day}`}
                        />
                        <Area type="monotone" dataKey="accumulated" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorAccumulated)" name="Saldo Acumulado" />
                      </AreaChart>
                  </ResponsiveContainer>
              </div>
          </div>
      )}

      {/* Footer Disclaimer */}
      <div className="text-center pt-8 text-slate-400 text-xs print:text-black">
          <p>Relatório gerado em {new Date().toLocaleDateString('pt-BR')} via FinFlow.</p>
      </div>
    </div>
  );
};

const ReportCard = ({ title, value, format, icon: Icon, color }: any) => {
    const colorStyles = {
        emerald: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20',
        rose: 'text-rose-600 bg-rose-50 dark:bg-rose-900/20',
        blue: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
        amber: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20',
    };

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 print:border-slate-200">
            <div className="flex justify-between items-start mb-4">
                <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">{title}</p>
                <div className={`p-2 rounded-lg ${colorStyles[color as keyof typeof colorStyles] || 'text-slate-600 bg-slate-100'}`}>
                    <Icon className="w-4 h-4" />
                </div>
            </div>
            <h3 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
                {format(value)}
            </h3>
        </div>
    )
}

export default Reports;