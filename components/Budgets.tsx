import React, { useState, useMemo } from 'react';
import { useFinance } from '../services/financeContext';
import { 
  Scale, 
  Edit2, 
  AlertCircle, 
  Calculator, 
  Check, 
  TrendingUp, 
  Shield, 
  Smile, 
  HelpCircle, 
  Save,
  RefreshCw,
  ArrowRight
} from 'lucide-react';

// --- Mapeamento de Categorias para Grupos 50/30/20 ---
const getCategoryGroup = (category: string): 'needs' | 'wants' | 'savings' => {
  const lower = category.toLowerCase();
  
  if (['moradia', 'alimentação', 'contas', 'saúde', 'transporte', 'educação', 'seguros', 'mercado'].some(k => lower.includes(k))) {
    return 'needs';
  }
  if (['economias', 'investimentos', 'reservas', 'poupança'].some(k => lower.includes(k))) {
    return 'savings';
  }
  // Padrão para Lazer, Compras, Restaurantes, etc.
  return 'wants';
};

const GROUP_CONFIG = {
  needs: { label: 'Essenciais (Necessidades)', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', bar: 'bg-blue-500', icon: Shield, ideal: 50 },
  wants: { label: 'Estilo de Vida (Desejos)', color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20', bar: 'bg-purple-500', icon: Smile, ideal: 30 },
  savings: { label: 'Objetivos Financeiros', color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20', bar: 'bg-emerald-500', icon: TrendingUp, ideal: 20 },
};

const Budgets: React.FC = () => {
  const { budgets, updateBudget, isBalanceVisible, categories, transactions } = useFinance();
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  
  // Calculator State
  const [showCalculator, setShowCalculator] = useState(false);
  const [monthlyIncome, setMonthlyIncome] = useState<string>('');

  // --- DATA PROCESSING ---

  // 1. Calculate Monthly Income (Average of last 3 months or manual input could be better, here we infer from transactions or assume user input)
  // For the "Real Plan", we compare Total Budget vs Income. 
  // Let's verify actual income from current month as a baseline.
  const currentMonthIncome = useMemo(() => {
    const now = new Date();
    return transactions
      .filter(t => t.type === 'income' && new Date(t.date).getMonth() === now.getMonth() && new Date(t.date).getFullYear() === now.getFullYear())
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  // 2. Group Categories and Merge with Budgets
  const groupedData = useMemo(() => {
    const groups = {
      needs: [] as any[],
      wants: [] as any[],
      savings: [] as any[]
    };

    categories.forEach(cat => {
      const budget = budgets.find(b => b.category === cat) || { category: cat, limit: 0, spent: 0 };
      const groupKey = getCategoryGroup(cat);
      groups[groupKey].push(budget);
    });

    return groups;
  }, [categories, budgets]);

  // 3. Totals
  const totalBudgeted = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  
  const incomeBase = monthlyIncome ? parseFloat(monthlyIncome) : (currentMonthIncome || 0);
  const remainingToBudget = Math.max(0, incomeBase - totalBudgeted);

  // --- ACTIONS ---

  const handleEdit = (category: string, currentLimit: number) => {
    setEditingCategory(category);
    setEditValue(currentLimit.toString());
  };

  const handleSave = (category: string) => {
    const val = parseFloat(editValue);
    if (!isNaN(val)) {
      updateBudget(category, val);
    }
    setEditingCategory(null);
  };

  const applyCalculatorDistribution = () => {
    const income = parseFloat(monthlyIncome);
    if (!income || income <= 0) return;

    // 50/30/20 Rules
    const amounts = {
      needs: income * 0.50,
      wants: income * 0.30,
      savings: income * 0.20
    };

    // Distribute evenly among categories in each group
    Object.keys(groupedData).forEach(key => {
      const groupKey = key as keyof typeof groupedData;
      const categoriesInGroup = groupedData[groupKey];
      if (categoriesInGroup.length > 0) {
        const limitPerCategory = Math.floor(amounts[groupKey] / categoriesInGroup.length);
        categoriesInGroup.forEach(item => {
          updateBudget(item.category, limitPerCategory);
        });
      }
    });

    setShowCalculator(false);
  };

  const formatMoney = (value: number) => isBalanceVisible ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '••••';

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Header & Intro */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">Planejamento Orçamentário</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Defina limites inteligentes baseados na sua renda real.</p>
        </div>
        <button 
          onClick={() => setShowCalculator(!showCalculator)}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all font-bold shadow-lg ${
            showCalculator 
            ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-white' 
            : 'bg-brand-600 text-white hover:bg-brand-700 shadow-brand-500/20'
          }`}
        >
          <Calculator className="w-5 h-5" />
          {showCalculator ? 'Fechar Calculadora' : 'Calculadora 50/30/20'}
        </button>
      </div>

      {/* CALCULATOR / PLANNER SECTION */}
      {showCalculator && (
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-3xl shadow-2xl animate-in slide-in-from-top-4 border border-slate-700 relative overflow-hidden">
           {/* Decorative */}
           <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500 opacity-10 rounded-full blur-3xl -mr-16 -mt-16"></div>
           
           <div className="relative z-10 flex flex-col lg:flex-row gap-8 items-center">
              <div className="flex-1 space-y-4">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                       <Calculator className="w-6 h-6 text-brand-400" /> Calculadora de Distribuição Ideal
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                      Insira sua renda mensal líquida abaixo. Nós aplicaremos a regra 50/30/20 para sugerir e aplicar orçamentos automaticamente em suas categorias.
                    </p>
                  </div>

                  <div className="space-y-2">
                     <label className="text-xs font-bold uppercase tracking-wider text-brand-300">Renda Mensal Líquida</label>
                     <div className="flex gap-4">
                        <div className="relative flex-1 max-w-xs">
                          <span className="absolute left-4 top-3.5 text-slate-400 font-bold">R$</span>
                          <input 
                            type="number" 
                            value={monthlyIncome}
                            onChange={e => setMonthlyIncome(e.target.value)}
                            className="w-full bg-slate-950/50 border border-slate-600 rounded-xl p-3 pl-10 text-white font-bold text-lg focus:ring-2 focus:ring-brand-500 outline-none"
                            placeholder="Ex: 5000.00"
                            autoFocus
                          />
                        </div>
                        <button 
                          onClick={applyCalculatorDistribution}
                          disabled={!monthlyIncome}
                          className="px-6 py-3 bg-brand-500 hover:bg-brand-400 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                          <RefreshCw className="w-4 h-4" /> Aplicar Distribuição
                        </button>
                     </div>
                  </div>
              </div>

              {/* Preview Chips */}
              {monthlyIncome && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full lg:w-auto">
                    {[
                      { l: 'Essenciais (50%)', v: parseFloat(monthlyIncome) * 0.5, c: 'bg-blue-500' },
                      { l: 'Estilo de Vida (30%)', v: parseFloat(monthlyIncome) * 0.3, c: 'bg-purple-500' },
                      { l: 'Objetivos (20%)', v: parseFloat(monthlyIncome) * 0.2, c: 'bg-emerald-500' },
                    ].map((item, idx) => (
                      <div key={idx} className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col items-center justify-center text-center min-w-[140px]">
                          <div className={`w-2 h-2 rounded-full ${item.c} mb-2`}></div>
                          <span className="text-xs text-slate-400 mb-1">{item.l}</span>
                          <span className="text-xl font-bold">{parseFloat(monthlyIncome) > 0 ? item.v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'R$ 0'}</span>
                      </div>
                    ))}
                </div>
              )}
           </div>
        </div>
      )}

      {/* SUMMARY DASHBOARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center gap-4">
             <div className="p-3 bg-brand-50 dark:bg-brand-900/20 text-brand-600 rounded-xl">
               <Scale className="w-8 h-8" />
             </div>
             <div>
               <p className="text-xs font-bold text-slate-500 uppercase">Total Planejado</p>
               <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{formatMoney(totalBudgeted)}</h3>
             </div>
         </div>
         <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center gap-4">
             <div className="p-3 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-xl">
               <TrendingUp className="w-8 h-8" />
             </div>
             <div>
               <p className="text-xs font-bold text-slate-500 uppercase">Total Gasto</p>
               <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{formatMoney(totalSpent)}</h3>
               <p className="text-xs text-slate-400">{((totalSpent / (totalBudgeted || 1)) * 100).toFixed(1)}% do orçamento</p>
             </div>
         </div>
         <div className={`p-6 rounded-2xl shadow-sm border flex items-center gap-4 transition-colors ${remainingToBudget < 0 ? 'bg-rose-50 border-rose-200 dark:bg-rose-900/10 dark:border-rose-800' : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800'}`}>
             <div className={`p-3 rounded-xl ${remainingToBudget < 0 ? 'bg-rose-100 text-rose-600' : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600'}`}>
               {remainingToBudget < 0 ? <AlertCircle className="w-8 h-8" /> : <Check className="w-8 h-8" />}
             </div>
             <div>
               <p className="text-xs font-bold text-slate-500 uppercase">Disponível para Alocar</p>
               <h3 className={`text-2xl font-bold ${remainingToBudget < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                 {formatMoney(remainingToBudget)}
               </h3>
               {remainingToBudget < 0 && <p className="text-xs text-rose-500 font-bold">Orçamento excede a renda!</p>}
             </div>
         </div>
      </div>

      {/* BUDGET GROUPS */}
      <div className="space-y-10">
        {(Object.keys(groupedData) as Array<keyof typeof groupedData>).map(groupKey => {
           const group = groupedData[groupKey];
           const config = GROUP_CONFIG[groupKey];
           const GroupIcon = config.icon;
           
           if (group.length === 0) return null;

           const groupTotalLimit = group.reduce((acc, curr) => acc + curr.limit, 0);
           const groupTotalSpent = group.reduce((acc, curr) => acc + curr.spent, 0);
           const allocationPercent = totalBudgeted > 0 ? (groupTotalLimit / totalBudgeted) * 100 : 0;

           return (
             <div key={groupKey} className="animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-center justify-between mb-4">
                   <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${config.bg} ${config.color}`}>
                        <GroupIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">{config.label}</h3>
                        <p className="text-xs text-slate-500">
                           Meta Sugerida: {config.ideal}% &bull; Atual: <span className={`${Math.abs(allocationPercent - config.ideal) > 5 ? 'text-amber-500 font-bold' : 'text-emerald-500 font-bold'}`}>{allocationPercent.toFixed(1)}%</span>
                        </p>
                      </div>
                   </div>
                   <div className="text-right hidden sm:block">
                      <p className="text-xs text-slate-500 font-bold uppercase">Total do Grupo</p>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{formatMoney(groupTotalSpent)} / {formatMoney(groupTotalLimit)}</p>
                   </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                   {group.map((budget: any) => {
                      const percentage = budget.limit > 0 ? Math.min(100, Math.round((budget.spent / budget.limit) * 100)) : 0;
                      const isOverLimit = budget.spent > budget.limit && budget.limit > 0;
                      const isEditing = editingCategory === budget.category;

                      return (
                        <div key={budget.category} className={`
                          relative overflow-hidden bg-white dark:bg-slate-900 p-5 rounded-2xl border transition-all hover:shadow-md
                          ${isOverLimit ? 'border-rose-200 dark:border-rose-900/50' : 'border-slate-100 dark:border-slate-800'}
                        `}>
                           {/* Progress Bar Background */}
                           <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-100 dark:bg-slate-800">
                              <div 
                                className={`h-full transition-all duration-1000 ${isOverLimit ? 'bg-rose-500' : config.bar}`} 
                                style={{ width: `${percentage}%` }}
                              ></div>
                           </div>

                           <div className="flex justify-between items-start mb-3">
                              <h4 className="font-bold text-slate-700 dark:text-slate-200 truncate pr-2">{budget.category}</h4>
                              <button 
                                onClick={() => handleEdit(budget.category, budget.limit)}
                                className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                           </div>

                           <div className="flex justify-between items-end">
                              <div>
                                <p className="text-xs text-slate-500 mb-0.5">Gasto</p>
                                <p className={`font-bold ${isOverLimit ? 'text-rose-600' : 'text-slate-800 dark:text-white'}`}>
                                  {formatMoney(budget.spent)}
                                </p>
                              </div>

                              <div className="text-right">
                                <p className="text-xs text-slate-500 mb-0.5">Limite</p>
                                {isEditing ? (
                                  <div className="flex items-center gap-1">
                                    <input 
                                      type="number" 
                                      value={editValue}
                                      onChange={e => setEditValue(e.target.value)}
                                      className="w-20 p-1 text-sm border rounded dark:bg-slate-800 dark:border-slate-700 dark:text-white outline-none focus:border-brand-500"
                                      autoFocus
                                      onBlur={() => handleSave(budget.category)}
                                      onKeyDown={(e) => e.key === 'Enter' && handleSave(budget.category)}
                                    />
                                    <button onClick={() => handleSave(budget.category)} className="text-emerald-500 hover:bg-emerald-50 rounded p-0.5"><Check className="w-4 h-4" /></button>
                                  </div>
                                ) : (
                                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400 cursor-pointer hover:text-brand-500 transition-colors" onClick={() => handleEdit(budget.category, budget.limit)}>
                                    {budget.limit > 0 ? formatMoney(budget.limit) : 'Definir'}
                                  </p>
                                )}
                              </div>
                           </div>
                           
                           {isOverLimit && (
                             <div className="mt-3 flex items-center gap-1 text-[10px] font-bold text-rose-500 bg-rose-50 dark:bg-rose-900/20 px-2 py-1 rounded-lg w-fit">
                               <AlertCircle className="w-3 h-3" /> Excedido em {formatMoney(budget.spent - budget.limit)}
                             </div>
                           )}
                        </div>
                      );
                   })}
                   
                   {/* Empty State for Group */}
                   {group.length === 0 && (
                     <div className="col-span-full p-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-sm">
                       Nenhuma categoria neste grupo. Adicione categorias personalizadas.
                     </div>
                   )}
                </div>
             </div>
           );
        })}
      </div>
    </div>
  );
};

export default Budgets;