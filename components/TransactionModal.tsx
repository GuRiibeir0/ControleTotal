import React, { useState, useEffect } from 'react';
import { X, Upload, Calendar, DollarSign, Tag, CreditCard, AlignLeft, Repeat, ArrowRight, CheckCircle, Plus, List } from 'lucide-react';
import { useFinance } from '../services/financeContext';
import { Transaction, TransactionType, CategoryType } from '../types';

interface TransactionModalProps {
  onClose: () => void;
  initialData?: Transaction;
  initialType?: 'income' | 'expense' | 'transfer';
}

const TransactionModal: React.FC<TransactionModalProps> = ({ onClose, initialData, initialType }) => {
  const { addTransaction, accounts, addTransfer, userProfile, duplicateTransaction, deleteTransaction, addToast, categories, addCategory } = useFinance();
  
  // Determine default type
  const getDefaultType = () => {
    if (initialData) return initialData.type;
    if (initialType) return initialType === 'transfer' ? TransactionType.TRANSFER : initialType === 'income' ? TransactionType.INCOME : TransactionType.EXPENSE;
    return TransactionType.EXPENSE;
  };

  const [type, setType] = useState<TransactionType>(getDefaultType());
  const [description, setDescription] = useState(initialData?.description || '');
  const [amount, setAmount] = useState(initialData?.amount.toString() || '');
  const [category, setCategory] = useState<string>(initialData?.category || CategoryType.OTHER);
  const [accountId, setAccountId] = useState(initialData?.accountId || accounts[0]?.id || '');
  const [destinationAccountId, setDestinationAccountId] = useState(initialData?.destinationAccountId || '');
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [isRecurring, setIsRecurring] = useState(initialData?.isRecurring || false);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  
  // Attachments (mock)
  const [fileName, setFileName] = useState<string | null>(initialData?.attachment ? 'Comprovante.pdf' : null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    
    if (!val || val <= 0) {
        addToast('Insira um valor válido', 'error');
        return;
    }

    if (type === TransactionType.TRANSFER) {
        if (!destinationAccountId || destinationAccountId === accountId) {
            addToast('Selecione uma conta de destino válida', 'error');
            return;
        }
        addTransfer(accountId, destinationAccountId, val, date);
    } else {
        // Handle Custom Category addition on the fly
        if (isCustomCategory && category.trim()) {
           addCategory(category.trim());
        }

        if (initialData) {
            // Edit logic would go here (usually delete old + add new for simple implementation, or specific update function)
             addToast('Edição não suportada diretamente nesta versão demo. Crie uma nova transação.', 'info');
        } else {
            addTransaction({
                date,
                description,
                amount: val,
                type,
                category: type === TransactionType.INCOME ? CategoryType.OTHER : category,
                accountId,
                isRecurring,
                attachment: fileName || undefined
            });
        }
    }
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          setFileName(e.target.files[0].name);
      }
  };

  const toggleCategoryMode = () => {
    setIsCustomCategory(!isCustomCategory);
    setCategory(''); // Clear input when switching
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">
            {initialData ? 'Editar Transação' : 'Nova Movimentação'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
           <form id="transaction-form" onSubmit={handleSubmit} className="space-y-6">
              
              {/* Type Switcher */}
              <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  {[
                      { id: TransactionType.EXPENSE, label: 'Despesa', color: 'text-rose-600 bg-white dark:bg-slate-700 shadow-sm' },
                      { id: TransactionType.INCOME, label: 'Receita', color: 'text-emerald-600 bg-white dark:bg-slate-700 shadow-sm' },
                      { id: TransactionType.TRANSFER, label: 'Transf.', color: 'text-blue-600 bg-white dark:bg-slate-700 shadow-sm' }
                  ].map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setType(t.id)}
                        className={`py-2 rounded-lg text-sm font-semibold transition-all ${type === t.id ? t.color : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                      >
                          {t.label}
                      </button>
                  ))}
              </div>

              {/* Amount */}
              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Valor</label>
                  <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-lg">{userProfile.currency === 'USD' ? '$' : 'R$'}</span>
                      <input 
                        type="number" 
                        step="0.01"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        className="w-full p-4 pl-12 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 rounded-xl outline-none text-2xl font-bold text-slate-800 dark:text-white transition-all placeholder-slate-300 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                        placeholder="0,00"
                        autoFocus
                        required
                      />
                  </div>
              </div>

              {/* Description */}
              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Descrição</label>
                  <div className="relative">
                      <AlignLeft className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                      <input 
                        type="text" 
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        className="w-full p-3 pl-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition-all dark:text-white"
                        placeholder="Ex: Supermercado, Salário..."
                        required
                      />
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                  {/* Category (Hidden for Transfer) */}
                  {type !== TransactionType.TRANSFER && (
                    <div className="col-span-2 sm:col-span-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Categoria</label>
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Tag className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                                {isCustomCategory ? (
                                    <input 
                                        type="text"
                                        value={category}
                                        onChange={e => setCategory(e.target.value)}
                                        className="w-full p-3 pl-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none dark:text-white text-sm"
                                        placeholder="Nova categoria..."
                                    />
                                ) : (
                                    <select 
                                        value={category}
                                        onChange={e => setCategory(e.target.value)}
                                        className="w-full p-3 pl-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none appearance-none dark:text-white text-sm"
                                    >
                                        {categories.map(c => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <button 
                                type="button" 
                                onClick={toggleCategoryMode}
                                className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                                title={isCustomCategory ? "Selecionar da lista" : "Criar nova categoria"}
                            >
                                {isCustomCategory ? <List className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                  )}

                  {/* Date */}
                  <div className={type === TransactionType.TRANSFER ? "col-span-2" : "col-span-2 sm:col-span-1"}>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Data</label>
                      <div className="relative">
                          <Calendar className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                          <input 
                            type="date" 
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            className="w-full p-3 pl-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none dark:text-white text-sm"
                            required
                          />
                      </div>
                  </div>
              </div>

              {/* Accounts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{type === TransactionType.TRANSFER ? 'Conta Origem' : 'Conta'}</label>
                      <div className="relative">
                          <CreditCard className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                          <select 
                              value={accountId}
                              onChange={e => setAccountId(e.target.value)}
                              className="w-full p-3 pl-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none appearance-none dark:text-white text-sm"
                          >
                              {accounts.map(acc => (
                                  <option key={acc.id} value={acc.id}>{acc.name}</option>
                              ))}
                          </select>
                      </div>
                  </div>

                  {type === TransactionType.TRANSFER && (
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Conta Destino</label>
                        <div className="relative">
                            <ArrowRight className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                            <select 
                                value={destinationAccountId}
                                onChange={e => setDestinationAccountId(e.target.value)}
                                className="w-full p-3 pl-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none appearance-none dark:text-white text-sm"
                            >
                                <option value="">Selecione...</option>
                                {accounts.filter(a => a.id !== accountId).map(acc => (
                                    <option key={acc.id} value={acc.id}>{acc.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                  )}
              </div>

              {/* Extras */}
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <label className="flex items-center gap-2 p-3 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex-1">
                      <input 
                        type="checkbox" 
                        checked={isRecurring}
                        onChange={e => setIsRecurring(e.target.checked)}
                        className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500"
                      />
                      <Repeat className="w-4 h-4 text-slate-500" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Recorrente mensal</span>
                  </label>

                  <label className="flex items-center gap-2 p-3 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex-1 relative overflow-hidden">
                      <input type="file" className="hidden" onChange={handleFileChange} accept="image/*,.pdf" />
                      <Upload className="w-4 h-4 text-slate-500" />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
                          {fileName ? fileName : 'Anexar comprovante'}
                      </span>
                      {fileName && <CheckCircle className="w-4 h-4 text-emerald-500 ml-auto" />}
                  </label>
              </div>

           </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 bg-slate-50 dark:bg-slate-800/50 rounded-b-2xl">
            <button 
              type="button" 
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl font-medium text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
            >
                Cancelar
            </button>
            <button 
              type="submit" 
              form="transaction-form"
              className={`px-8 py-2.5 rounded-xl font-bold text-white shadow-lg transition-transform hover:scale-[1.02] ${
                  type === TransactionType.EXPENSE ? 'bg-rose-600 shadow-rose-500/20' : 
                  type === TransactionType.INCOME ? 'bg-emerald-600 shadow-emerald-500/20' : 
                  'bg-blue-600 shadow-blue-500/20'
              }`}
            >
                Confirmar
            </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionModal;