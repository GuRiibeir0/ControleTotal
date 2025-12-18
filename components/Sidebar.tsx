import React from 'react';
import { useFinance } from '../services/financeContext';
import { 
  LayoutDashboard, 
  Receipt, 
  CreditCard, 
  Target, 
  PieChart, 
  Settings,
  LogOut,
  X,
  Wallet,
  Plus,
  Scale,
  Lock
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onLock?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, setIsOpen, onLock }) => {
  const { alerts } = useFinance();
  const unreadAlerts = alerts.filter(a => !a.isRead && a.type === 'danger').length;

  const menuItems = [
    { id: 'dashboard', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'transactions', label: 'Lançamentos', icon: Receipt },
    { id: 'accounts', label: 'Contas', icon: CreditCard },
    { id: 'budgets', label: 'Orçamentos', icon: Scale },
    { id: 'goals', label: 'Objetivos', icon: Target },
    { id: 'reports', label: 'Relatórios', icon: PieChart },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`
        fixed top-0 left-0 z-50 h-screen w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static shadow-xl md:shadow-none flex flex-col
      `}>
        {/* Header */}
        <div className="h-20 flex items-center justify-between px-8">
          <div className="flex items-center gap-3 text-brand-600 dark:text-brand-500 font-bold text-2xl">
            <div className="p-2 bg-brand-100 dark:bg-brand-900/30 rounded-xl">
              <Wallet className="w-6 h-6" />
            </div>
            <span>FinFlow</span>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="md:hidden text-slate-500"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Action Button */}
        <div className="px-6 mb-6">
          <button 
            onClick={() => {
              setActiveTab('transactions');
              setIsOpen(false);
            }}
            className="group w-full bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white p-4 rounded-2xl shadow-lg shadow-brand-500/25 hover:shadow-brand-500/40 transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-[0.98] flex items-center justify-center gap-3 font-semibold border border-white/10"
          >
            <div className="bg-white/20 p-1 rounded-lg group-hover:bg-white/30 transition-colors">
               <Plus className="w-5 h-5 text-white" strokeWidth={3} />
            </div>
            <span>Novo Lançamento</span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsOpen(false);
              }}
              className={`
                w-full flex items-center gap-4 px-6 py-3.5 rounded-2xl text-sm font-medium transition-all duration-200 relative
                ${activeTab === item.id 
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400 font-semibold' 
                  : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
                }
              `}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}`} />
              {item.label}
              
              {/* Alert Badge for Dashboard */}
              {item.id === 'dashboard' && unreadAlerts > 0 && (
                <span className="absolute right-4 w-5 h-5 bg-rose-500 text-white text-[10px] flex items-center justify-center rounded-full animate-pulse">
                  {unreadAlerts}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-800 space-y-2">
           <button 
             onClick={() => { setActiveTab('settings'); setIsOpen(false); }}
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === 'settings' ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-white' : 'text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'}`}
           >
              <Settings className="w-5 h-5" />
              Configurações
           </button>
           
           <div className="grid grid-cols-2 gap-2 pt-2">
                <button 
                    onClick={onLock}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 transition-colors"
                    title="Bloquear Tela"
                >
                    <Lock className="w-4 h-4" />
                </button>
                <button className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-500 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/20 dark:hover:bg-rose-900/30 transition-colors">
                    <LogOut className="w-4 h-4" />
                </button>
           </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;