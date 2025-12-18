import React, { useState, useMemo } from 'react';
import { useFinance } from '../services/financeContext';
import { TransactionType } from '../types';
import { 
  Trash2, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Edit2, 
  Copy, 
  Plus, 
  ChevronDown, 
  ChevronUp, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Tag, 
  Wallet,
  Calendar,
  ArrowUpCircle,
  ArrowDownCircle,
  ArrowRightCircle,
  ListFilter,
  DollarSign,
  Paperclip,
  Repeat,
  SlidersHorizontal
} from 'lucide-react';
import TransactionModal from './TransactionModal';

const Transactions: React.FC = () => {
  const { transactions, deleteTransaction, duplicateTransaction, getAccountName, isBalanceVisible } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  
  // --- STATE DE FILTROS ---
  const [showFilters, setShowFilters] = useState(false);
  const [searchText, setSearchText] = useState('');
  
  // Categorização
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterAccount, setFilterAccount] = useState<string>('all');
  
  // Data
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  // Valores e Detalhes
  const [filterMinAmount, setFilterMinAmount] = useState('');
  const [filterMaxAmount, setFilterMaxAmount] = useState('');
  const [filterRecurring, setFilterRecurring] = useState(false);
  const [filterAttachment, setFilterAttachment] = useState(false);
  
  // --- STATE DE ORDENAÇÃO E PAGINAÇÃO ---
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // --- HANDLERS ---
  const handleEdit = (transaction: any) => {
      setEditData(transaction);
      setShowModal(true);
  };

  const handleSort = (key: string) => {
      let direction: 'asc' | 'desc' = 'asc';
      if (sortConfig.key === key && sortConfig.direction === 'asc') {
          direction = 'desc';
      }
      setSortConfig({ key, direction });
  };

  const clearFilters = () => {
      setSearchText('');
      setFilterType('all');
      setFilterCategory('all');
      setFilterAccount('all');
      setDateRange({ start: '', end: '' });
      setFilterMinAmount('');
      setFilterMaxAmount('');
      setFilterRecurring(false);
      setFilterAttachment(false);
      setCurrentPage(1);
  };

  // --- FILTRAGEM E ORDENAÇÃO ---
  const processedData = useMemo(() => {
    let data = [...transactions];

    // 1. Filtros
    data = data.filter(t => {
        // Texto
        const matchText = searchText === '' || 
                          t.description.toLowerCase().includes(searchText.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchText.toLowerCase());
        
        // Categorização
        const matchType = filterType === 'all' || t.type === filterType;
        const matchCat = filterCategory === 'all' || t.category === filterCategory;
        const matchAcc = filterAccount === 'all' || t.accountId === filterAccount;

        // Data
        const matchDateStart = dateRange.start === '' || t.date >= dateRange.start;
        const matchDateEnd = dateRange.end === '' || t.date <= dateRange.end;

        // Valores
        const val = t.amount;
        const min = filterMinAmount ? parseFloat(filterMinAmount) : 0;
        const max = filterMaxAmount ? parseFloat(filterMaxAmount) : Infinity;
        const matchAmount = val >= min && val <= max;

        // Detalhes
        const matchRecurring = !filterRecurring || t.isRecurring;
        const matchAttachment = !filterAttachment || !!t.attachment;

        return matchText && matchType && matchCat && matchAcc && matchDateStart && matchDateEnd && matchAmount && matchRecurring && matchAttachment;
    });

    // 2. Ordenação
    data.sort((a, b) => {
        let aValue: any = a[sortConfig.key as keyof typeof a];
        let bValue: any = b[sortConfig.key as keyof typeof b];

        if (sortConfig.key === 'accountId') { 
            aValue = getAccountName(a.accountId).toLowerCase();
            bValue = getAccountName(b.accountId).toLowerCase();
        } else if (sortConfig.key === 'amount') { 
             aValue = a.amount;
             bValue = b.amount;
        } else if (typeof aValue === 'string') {
            aValue = aValue.toLowerCase();
            bValue = bValue.toLowerCase();
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    return data;
  }, [transactions, searchText, filterType, filterCategory, filterAccount, dateRange, filterMinAmount, filterMaxAmount, filterRecurring, filterAttachment, sortConfig, getAccountName]);

  // Paginação
  const totalPages = Math.ceil(processedData.length / itemsPerPage);
  const paginatedTransactions = processedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Helpers de UI
  const uniqueCategories = Array.from(new Set(transactions.map(t => t.category))).sort();
  const uniqueAccounts = Array.from(new Set(transactions.map(t => t.accountId)));
  
  const activeFiltersCount = [
      searchText, 
      filterType !== 'all', 
      filterCategory !== 'all', 
      filterAccount !== 'all',
      dateRange.start,
      dateRange.end,
      filterMinAmount,
      filterMaxAmount,
      filterRecurring,
      filterAttachment
  ].filter(Boolean).length;

  const formatValue = (value: number) => {
    if (!isBalanceVisible) return '••••••';
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getSortIcon = (key: string) => {
      if (sortConfig.key !== key) return <ArrowUpDown className="w-3 h-3 text-slate-300" />;
      return sortConfig.direction === 'asc' 
        ? <ChevronUp className="w-3 h-3 text-brand-600" /> 
        : <ChevronDown className="w-3 h-3 text-brand-600" />;
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">Transações</h1>
           <p className="text-slate-500 dark:text-slate-400 mt-1">Histórico completo de suas movimentações</p>
        </div>
        <button 
          onClick={() => { setEditData(null); setShowModal(true); }}
          className="flex items-center gap-2 bg-brand-600 text-white px-5 py-2.5 rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-500/20 transition-all font-bold hover:scale-105 active:scale-95"
        >
          <Plus className="w-5 h-5" /> Nova Transação
        </button>
      </div>

      {/* Barra de Ferramentas Principal */}
      <div className="space-y-4">
        
        {/* Linha de Busca e Toggle */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-3 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center gap-3">
            
            {/* Campo de Busca */}
            <div className="flex-1 w-full relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand-500 transition-colors" />
                <input 
                    type="text" 
                    placeholder="Buscar por descrição, valor ou nota..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 bg-slate-50 dark:bg-slate-800 border border-transparent dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-brand-500 outline-none text-sm text-slate-700 dark:text-white placeholder-slate-400 transition-all"
                />
                {searchText && (
                    <button onClick={() => setSearchText('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>
            
            <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 hidden md:block"></div>

            {/* Ações Rápidas */}
            <div className="flex gap-2 w-full md:w-auto">
                <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold transition-all border ${
                        showFilters || activeFiltersCount > 0 
                        ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-900/20 dark:border-brand-800 dark:text-brand-300' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                    }`}
                >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span className="whitespace-nowrap">Filtros</span>
                    {activeFiltersCount > 0 && (
                        <span className="bg-brand-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold shadow-sm">
                            {activeFiltersCount}
                        </span>
                    )}
                    {showFilters ? <ChevronUp className="w-4 h-4 ml-1 opacity-50" /> : <ChevronDown className="w-4 h-4 ml-1 opacity-50" />}
                </button>
            </div>
        </div>

        {/* PAINEL DE FILTROS AVANÇADOS (Expandido) */}
        {showFilters && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in slide-in-from-top-4 fade-in duration-300">
                {/* Header do Painel */}
                <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/30">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <Filter className="w-4 h-4" /> Refinar Resultados
                    </h3>
                    <button 
                        onClick={clearFilters}
                        className="text-xs font-bold text-rose-500 hover:text-rose-700 flex items-center gap-1.5 px-3 py-1.5 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
                    >
                        <Trash2 className="w-3.5 h-3.5" /> Limpar Filtros
                    </button>
                </div>

                <div className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
                    
                    {/* Seção 1: Período */}
                    <div className="space-y-4 lg:col-span-1">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Período</label>
                        <div className="flex flex-col gap-3">
                            <div className="grid grid-cols-2 gap-2">
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="text-[10px] font-bold text-slate-400">DE</span>
                                    </div>
                                    <input 
                                        type="date"
                                        className="w-full pl-8 pr-2 py-2.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-shadow"
                                        value={dateRange.start}
                                        onChange={(e) => setDateRange({...dateRange, start: e.target.value})} 
                                    />
                                </div>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="text-[10px] font-bold text-slate-400">ATÉ</span>
                                    </div>
                                    <input 
                                        type="date"
                                        className="w-full pl-8 pr-2 py-2.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-shadow"
                                        value={dateRange.end}
                                        min={dateRange.start}
                                        onChange={(e) => setDateRange({...dateRange, end: e.target.value})} 
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Seção 2: Categorização */}
                    <div className="space-y-4 lg:col-span-2">
                         <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Categorização</label>
                         <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="relative">
                                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <select 
                                    className="w-full pl-10 pr-8 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none appearance-none cursor-pointer transition-shadow"
                                    value={filterType}
                                    onChange={(e) => setFilterType(e.target.value as any)}
                                >
                                    <option value="all">Todos os Tipos</option>
                                    <option value={TransactionType.INCOME}>Receitas</option>
                                    <option value={TransactionType.EXPENSE}>Despesas</option>
                                    <option value={TransactionType.TRANSFER}>Transferências</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                            </div>

                            <div className="relative">
                                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <select 
                                    className="w-full pl-10 pr-8 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none appearance-none cursor-pointer transition-shadow"
                                    value={filterCategory}
                                    onChange={(e) => setFilterCategory(e.target.value)}
                                >
                                    <option value="all">Todas as Categorias</option>
                                    {uniqueCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                            </div>

                            <div className="relative">
                                <Wallet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <select 
                                    className="w-full pl-10 pr-8 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none appearance-none cursor-pointer transition-shadow"
                                    value={filterAccount}
                                    onChange={(e) => setFilterAccount(e.target.value)}
                                >
                                    <option value="all">Todas as Contas</option>
                                    {uniqueAccounts.map(id => <option key={id} value={id}>{getAccountName(id)}</option>)}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                            </div>
                         </div>
                    </div>

                    {/* Seção 3: Valores e Detalhes */}
                    <div className="space-y-4 lg:col-span-1">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Valores e Detalhes</label>
                        <div className="flex gap-2">
                             <div className="relative flex-1">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">Min</span>
                                <input 
                                    type="number"
                                    placeholder="0,00"
                                    className="w-full pl-10 pr-2 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-shadow"
                                    value={filterMinAmount}
                                    onChange={(e) => setFilterMinAmount(e.target.value)}
                                />
                             </div>
                             <div className="relative flex-1">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">Max</span>
                                <input 
                                    type="number"
                                    placeholder="∞"
                                    className="w-full pl-10 pr-2 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-shadow"
                                    value={filterMaxAmount}
                                    onChange={(e) => setFilterMaxAmount(e.target.value)}
                                />
                             </div>
                        </div>
                        <div className="flex gap-2">
                             <button 
                                onClick={() => setFilterRecurring(!filterRecurring)}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition-all ${filterRecurring ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-900/30 dark:border-brand-700 dark:text-brand-300' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'}`}
                             >
                                <Repeat className="w-3.5 h-3.5" /> Recorrentes
                             </button>
                             <button 
                                onClick={() => setFilterAttachment(!filterAttachment)}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition-all ${filterAttachment ? 'bg-brand-50 border-brand-200 text-brand-700 dark:bg-brand-900/30 dark:border-brand-700 dark:text-brand-300' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'}`}
                             >
                                <Paperclip className="w-3.5 h-3.5" /> Com Anexo
                             </button>
                        </div>
                    </div>

                </div>
                
                {/* Rodapé do Painel (Chips de Filtros Ativos) */}
                {activeFiltersCount > 0 && (
                     <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2 items-center">
                         <span className="text-xs font-bold text-slate-400 uppercase mr-2">Filtros Ativos:</span>
                         
                         {filterType !== 'all' && (
                             <FilterChip label={filterType === 'income' ? 'Receitas' : filterType === 'expense' ? 'Despesas' : 'Transferências'} onRemove={() => setFilterType('all')} />
                         )}
                         {filterCategory !== 'all' && (
                             <FilterChip label={`Cat: ${filterCategory}`} onRemove={() => setFilterCategory('all')} />
                         )}
                         {filterAccount !== 'all' && (
                             <FilterChip label={`Conta: ${getAccountName(filterAccount)}`} onRemove={() => setFilterAccount('all')} />
                         )}
                         {(dateRange.start || dateRange.end) && (
                             <FilterChip label={`Data: ${dateRange.start || '...'} até ${dateRange.end || '...'}`} onRemove={() => setDateRange({start: '', end: ''})} />
                         )}
                         {(filterMinAmount || filterMaxAmount) && (
                             <FilterChip label={`Valor: ${filterMinAmount || '0'} - ${filterMaxAmount || '∞'}`} onRemove={() => { setFilterMinAmount(''); setFilterMaxAmount(''); }} />
                         )}
                         {filterRecurring && <FilterChip label="Apenas Recorrentes" onRemove={() => setFilterRecurring(false)} />}
                         {filterAttachment && <FilterChip label="Com Anexo" onRemove={() => setFilterAttachment(false)} />}
                     </div>
                )}
            </div>
        )}
      </div>

      {/* Tabela de Resultados */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden mt-6">
          <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                  <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-800">
                          <th className="p-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors w-[140px]" onClick={() => handleSort('date')}>
                              <div className="flex items-center gap-1">Data {getSortIcon('date')}</div>
                          </th>
                          <th className="p-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" onClick={() => handleSort('description')}>
                              <div className="flex items-center gap-1">Descrição {getSortIcon('description')}</div>
                          </th>
                          <th className="p-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors hidden sm:table-cell" onClick={() => handleSort('category')}>
                              <div className="flex items-center gap-1">Categoria {getSortIcon('category')}</div>
                          </th>
                          <th className="p-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors hidden md:table-cell" onClick={() => handleSort('accountId')}>
                              <div className="flex items-center gap-1">Conta {getSortIcon('accountId')}</div>
                          </th>
                          <th className="p-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-right" onClick={() => handleSort('amount')}>
                              <div className="flex items-center justify-end gap-1">Valor {getSortIcon('amount')}</div>
                          </th>
                          <th className="p-4 text-center w-[120px]">Ações</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {paginatedTransactions.map((t) => (
                          <tr key={t.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                              <td className="p-4 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                  <div className="font-medium">{new Date(t.date).toLocaleDateString('pt-BR')}</div>
                                  {t.isRecurring && <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded border border-indigo-100 dark:bg-indigo-900/20 dark:border-indigo-900/30 dark:text-indigo-300 inline-flex items-center gap-1 mt-1"><Repeat className="w-3 h-3"/> Fixo</span>}
                              </td>
                              <td className="p-4">
                                  <div className="font-medium text-slate-800 dark:text-white flex items-center gap-2">
                                    {t.type === TransactionType.INCOME && <ArrowUpCircle className="w-4 h-4 text-emerald-500 shrink-0" />}
                                    {t.type === TransactionType.EXPENSE && <ArrowDownCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                                    {t.type === TransactionType.TRANSFER && <ArrowRightCircle className="w-4 h-4 text-blue-500 shrink-0" />}
                                    <span className="truncate max-w-[150px] sm:max-w-none">{t.description}</span>
                                    {t.attachment && <Paperclip className="w-3 h-3 text-slate-400" />}
                                  </div>
                              </td>
                              <td className="p-4 hidden sm:table-cell">
                                  <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                      {t.category}
                                  </span>
                              </td>
                              <td className="p-4 hidden md:table-cell text-sm text-slate-500 dark:text-slate-400">
                                  {getAccountName(t.accountId)}
                              </td>
                              <td className="p-4 text-right">
                                  <span className={`font-bold ${
                                      t.type === TransactionType.INCOME ? 'text-emerald-600 dark:text-emerald-400' : 
                                      t.type === TransactionType.EXPENSE ? 'text-slate-800 dark:text-white' : 'text-blue-500'
                                  }`}>
                                      {t.type === TransactionType.EXPENSE ? '-' : t.type === TransactionType.INCOME ? '+' : ''}{formatValue(t.amount)}
                                  </span>
                              </td>
                              <td className="p-4">
                                  <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button 
                                        onClick={() => handleEdit(t)} 
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
                                        title="Editar"
                                      >
                                          <Edit2 className="w-4 h-4" />
                                      </button>
                                      <button 
                                        onClick={() => duplicateTransaction(t.id)} 
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                        title="Duplicar"
                                      >
                                          <Copy className="w-4 h-4" />
                                      </button>
                                      <button 
                                        onClick={() => deleteTransaction(t.id)} 
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                                        title="Excluir"
                                      >
                                          <Trash2 className="w-4 h-4" />
                                      </button>
                                  </div>
                              </td>
                          </tr>
                      ))}
                      {paginatedTransactions.length === 0 && (
                          <tr>
                              <td colSpan={6} className="p-12 text-center">
                                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                                      <Search className="w-8 h-8" />
                                  </div>
                                  <p className="text-slate-600 dark:text-slate-300 font-medium">Nenhuma transação encontrada</p>
                                  <p className="text-sm text-slate-400 mt-1">Tente ajustar seus filtros ou adicione um novo registro.</p>
                              </td>
                          </tr>
                      )}
                  </tbody>
              </table>
          </div>

          {/* Paginação */}
          {totalPages > 1 && (
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/30">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                      Página {currentPage} de {totalPages}
                  </span>
                  <div className="flex gap-2">
                      <button 
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="p-2 rounded-lg hover:bg-white dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                          <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-lg hover:bg-white dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                          <ChevronRight className="w-4 h-4" />
                      </button>
                  </div>
              </div>
          )}
      </div>

      {showModal && (
          <TransactionModal 
            onClose={() => setShowModal(false)} 
            initialData={editData} 
          />
      )}
    </div>
  );
};

const FilterChip = ({ label, onRemove }: { label: string, onRemove: () => void }) => (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-900/30 dark:text-brand-300 dark:border-brand-800 shadow-sm animate-in fade-in zoom-in-95">
        {label}
        <button onClick={onRemove} className="hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/50 rounded-full p-0.5 transition-colors">
            <X className="w-3 h-3" />
        </button>
    </span>
);

export default Transactions;