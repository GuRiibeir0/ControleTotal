import React, { useState } from 'react';
import { useFinance } from '../services/financeContext';
import { 
  Target, 
  Plus, 
  Trophy, 
  Calendar, 
  Trash2, 
  TrendingUp, 
  Plane, 
  Car, 
  Home, 
  GraduationCap, 
  Heart, 
  Star, 
  Smartphone,
  Briefcase,
  AlertCircle,
  Check,
  X,
  Edit2
} from 'lucide-react';
import { Goal } from '../types';

const ICONS = [
  { id: 'star', icon: Star, label: 'Geral' },
  { id: 'home', icon: Home, label: 'Casa' },
  { id: 'car', icon: Car, label: 'Veículo' },
  { id: 'travel', icon: Plane, label: 'Viagem' },
  { id: 'education', icon: GraduationCap, label: 'Estudos' },
  { id: 'emergency', icon: AlertCircle, label: 'Emergência' },
  { id: 'tech', icon: Smartphone, label: 'Eletrônicos' },
  { id: 'wedding', icon: Heart, label: 'Casamento' },
  { id: 'business', icon: Briefcase, label: 'Negócio' },
];

const COLORS = [
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#3b82f6', // Blue
  '#06b6d4', // Cyan
  '#ef4444', // Red
];

const Goals: React.FC = () => {
  const { goals, addGoal, editGoal, deleteGoal, updateGoalAmount, isBalanceVisible, addToast } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState<string | null>(null);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  
  // Goal State
  const [formData, setFormData] = useState({ 
    name: '', 
    targetAmount: '', 
    deadline: '', 
    color: '#8b5cf6',
    icon: 'star'
  });

  // Deposit State
  const [depositAmount, setDepositAmount] = useState('');

  // --- Statistics ---
  const totalSaved = goals.reduce((acc, g) => acc + g.currentAmount, 0);
  const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
  const globalProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  // --- Actions ---

  const handleOpenCreate = () => {
      setEditingGoalId(null);
      setFormData({ name: '', targetAmount: '', deadline: '', color: '#8b5cf6', icon: 'star' });
      setShowModal(true);
  };

  const handleOpenEdit = (goal: Goal) => {
      setEditingGoalId(goal.id);
      setFormData({
          name: goal.name,
          targetAmount: goal.targetAmount.toString(),
          deadline: goal.deadline,
          color: goal.color,
          icon: goal.icon || 'star'
      });
      setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.targetAmount || !formData.deadline) {
        addToast('Preencha todos os campos obrigatórios.', 'error');
        return;
    }

    const goalData = {
      name: formData.name,
      targetAmount: parseFloat(formData.targetAmount),
      deadline: formData.deadline,
      color: formData.color,
      icon: formData.icon
    };

    if (editingGoalId) {
        editGoal(editingGoalId, goalData);
    } else {
        addGoal(goalData);
    }

    setShowModal(false);
  };

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showDepositModal && depositAmount) {
      const val = parseFloat(depositAmount);
      if (val > 0) {
        updateGoalAmount(showDepositModal, val);
        setShowDepositModal(null);
        setDepositAmount('');
      } else {
        addToast('O valor deve ser maior que zero.', 'error');
      }
    }
  };

  const calculateMetrics = (goal: Goal) => {
      const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
      const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);
      
      const today = new Date();
      const deadlineDate = new Date(goal.deadline);
      // Reset time for accurate day calc
      today.setHours(0,0,0,0);
      deadlineDate.setHours(0,0,0,0);

      const diffTime = deadlineDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      // Calculate months roughly for financial planning
      const monthsRemaining = diffDays / 30;

      let monthlySuggestion = 0;
      if (monthsRemaining > 0 && remainingAmount > 0) {
          monthlySuggestion = remainingAmount / monthsRemaining;
      }

      return { progress, remainingAmount, diffDays, monthlySuggestion, isExpired: diffDays < 0 };
  };

  const formatValue = (value: number) => {
    if (!isBalanceVisible) return '••••••';
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getIconComponent = (iconName?: string) => {
      const found = ICONS.find(i => i.id === iconName);
      return found ? found.icon : Star;
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      
      {/* 1. Dashboard Header */}
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
                <Target className="w-8 h-8 text-brand-600" />
                Painel de Sonhos
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
                Transforme planos em realidade com metas claras e acompanhamento.
            </p>
          </div>

          <div className="flex gap-4 w-full lg:w-auto">
             <div className="flex-1 lg:w-48 bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                 <p className="text-xs font-bold text-slate-500 uppercase mb-1">Total Acumulado</p>
                 <p className="text-xl font-bold text-emerald-600">{formatValue(totalSaved)}</p>
             </div>
             <div className="flex-1 lg:w-48 bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                 <p className="text-xs font-bold text-slate-500 uppercase mb-1">Progresso Global</p>
                 <div className="flex items-center gap-2">
                    <p className="text-xl font-bold text-brand-600">{Math.round(globalProgress)}%</p>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex-1">
                        <div className="h-full bg-brand-500 rounded-full transition-all duration-1000" style={{ width: `${globalProgress}%` }}></div>
                    </div>
                 </div>
             </div>
          </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={handleOpenCreate}
          className="flex items-center gap-2 bg-brand-600 text-white px-6 py-3 rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-500/20 transition-all font-bold hover:scale-105 active:scale-95"
        >
          <Plus className="w-5 h-5" /> Novo Objetivo
        </button>
      </div>

      {/* 2. Grid of Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {goals.map(goal => {
          const { progress, remainingAmount, diffDays, monthlySuggestion, isExpired } = calculateMetrics(goal);
          const isCompleted = progress >= 100;
          const GoalIcon = getIconComponent(goal.icon);
          
          return (
            <div key={goal.id} className="group bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-xl transition-all duration-300 flex flex-col h-full relative overflow-hidden">
              
              {/* Header */}
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg transform group-hover:rotate-6 transition-transform"
                    style={{ backgroundColor: goal.color }}
                  >
                    <GoalIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white leading-tight truncate max-w-[150px]">{goal.name}</h3>
                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                        <Calendar className="w-3 h-3" /> 
                        <span>{new Date(goal.deadline).toLocaleDateString('pt-BR')}</span>
                        <span className="mx-1">•</span>
                        <span className={isExpired && !isCompleted ? 'text-rose-500 font-bold' : ''}>
                           {isCompleted ? 'Concluído' : isExpired ? 'Expirado' : diffDays > 30 ? `${Math.floor(diffDays/30)} meses` : `${diffDays} dias`}
                        </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                    <button 
                    onClick={() => handleOpenEdit(goal)}
                    className="text-slate-300 hover:text-brand-600 transition-colors p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                    title="Editar Objetivo"
                    >
                        <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                    onClick={() => deleteGoal(goal.id)}
                    className="text-slate-300 hover:text-rose-500 transition-colors p-2 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl"
                    title="Excluir Objetivo"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
              </div>

              {/* Main Values */}
              <div className="space-y-4 mb-6 relative z-10">
                 <div>
                    <div className="flex justify-between items-baseline mb-1">
                         <span className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
                            {formatValue(goal.currentAmount)}
                         </span>
                         <span className="text-sm font-medium text-slate-400">
                            de {formatValue(goal.targetAmount)}
                         </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700/50">
                        <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
                        style={{ width: `${progress}%`, backgroundColor: goal.color }}
                        >
                            <div className="absolute inset-0 bg-white/30 animate-[shimmer_2s_infinite]"></div>
                        </div>
                    </div>
                    <div className="flex justify-between mt-2 text-xs font-semibold">
                        <span style={{ color: goal.color }}>{progress}% Concluído</span>
                        <span className="text-slate-400">Faltam {formatValue(remainingAmount)}</span>
                    </div>
                 </div>

                 {/* Smart Insights / Calculation */}
                 {!isCompleted && !isExpired && (
                     <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-3">
                        <div className="p-2 bg-white dark:bg-slate-800 rounded-lg text-emerald-500 shadow-sm">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-[10px] uppercase font-bold text-slate-400">Esforço Mensal Sugerido</p>
                            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                {monthlySuggestion > 0 ? `Economizar ${formatValue(monthlySuggestion)} / mês` : 'Quase lá!'}
                            </p>
                        </div>
                     </div>
                 )}
                 {isCompleted && (
                     <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-xl border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-3 text-emerald-700 dark:text-emerald-400">
                         <Trophy className="w-5 h-5" />
                         <span className="font-bold text-sm">Objetivo Conquistado! Parabéns!</span>
                     </div>
                 )}
                 {isExpired && !isCompleted && (
                    <div className="bg-rose-50 dark:bg-rose-900/20 p-3 rounded-xl border border-rose-100 dark:border-rose-900/30 flex items-center gap-3 text-rose-700 dark:text-rose-400">
                        <AlertCircle className="w-5 h-5" />
                        <span className="font-bold text-sm">Prazo expirado. Ajuste a data.</span>
                    </div>
                 )}
              </div>

              {/* Action */}
              <div className="mt-auto relative z-10">
                  <button 
                    onClick={() => setShowDepositModal(goal.id)}
                    disabled={isCompleted}
                    className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                        isCompleted 
                        ? 'bg-slate-100 text-slate-400 cursor-default dark:bg-slate-800 dark:text-slate-600' 
                        : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/20 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200'
                    }`}
                  >
                    {isCompleted ? <Check className="w-5 h-5" /> : <Plus className="w-4 h-4" />}
                    {isCompleted ? 'Finalizado' : 'Adicionar Valor'}
                  </button>
              </div>

              {/* Decorative Background Blur */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-transparent to-white/50 dark:to-white/5 rounded-full blur-3xl pointer-events-none" style={{ backgroundColor: `${goal.color}20` }}></div>
            </div>
          );
        })}

        {/* Empty State */}
        {goals.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
             <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6 animate-bounce">
                <Target className="w-10 h-10 text-brand-500" />
             </div>
             <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Nenhum objetivo traçado</h3>
             <p className="text-slate-500 max-w-md text-center mb-8">
                 Definir objetivos aumenta em 80% suas chances de economizar. Comece criando uma meta para sua próxima grande conquista.
             </p>
             <button 
                onClick={handleOpenCreate}
                className="bg-brand-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:bg-brand-700 transition-colors"
             >
                 Criar Meu Primeiro Objetivo
             </button>
          </div>
        )}
      </div>

      {/* --- CREATE/EDIT MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/30">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                        {editingGoalId ? 'Editar Objetivo' : 'Novo Objetivo'}
                    </h2>
                    <p className="text-slate-500 text-sm">Defina claramente o que você quer conquistar.</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-500">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="p-8 overflow-y-auto custom-scrollbar">
              <form id="goal-form" onSubmit={handleSubmit} className="space-y-8">
                
                {/* 1. Icon Selection */}
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-3">Escolha um ícone</label>
                    <div className="flex flex-wrap gap-3">
                        {ICONS.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setFormData({...formData, icon: item.id})}
                                className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all w-24 ${
                                    formData.icon === item.id 
                                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600' 
                                    : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-400 hover:border-brand-200'
                                }`}
                            >
                                <item.icon className="w-6 h-6" />
                                <span className="text-[10px] font-bold">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Name */}
                    <div className="col-span-2">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nome da Meta</label>
                        <input 
                        type="text" 
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none text-lg font-medium placeholder-slate-300"
                        placeholder="Ex: Viagem para Europa, Carro Novo..."
                        required 
                        autoFocus
                        />
                    </div>

                    {/* Amount */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Quanto você precisa?</label>
                        <div className="relative">
                            <span className="absolute left-4 top-4 text-slate-400 font-bold text-lg">R$</span>
                            <input 
                                type="number" 
                                value={formData.targetAmount}
                                onChange={e => setFormData({...formData, targetAmount: e.target.value})}
                                className="w-full p-4 pl-12 border rounded-xl dark:bg-slate-800 dark:border-slate-700 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none text-lg font-bold"
                                placeholder="0.00"
                                required
                            />
                        </div>
                    </div>

                    {/* Deadline */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Data Limite</label>
                        <div className="relative">
                             <Calendar className="absolute left-4 top-4 text-slate-400" />
                             <input 
                                type="date" 
                                value={formData.deadline}
                                onChange={e => setFormData({...formData, deadline: e.target.value})}
                                className="w-full p-4 pl-12 border rounded-xl dark:bg-slate-800 dark:border-slate-700 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none text-lg font-medium"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* Color Selection */}
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-3">Cor de Destaque</label>
                    <div className="flex gap-4 flex-wrap">
                        {COLORS.map(color => (
                            <button
                                key={color}
                                type="button"
                                onClick={() => setFormData({...formData, color})}
                                style={{ backgroundColor: color }}
                                className={`w-10 h-10 rounded-full transition-transform ${
                                    formData.color === color ? 'scale-110 ring-4 ring-offset-2 ring-slate-200 dark:ring-slate-700' : 'hover:scale-110'
                                }`}
                            />
                        ))}
                    </div>
                </div>

              </form>
            </div>

            <div className="p-8 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50/50 dark:bg-slate-800/30">
                <button 
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 rounded-xl font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                    Cancelar
                </button>
                <button 
                  type="submit"
                  form="goal-form"
                  className="px-8 py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 shadow-lg shadow-brand-500/20 transition-transform active:scale-95"
                >
                    {editingGoalId ? 'Salvar Alterações' : 'Criar Objetivo'}
                </button>
            </div>
          </div>
        </div>
      )}

      {/* --- DEPOSIT MODAL --- */}
      {showDepositModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
             <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-sm shadow-2xl p-6">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Adicionar Economia</h3>
                <p className="text-slate-500 text-sm mb-6">Quanto você quer depositar neste objetivo hoje?</p>
                
                <form onSubmit={handleDeposit}>
                    <div className="relative mb-6">
                        <span className="absolute left-4 top-3.5 text-slate-400 font-bold text-xl">R$</span>
                        <input 
                            type="number" 
                            value={depositAmount}
                            onChange={e => setDepositAmount(e.target.value)}
                            className="w-full p-3 pl-12 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-500 rounded-xl outline-none text-2xl font-bold text-slate-800 dark:text-white"
                            placeholder="0.00"
                            autoFocus
                        />
                    </div>
                    
                    <div className="flex gap-3">
                        <button 
                            type="button"
                            onClick={() => setShowDepositModal(null)}
                            className="flex-1 py-3 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit"
                            className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-500/20 transition-colors"
                        >
                            Confirmar
                        </button>
                    </div>
                </form>
             </div>
          </div>
      )}

    </div>
  );
};

export default Goals;