import React, { useState, useMemo } from 'react';
import { useFinance } from '../services/financeContext';
import { 
  TrendingUp, 
  TrendingDown, 
  PieChart, 
  Activity, 
  DollarSign, 
  Briefcase,
  BarChart2,
  AlertTriangle,
  Plus,
  Calculator,
  Trophy,
  ArrowDownRight
} from 'lucide-react';
import { 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

const COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#6366f1', '#06b6d4'];

const Investments: React.FC = () => {
  const { isBalanceVisible } = useFinance();
  const [activeTab, setActiveTab] = useState<'overview' | 'wallet' | 'performance' | 'simulator'>('overview');

  // MOCK DATA
  const assets = [
      { id: '1', symbol: 'AAPL', name: 'Apple Inc.', type: 'Renda Variável', quantity: 10, averagePrice: 150, currentPrice: 175, totalValue: 1750, allocation: 25 },
      { id: '2', symbol: 'TSLA', name: 'Tesla Inc.', type: 'Renda Variável', quantity: 5, averagePrice: 200, currentPrice: 240, totalValue: 1200, allocation: 17 },
      { id: '3', symbol: 'BTC', name: 'Bitcoin', type: 'Cripto', quantity: 0.05, averagePrice: 30000, currentPrice: 35000, totalValue: 1750, allocation: 25 },
      { id: '4', symbol: 'TD2035', name: 'Tesouro Direto 2035', type: 'Renda Fixa', quantity: 1, averagePrice: 1000, currentPrice: 1100, totalValue: 1100, allocation: 15 },
      { id: '5', symbol: 'HGLG11', name: 'CSHG Logística', type: 'FIIs', quantity: 10, averagePrice: 150, currentPrice: 160, totalValue: 1600, allocation: 23 },
  ];

  const totalEquity = assets.reduce((sum, a) => sum + a.totalValue, 0);
  const totalCost = assets.reduce((sum, a) => sum + (a.averagePrice * a.quantity), 0);
  const totalProfit = totalEquity - totalCost;
  const profitPercent = (totalProfit / totalCost) * 100;

  // Process Asset Performance for Highlights
  const processedAssets = useMemo(() => {
    const calculated = assets.map(asset => ({
        ...asset,
        returnPercent: ((asset.currentPrice - asset.averagePrice) / asset.averagePrice) * 100,
        returnValue: asset.totalValue - (asset.averagePrice * asset.quantity)
    }));
    return calculated.sort((a, b) => b.totalValue - a.totalValue);
  }, [assets]);

  const bestPerformerId = useMemo(() => {
     if (processedAssets.length === 0) return null;
     return processedAssets.reduce((prev, current) => (prev.returnPercent > current.returnPercent) ? prev : current).id;
  }, [processedAssets]);

  const worstPerformerId = useMemo(() => {
     if (processedAssets.length === 0) return null;
     return processedAssets.reduce((prev, current) => (prev.returnPercent < current.returnPercent) ? prev : current).id;
  }, [processedAssets]);

  const allocationData = [
      { name: 'Renda Variável', value: 35 },
      { name: 'Renda Fixa', value: 20 },
      { name: 'FIIs', value: 25 },
      { name: 'Cripto', value: 20 },
  ];

  const performanceData = [
      { month: 'Jan', value: 10000, benchmark: 10000 },
      { month: 'Fev', value: 10500, benchmark: 10100 },
      { month: 'Mar', value: 10300, benchmark: 10200 },
      { month: 'Abr', value: 11000, benchmark: 10300 },
      { month: 'Mai', value: 11500, benchmark: 10400 },
      { month: 'Jun', value: 11200, benchmark: 10500 },
      { month: 'Jul', value: 12100, benchmark: 10600 },
  ];

  // SIMULATOR STATE
  const [simInitial, setSimInitial] = useState(5000);
  const [simMonthly, setSimMonthly] = useState(1000);
  const [simRate, setSimRate] = useState(10); // Annual %
  const [simYears, setSimYears] = useState(20);

  // SIMULATOR LOGIC
  const simulationResult = useMemo(() => {
      const monthlyRate = simRate / 100 / 12;
      const totalMonths = simYears * 12;
      
      const data = [];
      let currentBalance = simInitial;
      let totalInvested = simInitial;

      for (let i = 0; i <= totalMonths; i++) {
          if (i > 0) {
              // Add Interest
              currentBalance = currentBalance * (1 + monthlyRate);
              // Add Contribution
              currentBalance += simMonthly;
              totalInvested += simMonthly;
          }

          // Push data points every year (every 12 months) or start/end
          if (i % 12 === 0) {
              data.push({
                  year: i / 12,
                  invested: Math.round(totalInvested),
                  interest: Math.round(currentBalance - totalInvested),
                  total: Math.round(currentBalance)
              });
          }
      }

      const finalTotal = data[data.length - 1].total;
      const finalInvested = data[data.length - 1].invested;
      const finalInterest = data[data.length - 1].interest;

      return { data, finalTotal, finalInvested, finalInterest };
  }, [simInitial, simMonthly, simRate, simYears]);

  const formatMoney = (val: number) => isBalanceVisible ? val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '••••';

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
             <div className="p-2 bg-brand-100 dark:bg-brand-900/30 rounded-xl">
               <TrendingUp className="w-6 h-6 text-brand-600 dark:text-brand-400" />
             </div>
             Investimentos
           </h1>
           <p className="text-slate-500 dark:text-slate-400 mt-1 ml-14">
             Gestão de patrimônio e análise de rentabilidade
           </p>
        </div>
        
        <div className="flex gap-2 bg-white dark:bg-slate-900 p-1 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-x-auto">
            {['overview', 'wallet', 'performance', 'simulator'].map((tab) => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                        activeTab === tab 
                        ? 'bg-brand-600 text-white shadow-md' 
                        : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                >
                    {tab === 'overview' && 'Visão Geral'}
                    {tab === 'wallet' && 'Minha Carteira'}
                    {tab === 'performance' && 'Rentabilidade'}
                    {tab === 'simulator' && 'Simulador'}
                </button>
            ))}
        </div>
      </div>

      {activeTab === 'overview' && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4">
              {/* KPIs */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between items-start mb-4">
                          <p className="text-slate-500 text-xs font-bold uppercase">Patrimônio Total</p>
                          <Briefcase className="w-5 h-5 text-brand-500" />
                      </div>
                      <h3 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">{formatMoney(totalEquity)}</h3>
                      <p className="text-xs text-slate-400">Atualizado agora</p>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between items-start mb-4">
                          <p className="text-slate-500 text-xs font-bold uppercase">Rentabilidade</p>
                          <TrendingUp className="w-5 h-5 text-emerald-500" />
                      </div>
                      <h3 className="text-3xl font-bold text-emerald-600">{isBalanceVisible ? `+${profitPercent.toFixed(2)}%` : '••••'}</h3>
                      <p className="text-xs text-emerald-600/70 font-medium">+{formatMoney(totalProfit)}</p>
                  </div>
                   <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between items-start mb-4">
                          <p className="text-slate-500 text-xs font-bold uppercase">Proventos (Mês)</p>
                          <DollarSign className="w-5 h-5 text-amber-500" />
                      </div>
                      <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{formatMoney(156.40)}</h3>
                      <p className="text-xs text-slate-400">Dividendos e JCP</p>
                  </div>
                   <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between items-start mb-4">
                          <p className="text-slate-500 text-xs font-bold uppercase">Risco da Carteira</p>
                          <Activity className="w-5 h-5 text-blue-500" />
                      </div>
                      <h3 className="text-3xl font-bold text-blue-600">Moderado</h3>
                      <p className="text-xs text-slate-400">Sharpe Ratio: 1.4</p>
                  </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Allocation Chart */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <PieChart className="w-4 h-4 text-brand-500" /> Alocação por Classe
                      </h3>
                      <div className="h-64">
                         <ResponsiveContainer width="100%" height="100%">
                            <RechartsPieChart>
                                <Pie
                                    data={allocationData}
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {allocationData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `${value}%`} />
                                <Legend verticalAlign="bottom" height={36}/>
                            </RechartsPieChart>
                         </ResponsiveContainer>
                      </div>
                  </div>

                  {/* Performance Chart */}
                  <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                      <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <BarChart2 className="w-4 h-4 text-emerald-500" /> Performance vs CDI
                      </h3>
                      <div className="h-64">
                         <ResponsiveContainer width="100%" height="100%">
                             <AreaChart data={performanceData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                 <defs>
                                     <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                         <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                                         <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                     </linearGradient>
                                 </defs>
                                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                                 <XAxis dataKey="month" axisLine={false} tickLine={false} stroke="#94a3b8" fontSize={12} />
                                 <YAxis hide />
                                 <Tooltip formatter={(value: number) => `R$ ${value.toLocaleString()}`} />
                                 <Area type="monotone" dataKey="value" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorValue)" strokeWidth={3} name="Carteira" />
                                 <Area type="monotone" dataKey="benchmark" stroke="#cbd5e1" fill="transparent" strokeDasharray="5 5" strokeWidth={2} name="CDI" />
                                 <Legend />
                             </AreaChart>
                         </ResponsiveContainer>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {activeTab === 'wallet' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 dark:text-white">Ativos em Carteira</h3>
                  <button className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl hover:bg-brand-700 font-medium text-sm transition-all shadow-lg shadow-brand-500/20">
                      <Plus className="w-4 h-4" /> Novo Ativo
                  </button>
              </div>
              <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs uppercase font-bold tracking-wider">
                          <tr>
                              <th className="p-5 pl-6">Ativo</th>
                              <th className="p-5">Classe</th>
                              <th className="p-5 text-right">Qtd</th>
                              <th className="p-5 text-right">Preço Médio</th>
                              <th className="p-5 text-right">Preço Atual</th>
                              <th className="p-5 text-right">Valor Total</th>
                              <th className="p-5 text-right pr-6">Rentabilidade</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {processedAssets.map(asset => {
                              const ret = asset.returnPercent;
                              const isPositive = ret >= 0;
                              const isBest = asset.id === bestPerformerId;
                              const isWorst = asset.id === worstPerformerId;

                              return (
                                  <tr key={asset.id} className={`group transition-all hover:bg-slate-50 dark:hover:bg-slate-800/50 ${isBest ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''}`}>
                                      <td className="p-5 pl-6">
                                          <div className="flex items-center gap-3">
                                              {/* Asset Logo/Icon Placeholder */}
                                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 flex-shrink-0">
                                                 <img 
                                                   src={`https://ui-avatars.com/api/?name=${asset.symbol}&background=random&color=fff&size=40&font-size=0.4`} 
                                                   alt={asset.symbol}
                                                   className="w-full h-full object-cover"
                                                 />
                                              </div>
                                              <div>
                                                  <div className="flex items-center gap-2">
                                                    <span className="font-bold text-slate-800 dark:text-white">{asset.symbol}</span>
                                                    {isBest && <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300 gap-1"><Trophy className="w-3 h-3" /> Top</span>}
                                                    {isWorst && <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300 gap-1"><ArrowDownRight className="w-3 h-3" /> Baixa</span>}
                                                  </div>
                                                  <div className="text-xs text-slate-400 truncate max-w-[150px]">{asset.name}</div>
                                              </div>
                                          </div>
                                      </td>
                                      <td className="p-5">
                                          <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium border border-slate-200 dark:border-slate-700 shadow-sm">
                                              {asset.type}
                                          </span>
                                      </td>
                                      <td className="p-5 text-right font-medium text-slate-600 dark:text-slate-300">{asset.quantity}</td>
                                      <td className="p-5 text-right text-slate-500 dark:text-slate-400 text-sm">{formatMoney(asset.averagePrice)}</td>
                                      <td className="p-5 text-right font-semibold text-slate-800 dark:text-white">{formatMoney(asset.currentPrice)}</td>
                                      <td className="p-5 text-right">
                                        <div className="font-bold text-slate-800 dark:text-white">{formatMoney(asset.totalValue)}</div>
                                        <div className="text-[10px] text-slate-400">{asset.allocation}% da carteira</div>
                                      </td>
                                      <td className="p-5 pr-6 text-right">
                                          <div className={`inline-flex flex-col items-end`}>
                                            <span className={`text-sm font-bold ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                                {isPositive ? '+' : ''}{ret.toFixed(2)}%
                                            </span>
                                            <span className={`text-xs ${isPositive ? 'text-emerald-600/70 dark:text-emerald-400/70' : 'text-rose-600/70 dark:text-rose-400/70'}`}>
                                                {isPositive ? '+' : ''}{formatMoney(asset.returnValue)}
                                            </span>
                                          </div>
                                      </td>
                                  </tr>
                              );
                          })}
                      </tbody>
                  </table>
              </div>
          </div>
      )}

      {activeTab === 'simulator' && (
          <div className="flex flex-col lg:flex-row gap-6 animate-in fade-in">
              {/* Inputs */}
              <div className="w-full lg:w-1/3 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 h-fit">
                  <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-600">
                          <Calculator className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white">Parâmetros</h3>
                  </div>

                  <div className="space-y-6">
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Aporte Inicial</label>
                          <div className="relative">
                               <span className="absolute left-3 top-2.5 text-slate-400 font-bold">R$</span>
                               <input 
                                  type="number"
                                  value={simInitial}
                                  onChange={(e) => setSimInitial(Number(e.target.value))}
                                  className="w-full p-2 pl-9 rounded-lg border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                               />
                          </div>
                      </div>

                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Aporte Mensal</label>
                          <div className="relative">
                               <span className="absolute left-3 top-2.5 text-slate-400 font-bold">R$</span>
                               <input 
                                  type="number"
                                  value={simMonthly}
                                  onChange={(e) => setSimMonthly(Number(e.target.value))}
                                  className="w-full p-2 pl-9 rounded-lg border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                               />
                          </div>
                          <input 
                              type="range" 
                              min="0" 
                              max="10000" 
                              step="100" 
                              value={simMonthly}
                              onChange={(e) => setSimMonthly(Number(e.target.value))}
                              className="w-full mt-2 accent-brand-600"
                          />
                      </div>

                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Taxa de Juros (Anual)</label>
                          <div className="flex items-center gap-3">
                              <div className="relative flex-1">
                                   <input 
                                      type="number"
                                      value={simRate}
                                      onChange={(e) => setSimRate(Number(e.target.value))}
                                      className="w-full p-2 pr-8 rounded-lg border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                                   />
                                   <span className="absolute right-3 top-2.5 text-slate-400 font-bold">%</span>
                              </div>
                              <div className="flex-1 text-xs text-slate-400">
                                  ~ {(simRate / 12).toFixed(2)}% ao mês
                              </div>
                          </div>
                          <input 
                              type="range" 
                              min="1" 
                              max="30" 
                              step="0.5" 
                              value={simRate}
                              onChange={(e) => setSimRate(Number(e.target.value))}
                              className="w-full mt-2 accent-brand-600"
                          />
                      </div>

                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Período (Anos)</label>
                          <input 
                              type="number"
                              value={simYears}
                              onChange={(e) => setSimYears(Number(e.target.value))}
                              className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                          />
                          <input 
                              type="range" 
                              min="1" 
                              max="50" 
                              step="1" 
                              value={simYears}
                              onChange={(e) => setSimYears(Number(e.target.value))}
                              className="w-full mt-2 accent-brand-600"
                          />
                      </div>
                  </div>
              </div>

              {/* Results */}
              <div className="w-full lg:w-2/3 flex flex-col gap-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                          <p className="text-xs text-slate-500 uppercase font-bold">Total Investido</p>
                          <p className="text-lg font-bold text-slate-800 dark:text-white">{formatMoney(simulationResult.finalInvested)}</p>
                      </div>
                      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                          <p className="text-xs text-slate-500 uppercase font-bold">Juros Acumulados</p>
                          <p className="text-lg font-bold text-emerald-600">+{formatMoney(simulationResult.finalInterest)}</p>
                      </div>
                      <div className="bg-brand-600 p-4 rounded-2xl shadow-lg shadow-brand-500/20 text-white">
                          <p className="text-xs text-brand-100 uppercase font-bold">Patrimônio Final</p>
                          <p className="text-xl font-bold">{formatMoney(simulationResult.finalTotal)}</p>
                      </div>
                  </div>

                  {/* Chart */}
                  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex-1 min-h-[400px]">
                      <h3 className="font-bold text-slate-800 dark:text-white mb-6">Projeção de Crescimento</h3>
                      <ResponsiveContainer width="100%" height={350}>
                         <AreaChart data={simulationResult.data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                             <defs>
                                 <linearGradient id="colorInterest" x1="0" y1="0" x2="0" y2="1">
                                     <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                                     <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                                 </linearGradient>
                                 <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                                     <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                                     <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                                 </linearGradient>
                             </defs>
                             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                             <XAxis 
                                dataKey="year" 
                                axisLine={false} 
                                tickLine={false} 
                                stroke="#94a3b8" 
                                fontSize={12}
                                label={{ value: 'Anos', position: 'insideBottomRight', offset: -5, fill: '#94a3b8', fontSize: 10 }}
                             />
                             <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                stroke="#94a3b8" 
                                fontSize={12} 
                                tickFormatter={(val) => `${val/1000}k`}
                             />
                             <Tooltip 
                                labelFormatter={(label) => `Ano ${label}`}
                                formatter={(value: number) => formatMoney(value)}
                                contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                             />
                             <Legend verticalAlign="top" height={36}/>
                             <Area 
                                type="monotone" 
                                dataKey="invested" 
                                stackId="1" 
                                stroke="#8b5cf6" 
                                fill="url(#colorInvested)" 
                                name="Valor Investido" 
                             />
                             <Area 
                                type="monotone" 
                                dataKey="interest" 
                                stackId="1" 
                                stroke="#10b981" 
                                fill="url(#colorInterest)" 
                                name="Juros (Lucro)" 
                             />
                         </AreaChart>
                      </ResponsiveContainer>
                  </div>
              </div>
          </div>
      )}
      
      {activeTab === 'performance' && (
           <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 animate-in fade-in flex flex-col items-center justify-center text-center py-20">
              <AlertTriangle className="w-12 h-12 text-amber-500 mb-4" />
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Módulo em Desenvolvimento</h3>
              <p className="text-slate-500 mt-2">A conexão com APIs de mercado (B3/Yahoo Finance) será implementada em breve.</p>
           </div>
      )}

    </div>
  );
};

export default Investments;