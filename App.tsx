import React, { useState, useEffect } from 'react';
import { FinanceProvider, useFinance } from './services/financeContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Accounts from './components/Accounts';
import Goals from './components/Goals';
import Budgets from './components/Budgets';
import Settings from './components/Settings';
import Investments from './components/Investments';
import Reports from './components/Reports';
import TransactionModal from './components/TransactionModal';
import { Menu, Moon, Sun, Bell, Eye, EyeOff, X, Check, Mail, Lock } from 'lucide-react';
import { Toast, UserProfile } from './types';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  
  // Modal State for Global Hotkeys
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [modalInitialType, setModalInitialType] = useState<'income' | 'expense' | 'transfer' | undefined>(undefined);

  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('theme') === 'dark' || 
               (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  const { isBalanceVisible, toggleBalanceVisibility, alerts, markAlertAsRead, toasts, removeToast, userProfile } = useFinance();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Global Hotkeys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if input is active
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) return;
      if (isLocked) return;

      switch(e.key.toLowerCase()) {
        case 'a':
          e.preventDefault();
          setModalInitialType(undefined);
          setShowTransactionModal(true);
          break;
        case 'r':
          e.preventDefault();
          setModalInitialType('income');
          setShowTransactionModal(true);
          break;
        case 'd':
          e.preventDefault();
          setModalInitialType('expense');
          setShowTransactionModal(true);
          break;
        case 't':
          e.preventDefault();
          setModalInitialType('transfer');
          setShowTransactionModal(true);
          break;
        case 'm':
          e.preventDefault();
          setActiveTab('goals');
          break;
        case 'escape':
          if (showTransactionModal) setShowTransactionModal(false);
          if (notificationOpen) setNotificationOpen(false);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showTransactionModal, notificationOpen, isLocked]);


  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard': return <Dashboard setActiveTab={setActiveTab} />;
      case 'transactions': return <Transactions />;
      case 'accounts': return <Accounts />;
      case 'goals': return <Goals />;
      case 'budgets': return <Budgets />;
      case 'investments': return <Investments />;
      case 'settings': return <Settings />;
      case 'reports': return <Reports />;
      default: return <Dashboard />;
    }
  };

  const getPageTitle = (tab: string) => {
    switch(tab) {
        case 'dashboard': return 'Visão Geral';
        case 'transactions': return 'Lançamentos';
        case 'accounts': return 'Contas & Cartões';
        case 'goals': return 'Objetivos';
        case 'budgets': return 'Orçamentos Mensais';
        case 'investments': return 'Carteira de Investimentos';
        case 'settings': return 'Configurações';
        case 'reports': return 'Relatórios Avançados';
        default: return 'FinFlow';
    }
  }

  const unreadAlerts = alerts.filter(a => !a.isRead);

  if (isLocked) {
      return (
          <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-900 text-white animate-in fade-in">
             <div className="p-6 bg-slate-800 rounded-2xl shadow-2xl flex flex-col items-center max-w-sm w-full">
                 <div className="w-20 h-20 bg-brand-600 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-brand-500/30">
                     <Lock className="w-10 h-10 text-white" />
                 </div>
                 <h2 className="text-2xl font-bold mb-2">FinFlow Bloqueado</h2>
                 <p className="text-slate-400 mb-8 text-center text-sm">Sua sessão está segura. Clique abaixo para retornar.</p>
                 <button 
                   onClick={() => setIsLocked(false)}
                   className="w-full py-3 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                 >
                   Desbloquear
                 </button>
             </div>
          </div>
      )
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans text-slate-900 dark:text-slate-100">
      
      {/* Sidebar - Pass setLocked prop to trigger lock screen */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        onLock={() => setIsLocked(true)}
      />

      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Header */}
        <header className="h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 z-20 sticky top-0 print:hidden">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-500 hover:text-slate-700"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white capitalize hidden sm:block">
              {getPageTitle(activeTab)}
            </h2>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
             {/* Privacy Toggle */}
             <button 
               onClick={toggleBalanceVisibility}
               className="p-2 text-slate-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-xl transition-all"
               title={isBalanceVisible ? "Ocultar Valores" : "Mostrar Valores"}
             >
               {isBalanceVisible ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
             </button>

             <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>

             {/* Notifications */}
             <div className="relative">
                <button 
                    onClick={() => setNotificationOpen(!notificationOpen)}
                    className={`relative p-2 rounded-xl transition-all ${notificationOpen ? 'bg-brand-50 text-brand-600 dark:bg-slate-800' : 'text-slate-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20'}`}
                >
                    <Bell className="w-5 h-5" />
                    {unreadAlerts.length > 0 && (
                        <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900 animate-pulse"></span>
                    )}
                </button>

                {notificationOpen && (
                    <>
                        <div className="fixed inset-0 z-10" onClick={() => setNotificationOpen(false)}></div>
                        <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 z-20 overflow-hidden animate-in fade-in slide-in-from-top-2">
                            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                <h3 className="font-bold text-slate-800 dark:text-white">Notificações</h3>
                            </div>
                            <div className="max-h-[400px] overflow-y-auto">
                                {unreadAlerts.length === 0 ? (
                                    <div className="p-8 text-center text-slate-400">
                                        <div className="inline-block p-3 bg-slate-50 dark:bg-slate-800 rounded-full mb-2"><Bell className="w-6 h-6 opacity-50" /></div>
                                        <p>Tudo tranquilo por aqui.</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {unreadAlerts.map(alert => (
                                            <div key={alert.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors relative group">
                                                <div className="flex gap-3">
                                                    <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${alert.type === 'danger' ? 'bg-rose-500' : alert.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold text-slate-800 dark:text-white">{alert.title}</p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{alert.message}</p>
                                                        <p className="text-[10px] text-slate-400 mt-2">{new Date(alert.date).toLocaleDateString()} {new Date(alert.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                                    </div>
                                                    <button onClick={() => markAlertAsRead(alert.id)} className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-brand-600 transition-opacity">
                                                        <Check className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {unreadAlerts.length > 0 && (
                                <div className="p-2 border-t border-slate-100 dark:border-slate-800 text-center">
                                    <button 
                                        onClick={() => alerts.forEach(a => markAlertAsRead(a.id))}
                                        className="text-xs text-brand-600 font-medium hover:underline"
                                    >
                                        Marcar todas como lidas
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}
             </div>

             <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-slate-500 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-xl transition-all"
             >
               {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
             </button>

             <div 
               className="flex items-center gap-3 pl-2 cursor-pointer group"
               onClick={() => setActiveTab('settings')}
             >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform overflow-hidden">
                  {userProfile.avatar ? (
                      <img src={userProfile.avatar} alt="User" className="w-full h-full object-cover" />
                  ) : (
                      userProfile.name.charAt(0)
                  )}
                </div>
                <div className="hidden md:block text-sm">
                  <p className="font-semibold text-slate-700 dark:text-slate-200 group-hover:text-brand-600 transition-colors">{userProfile.name}</p>
                  <p className="text-slate-400 text-xs">{userProfile.jobTitle || 'Premium User'}</p>
                </div>
             </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 md:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-8 pb-20">
            {renderContent()}
          </div>
        </main>

        {/* Global Toast Container */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
            {toasts.map(toast => (
                <div 
                    key={toast.id} 
                    className="pointer-events-auto bg-slate-800 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-right-10 fade-in duration-300"
                >
                    <div className="text-sm font-medium">{toast.message}</div>
                    {toast.onUndo ? (
                        <button 
                            onClick={() => { toast.onUndo?.(); removeToast(toast.id); }}
                            className="text-brand-400 hover:text-brand-300 text-sm font-bold"
                        >
                            DESFAZER
                        </button>
                    ) : (
                        <button onClick={() => removeToast(toast.id)} className="text-slate-400 hover:text-white">
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
            ))}
        </div>

        {/* Global Transaction Modal */}
        {showTransactionModal && (
            <TransactionModal 
                initialType={modalInitialType}
                onClose={() => setShowTransactionModal(false)}
            />
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  );
};

export default App;