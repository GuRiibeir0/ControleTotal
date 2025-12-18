import React, { useState } from 'react';
import { useFinance } from '../services/financeContext';
import { CreditCard, Wallet, Plus, Check, X, Landmark, Banknote, TrendingUp, Activity, Scale } from 'lucide-react';
import { TransactionType } from '../types';

const PRESET_COLORS = [
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#ef4444', // Red
  '#f59e0b', // Amber
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#6366f1', // Indigo
  '#1e293b', // Slate
];

const ACCOUNT_TYPES = [
  { id: 'Conta Corrente', icon: Landmark },
  { id: 'Poupança', icon: Wallet },
  { id: 'Cartão de Crédito', icon: CreditCard },
  { id: 'Dinheiro', icon: Banknote },
  { id: 'Investimento', icon: TrendingUp },
];

const Accounts: React.FC = () => {
  const { accounts, addAccount, isBalanceVisible, addToast, transactions } = useFinance();
  const [showModal, setShowModal] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState('Conta Corrente');
  const [balance, setBalance] = useState('');
  const [color, setColor] = useState('#3b82f6');
  const [limit, setLimit] = useState(''); // Only for Credit Card
  const [dueDay, setDueDay] = useState(''); // Only for Credit Card
  const [closingDay, setClosingDay] = useState(''); // Only for Credit Card

  const resetForm = () => {
      setName('');
      setType('Conta Corrente');
      setBalance('');
      setColor('#3b82f6');
      setLimit('');
      setDueDay('');
      setClosingDay('');
  };

  const handleOpenModal = () => {
      resetForm();
      setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
        addToast('Por favor, insira um nome para a conta.', 'error');
        return;
    }

    const numericBalance = balance ? parseFloat(balance) : 0;
    const numericLimit = limit ? parseFloat(limit) : undefined;
    const numericDueDay = dueDay ? parseInt(dueDay) : undefined;
    const numericClosingDay = closingDay ? parseInt(closingDay) : undefined;

    if (isNaN(numericBalance)) {
        addToast('O valor do saldo é inválido.', 'error');
        return;
    }

    addAccount({
      name,
      type: type as any,
      balance: numericBalance,
      color,
      limit: numericLimit,
      dueDay: numericDueDay,
      closingDay: numericClosingDay
    });
    
    setShowModal(false);
    resetForm();
  };

  const formatValue = (value: number) => {
    if (!isBalanceVisible) return '••••••';
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">Contas e Cartões</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gerencie seus saldos e cartões de crédito</p>
        </div>
        <button 
          onClick={handleOpenModal}
          className="flex items-center gap-2 bg-brand-600 text-white px-5 py-2.5 rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-500/20 transition-all hover:scale-105 active:scale-95"
        >
          <Plus className="w-5 h-5" /> Adicionar Conta
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {accounts.map(account => {
          // --- Calculate Metrics ---
          
          // 1. Total Transactions Count
          const accountTransactions = transactions.filter(t => t.accountId === account.id);
          const txCount = accountTransactions.length;

          // 2. Average Monthly Balance (Approximation based on current month flow)
          const now = new Date();
          const currentMonthTx = accountTransactions.filter(t => {
             const d = new Date(t.date);
             return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
          });

          // Calculate Net Flow for the current month to derive Start Balance
          const monthNetChange = currentMonthTx.reduce((acc, t) => {
              if (t.type === TransactionType.INCOME) return acc + t.amount;
              if (t.type === TransactionType.EXPENSE) return acc - t.amount;
              if (t.type === TransactionType.TRANSFER) {
                  // If destinationAccountId exists, it's outgoing (expense-like for this account)
                  // If not, it's incoming (income-like)
                  // Note: based on financeContext addTransfer logic
                  return t.destinationAccountId ? acc - t.amount : acc + t.amount;
              }
              return acc;
          }, 0);

          // Start Balance = End Balance - Net Change
          const startBalance = account.balance - monthNetChange;
          // Simple Average = (Start + End) / 2
          const avgBalance = (startBalance + account.balance) / 2;

          return (
            <div 
              key={account.id} 
              className="relative rounded-2xl p-6 text-white shadow-xl transition-transform hover:-translate-y-1 overflow-hidden group min-h-[260px] flex flex-col justify-between"
              style={{ 
                background: `linear-gradient(135deg, ${account.color}, ${adjustColor(account.color, -40)})` 
              }}
            >
              {/* Background Pattern */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:scale-110 transition-transform duration-500"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-black opacity-10 rounded-full blur-xl -ml-5 -mb-5"></div>

              <div className="relative z-10 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-widest opacity-80">{account.type}</p>
                    <h3 className="text-xl font-bold mt-1 tracking-wide truncate pr-2">{account.name}</h3>
                  </div>
                  <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                      {account.type === 'Cartão de Crédito' ? <CreditCard className="w-6 h-6" /> : 
                       account.type === 'Dinheiro' ? <Banknote className="w-6 h-6" /> :
                       account.type === 'Investimento' ? <TrendingUp className="w-6 h-6" /> :
                       account.type === 'Poupança' ? <Wallet className="w-6 h-6" /> :
                       <Landmark className="w-6 h-6" />}
                  </div>
                </div>

                <div>
                  <p className="text-sm opacity-80 mb-1">
                      {account.type === 'Cartão de Crédito' ? 'Fatura Atual' : 'Saldo Disponível'}
                  </p>
                  <p className="text-3xl font-bold tracking-tight">
                    {formatValue(account.balance)}
                  </p>
                </div>
              </div>

              {/* Stats Section */}
              <div className="relative z-10 pt-4 mt-auto border-t border-white/20 grid grid-cols-2 gap-2">
                 <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-white/20">
                      <Activity className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase opacity-70 font-bold">Transações</p>
                      <p className="text-sm font-semibold">{txCount}</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-white/20">
                      <Scale className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase opacity-70 font-bold">Saldo Médio</p>
                      <p className="text-sm font-semibold">{formatValue(avgBalance)}</p>
                    </div>
                 </div>
                 
                 {account.type === 'Cartão de Crédito' && account.limit && (
                    <div className="col-span-2 flex justify-between text-xs opacity-70 mt-2 bg-black/20 p-1.5 rounded-lg">
                        <span>Lim: {formatValue(account.limit)}</span>
                        <span>Venc: {account.dueDay}</span>
                    </div>
                 )}
              </div>
            </div>
          );
        })}

        {/* Add New Placeholder Card */}
        <button 
          onClick={handleOpenModal}
          className="min-h-[260px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-slate-400 hover:text-brand-500 hover:border-brand-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group"
        >
          <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center group-hover:bg-brand-100 dark:group-hover:bg-brand-900/30 transition-colors mb-4 group-hover:scale-110 duration-300">
            <Plus className="w-7 h-7" />
          </div>
          <span className="font-semibold text-lg">Nova Conta / Cartão</span>
          <span className="text-sm text-slate-400 mt-1">Adicione bancos, carteiras ou cartões</span>
        </button>
      </div>

      {/* Modal de Criação */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">Cadastrar Nova Conta</h2>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="create-account-form" onSubmit={handleSubmit} className="space-y-6">
                    
                    {/* Nome da Conta */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nome da Conta</label>
                        <input 
                        type="text" 
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all placeholder-slate-400"
                        placeholder="Ex: Nubank, Carteira Principal, Itaú..."
                        required 
                        autoFocus
                        />
                    </div>

                    {/* Tipo de Conta */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Tipo</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {ACCOUNT_TYPES.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setType(t.id)}
                                    className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                                        type === t.id 
                                        ? 'bg-brand-50 border-brand-500 text-brand-700 dark:bg-brand-900/20 dark:border-brand-500 dark:text-brand-300' 
                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    <t.icon className="w-5 h-5" />
                                    <span className="text-xs font-medium text-center">{t.id}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Cor */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-3">Cor de Identificação</label>
                        <div className="flex flex-wrap gap-3">
                            {PRESET_COLORS.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => setColor(c)}
                                    className={`w-8 h-8 rounded-full transition-transform flex items-center justify-center ${
                                        color === c ? 'scale-110 ring-2 ring-offset-2 ring-brand-500 dark:ring-offset-slate-900' : 'hover:scale-110'
                                    }`}
                                    style={{ backgroundColor: c }}
                                >
                                    {color === c && <Check className="w-4 h-4 text-white drop-shadow-md" />}
                                </button>
                            ))}
                            <label className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 transition-all ${
                                !PRESET_COLORS.includes(color) ? 'ring-2 ring-offset-2 ring-brand-500 dark:ring-offset-slate-900' : ''
                            }`}>
                                <input 
                                    type="color" 
                                    value={color}
                                    onChange={e => setColor(e.target.value)}
                                    className="opacity-0 absolute w-0 h-0"
                                />
                                <div 
                                    className="w-full h-full rounded-full flex items-center justify-center overflow-hidden" 
                                    style={{ backgroundColor: !PRESET_COLORS.includes(color) ? color : 'transparent' }}
                                >
                                    {!PRESET_COLORS.includes(color) ? null : <Plus className="w-4 h-4 text-slate-400" />}
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Saldo Inicial e Campos de Cartão */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className={type === 'Cartão de Crédito' ? 'col-span-1' : 'col-span-2'}>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                                {type === 'Cartão de Crédito' ? 'Fatura Atual (Gasto)' : 'Saldo Inicial'}
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-3.5 text-slate-400 font-bold">R$</span>
                                <input 
                                    type="number" 
                                    step="0.01"
                                    value={balance}
                                    onChange={e => setBalance(e.target.value)}
                                    className="w-full p-3 pl-10 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none transition-all placeholder-slate-300 font-medium"
                                    placeholder="0,00"
                                />
                            </div>
                        </div>

                        {type === 'Cartão de Crédito' && (
                            <>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Limite Total</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-3.5 text-slate-400 font-bold">R$</span>
                                        <input 
                                            type="number" 
                                            value={limit}
                                            onChange={e => setLimit(e.target.value)}
                                            className="w-full p-3 pl-10 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none transition-all placeholder-slate-300"
                                            placeholder="Ex: 5000"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Dia Vencimento</label>
                                    <input 
                                        type="number" 
                                        min="1"
                                        max="31"
                                        value={dueDay}
                                        onChange={e => setDueDay(e.target.value)}
                                        className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none transition-all placeholder-slate-300"
                                        placeholder="Dia"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Dia Fechamento</label>
                                    <input 
                                        type="number" 
                                        min="1"
                                        max="31"
                                        value={closingDay}
                                        onChange={e => setClosingDay(e.target.value)}
                                        className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none transition-all placeholder-slate-300"
                                        placeholder="Dia"
                                    />
                                </div>
                            </>
                        )}
                    </div>

                </form>
            </div>

            <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50 dark:bg-slate-800/50">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  className="px-6 py-2.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl transition-colors font-medium"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  form="create-account-form"
                  className="px-8 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-500/20 font-bold transition-transform active:scale-95"
                >
                  Salvar Conta
                </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

// Helper to darken color for gradient
function adjustColor(color: string, amount: number) {
    if (!color) return '#000000';
    return '#' + color.replace(/^#/, '').replace(/../g, color => ('0'+Math.min(255, Math.max(0, parseInt(color, 16) + amount)).toString(16)).substr(-2));
}

export default Accounts;