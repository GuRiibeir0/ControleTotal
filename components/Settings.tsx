import React, { useState, useEffect } from 'react';
import { useFinance } from '../services/financeContext';
import { 
  User, 
  Settings as SettingsIcon, 
  Bell, 
  Shield, 
  Moon, 
  Globe, 
  CreditCard, 
  Camera, 
  Save,
  CheckCircle,
  Mail,
  Trash2,
  Lock,
  Smartphone,
  QrCode,
  AlertTriangle
} from 'lucide-react';

const Settings: React.FC = () => {
  const { userProfile, updateUserProfile, addToast, resetData } = useFinance();
  const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'security' | 'notifications'>('profile');
  
  // Local state for forms
  const [formData, setFormData] = useState({
    name: userProfile.name,
    email: userProfile.email,
    jobTitle: userProfile.jobTitle || '',
    currency: userProfile.currency,
    language: userProfile.language,
    theme: userProfile.themePreference,
    emailNotif: userProfile.notifications.email,
    pushNotif: userProfile.notifications.push,
    digestNotif: userProfile.notifications.weeklyDigest,
    unusualSpendingNotif: userProfile.notifications.unusualSpending,
    cardLimitNotif: userProfile.notifications.cardLimit,
  });

  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(userProfile.avatar);

  // Security State
  const [appLockEnabled, setAppLockEnabled] = useState(userProfile.security?.appLockEnabled || false);
  const [lockPin, setLockPin] = useState('');
  const [confirmLockPin, setConfirmLockPin] = useState('');
  
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(userProfile.security?.twoFactorEnabled || false);
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  // Sync state if context changes externally
  useEffect(() => {
    setFormData(prev => ({
        ...prev,
        name: userProfile.name,
        email: userProfile.email,
        jobTitle: userProfile.jobTitle || '',
        emailNotif: userProfile.notifications.email,
        pushNotif: userProfile.notifications.push,
        digestNotif: userProfile.notifications.weeklyDigest,
        unusualSpendingNotif: userProfile.notifications.unusualSpending,
        cardLimitNotif: userProfile.notifications.cardLimit,
    }));
    setAvatarPreview(userProfile.avatar);
    setAppLockEnabled(userProfile.security?.appLockEnabled || false);
    setTwoFactorEnabled(userProfile.security?.twoFactorEnabled || false);
  }, [userProfile]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          if (file.size > 2 * 1024 * 1024) {
              addToast('A imagem deve ter no máximo 2MB.', 'error');
              return;
          }
          const reader = new FileReader();
          reader.onloadend = () => {
              setAvatarPreview(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const removeAvatar = () => {
      setAvatarPreview(undefined);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
        name: formData.name,
        email: formData.email,
        jobTitle: formData.jobTitle,
        avatar: avatarPreview
    });
  };

  const handleSavePreferences = () => {
    updateUserProfile({
        currency: formData.currency,
        language: formData.language,
        themePreference: formData.theme as any
    });
    // Apply theme immediately if needed, though App.tsx handles context changes generally
    if (formData.theme === 'dark') {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
    } else if (formData.theme === 'light') {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
    }
  };

  const handleSaveNotifications = () => {
    updateUserProfile({
        notifications: {
            email: formData.emailNotif,
            push: formData.pushNotif,
            weeklyDigest: formData.digestNotif,
            unusualSpending: formData.unusualSpendingNotif,
            cardLimit: formData.cardLimitNotif
        }
    });
  };

  const handleSaveAppLock = () => {
      if (appLockEnabled) {
          if (lockPin.length !== 4) {
              addToast('O PIN deve ter 4 dígitos.', 'error');
              return;
          }
          if (lockPin !== confirmLockPin) {
              addToast('Os PINs não coincidem.', 'error');
              return;
          }
      }

      updateUserProfile({
          security: {
              ...userProfile.security,
              appLockEnabled,
              appLockPin: appLockEnabled ? lockPin : undefined
          }
      });
      // Clear inputs
      setLockPin('');
      setConfirmLockPin('');
  };

  const handleVerify2FA = () => {
      if (otpCode.length === 6) {
          updateUserProfile({
              security: {
                  ...userProfile.security,
                  twoFactorEnabled: true
              }
          });
          setShow2FASetup(false);
          setOtpCode('');
      } else {
          addToast('Código inválido. Tente novamente.', 'error');
      }
  };

  const handleDisable2FA = () => {
      updateUserProfile({
          security: {
              ...userProfile.security,
              twoFactorEnabled: false
          }
      });
  };

  const tabs = [
    { id: 'profile', label: 'Meu Perfil', icon: User },
    { id: 'preferences', label: 'Preferências', icon: SettingsIcon },
    { id: 'notifications', label: 'Notificações', icon: Bell },
    { id: 'security', label: 'Segurança', icon: Shield },
  ];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in pb-12">
       <div className="mb-8">
           <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">Configurações</h1>
           <p className="text-slate-500 dark:text-slate-400 mt-1">Gerencie seu perfil, preferências e segurança</p>
       </div>

       <div className="flex flex-col lg:flex-row gap-8">
           {/* Sidebar Tabs */}
           <div className="lg:w-64 flex-shrink-0">
               <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                   <nav className="flex flex-col p-2">
                       {tabs.map(tab => (
                           <button
                             key={tab.id}
                             onClick={() => setActiveTab(tab.id as any)}
                             className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                                 activeTab === tab.id 
                                 ? 'bg-brand-50 text-brand-600 dark:bg-brand-900/20 dark:text-brand-400' 
                                 : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
                             }`}
                           >
                               <tab.icon className="w-5 h-5" />
                               {tab.label}
                           </button>
                       ))}
                   </nav>
               </div>
           </div>

           {/* Content Area */}
           <div className="flex-1">
               {/* Profile Tab */}
               {activeTab === 'profile' && (
                   <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8 animate-in fade-in slide-in-from-right-4">
                       <form onSubmit={handleSaveProfile}>
                           <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8 pb-8 border-b border-slate-100 dark:border-slate-800">
                               <div className="relative group shrink-0">
                                   <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-brand-500 to-violet-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg overflow-hidden border-4 border-white dark:border-slate-800">
                                       {avatarPreview ? (
                                           <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                                       ) : (
                                           formData.name.charAt(0).toUpperCase()
                                       )}
                                   </div>
                                   <div className="absolute -bottom-1 -right-1 flex gap-1">
                                       <label className="p-2 bg-white dark:bg-slate-800 rounded-full shadow-md border border-slate-100 dark:border-slate-700 text-slate-500 hover:text-brand-600 transition-colors cursor-pointer hover:scale-105">
                                           <Camera className="w-4 h-4" />
                                           <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                                       </label>
                                       {avatarPreview && (
                                           <button 
                                            type="button"
                                            onClick={removeAvatar}
                                            className="p-2 bg-white dark:bg-slate-800 rounded-full shadow-md border border-slate-100 dark:border-slate-700 text-slate-500 hover:text-rose-600 transition-colors hover:scale-105"
                                           >
                                               <Trash2 className="w-4 h-4" />
                                           </button>
                                       )}
                                   </div>
                               </div>
                               <div className="text-center sm:text-left flex-1">
                                   <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-1">Foto de Perfil</h2>
                                   <p className="text-slate-500 dark:text-slate-400 text-sm mb-3">
                                       Carregue uma imagem para personalizar seu perfil. Suporta JPG, PNG.
                                   </p>
                                   <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
                                       {userProfile.email}
                                   </div>
                               </div>
                           </div>

                           <div className="space-y-6">
                               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                   <div>
                                       <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Nome Completo</label>
                                       <input 
                                         type="text" 
                                         value={formData.name}
                                         onChange={(e) => setFormData({...formData, name: e.target.value})}
                                         className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                         placeholder="Seu nome"
                                       />
                                   </div>
                                   <div>
                                       <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Cargo / Ocupação</label>
                                       <input 
                                         type="text" 
                                         value={formData.jobTitle}
                                         onChange={(e) => setFormData({...formData, jobTitle: e.target.value})}
                                         className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                         placeholder="Ex: Designer, Engenheiro..."
                                       />
                                   </div>
                                   <div className="md:col-span-2">
                                       <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Email de Contato</label>
                                       <div className="relative">
                                           <Mail className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                                           <input 
                                             type="email" 
                                             value={formData.email}
                                             onChange={(e) => setFormData({...formData, email: e.target.value})}
                                             className="w-full p-3 pl-10 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                             placeholder="seu@email.com"
                                           />
                                       </div>
                                   </div>
                               </div>

                               <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                                   <button type="submit" className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-500/20 font-medium transition-all hover:-translate-y-0.5">
                                       <Save className="w-4 h-4" /> Salvar Alterações
                                   </button>
                               </div>
                           </div>
                       </form>
                   </div>
               )}

               {/* Preferences Tab */}
               {activeTab === 'preferences' && (
                   <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8 animate-in fade-in slide-in-from-right-4">
                       <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Preferências do Sistema</h2>
                       <div className="space-y-6">
                           
                           <div className="flex items-center justify-between p-4 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                               <div className="flex items-center gap-4">
                                   <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-lg">
                                       <Moon className="w-6 h-6" />
                                   </div>
                                   <div>
                                       <h3 className="font-medium text-slate-800 dark:text-white">Tema</h3>
                                       <p className="text-sm text-slate-500">Escolha a aparência do aplicativo</p>
                                   </div>
                               </div>
                               <select 
                                 value={formData.theme}
                                 onChange={(e) => {
                                     setFormData({...formData, theme: e.target.value as any});
                                     // Immediate trigger for UX
                                     if (e.target.value === 'dark') document.documentElement.classList.add('dark');
                                     else if (e.target.value === 'light') document.documentElement.classList.remove('dark');
                                 }}
                                 className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white outline-none cursor-pointer"
                               >
                                   <option value="system">Sistema</option>
                                   <option value="light">Claro</option>
                                   <option value="dark">Escuro</option>
                               </select>
                           </div>

                           <div className="flex items-center justify-between p-4 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                               <div className="flex items-center gap-4">
                                   <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-lg">
                                       <CreditCard className="w-6 h-6" />
                                   </div>
                                   <div>
                                       <h3 className="font-medium text-slate-800 dark:text-white">Moeda Principal</h3>
                                       <p className="text-sm text-slate-500">Formato de exibição de valores</p>
                                   </div>
                               </div>
                               <select 
                                 value={formData.currency}
                                 onChange={(e) => setFormData({...formData, currency: e.target.value})}
                                 className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white outline-none cursor-pointer"
                               >
                                   <option value="BRL">Real (BRL)</option>
                                   <option value="USD">Dólar (USD)</option>
                                   <option value="EUR">Euro (EUR)</option>
                               </select>
                           </div>

                           <div className="flex items-center justify-between p-4 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                               <div className="flex items-center gap-4">
                                   <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg">
                                       <Globe className="w-6 h-6" />
                                   </div>
                                   <div>
                                       <h3 className="font-medium text-slate-800 dark:text-white">Idioma</h3>
                                       <p className="text-sm text-slate-500">Idioma da interface</p>
                                   </div>
                               </div>
                               <select 
                                 value={formData.language}
                                 onChange={(e) => setFormData({...formData, language: e.target.value})}
                                 className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white outline-none cursor-pointer"
                               >
                                   <option value="pt-BR">Português (Brasil)</option>
                                   <option value="en-US">English (US)</option>
                               </select>
                           </div>

                           <div className="flex justify-end pt-4">
                               <button onClick={handleSavePreferences} className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-500/20 font-medium transition-all">
                                   <Save className="w-4 h-4" /> Salvar Preferências
                               </button>
                           </div>
                       </div>
                   </div>
               )}

               {/* Notifications Tab */}
               {activeTab === 'notifications' && (
                   <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8 animate-in fade-in slide-in-from-right-4">
                       <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Configuração de Notificações</h2>
                       
                       <div className="space-y-4">
                           {[
                               { id: 'emailNotif', label: 'Notificações por Email', desc: 'Receba alertas de faturas e segurança por email', state: formData.emailNotif, setter: (v: boolean) => setFormData({...formData, emailNotif: v}) },
                               { id: 'pushNotif', label: 'Notificações Push', desc: 'Alertas em tempo real no navegador', state: formData.pushNotif, setter: (v: boolean) => setFormData({...formData, pushNotif: v}) },
                               { id: 'digestNotif', label: 'Resumo Semanal', desc: 'Um resumo da sua semana financeira todo domingo', state: formData.digestNotif, setter: (v: boolean) => setFormData({...formData, digestNotif: v}) },
                               { id: 'unusualSpendingNotif', label: 'Gastos fora do padrão', desc: 'Alertar quando uma categoria exceder a média histórica', state: formData.unusualSpendingNotif, setter: (v: boolean) => setFormData({...formData, unusualSpendingNotif: v}) },
                               { id: 'cardLimitNotif', label: 'Aproximação do limite do cartão', desc: 'Alertar quando atingir 90% do limite', state: formData.cardLimitNotif, setter: (v: boolean) => setFormData({...formData, cardLimitNotif: v}) },
                           ].map((item) => (
                               <div key={item.id} className="flex items-center justify-between p-4 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                   <div>
                                       <h3 className="font-medium text-slate-800 dark:text-white">{item.label}</h3>
                                       <p className="text-sm text-slate-500">{item.desc}</p>
                                   </div>
                                   <button 
                                     onClick={() => item.setter(!item.state)}
                                     className={`w-12 h-6 rounded-full transition-colors relative ${item.state ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                                   >
                                       <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform shadow-sm ${item.state ? 'left-7' : 'left-1'}`}></div>
                                   </button>
                               </div>
                           ))}

                           <div className="flex justify-end pt-4">
                               <button onClick={handleSaveNotifications} className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 shadow-lg shadow-brand-500/20 font-medium transition-all">
                                   <Save className="w-4 h-4" /> Salvar Notificações
                               </button>
                           </div>
                       </div>
                   </div>
               )}

               {/* Security Tab */}
               {activeTab === 'security' && (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8 animate-in fade-in slide-in-from-right-4">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Segurança e Privacidade</h2>
                        
                        <div className="space-y-6">
                            
                            {/* App Lock Section */}
                            <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
                                <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-brand-100 dark:bg-brand-900/30 text-brand-600 rounded-xl">
                                            <Lock className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800 dark:text-white">Bloqueio de Tela com PIN</h3>
                                            <p className="text-sm text-slate-500">Exigir senha ao retornar para o aplicativo.</p>
                                        </div>
                                    </div>
                                    <button 
                                      onClick={() => {
                                          if(appLockEnabled) {
                                              updateUserProfile({ security: { ...userProfile.security, appLockEnabled: false, appLockPin: undefined } });
                                              setAppLockEnabled(false);
                                              setLockPin('');
                                          } else {
                                              setAppLockEnabled(true);
                                          }
                                      }}
                                      className={`w-12 h-6 rounded-full transition-colors relative ${appLockEnabled ? 'bg-brand-500' : 'bg-slate-300 dark:bg-slate-700'}`}
                                    >
                                        <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform shadow-sm ${appLockEnabled ? 'left-7' : 'left-1'}`}></div>
                                    </button>
                                </div>
                                {appLockEnabled && (
                                    <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 animate-in slide-in-from-top-2">
                                        <p className="text-sm text-slate-500 mb-4">Defina um PIN de 4 dígitos numéricos.</p>
                                        <div className="flex flex-col md:flex-row gap-4 mb-4">
                                            <input 
                                              type="password" 
                                              value={lockPin}
                                              onChange={(e) => setLockPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                              placeholder="Novo PIN (4 dígitos)"
                                              className="flex-1 p-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                                            />
                                            <input 
                                              type="password" 
                                              value={confirmLockPin}
                                              onChange={(e) => setConfirmLockPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                              placeholder="Confirmar PIN"
                                              className="flex-1 p-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                                            />
                                        </div>
                                        <div className="flex justify-end">
                                            <button 
                                              onClick={handleSaveAppLock}
                                              className="px-6 py-2 bg-slate-800 dark:bg-slate-700 text-white rounded-xl hover:bg-slate-700 dark:hover:bg-slate-600 font-medium transition-colors"
                                            >
                                                Definit Senha
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* 2FA Section */}
                            <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
                                <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl">
                                            <Smartphone className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800 dark:text-white">Autenticação de Dois Fatores (2FA)</h3>
                                            <p className="text-sm text-slate-500">Proteja sua conta usando Google Authenticator ou Authy.</p>
                                        </div>
                                    </div>
                                    
                                    {!twoFactorEnabled ? (
                                        <button 
                                            onClick={() => setShow2FASetup(!show2FASetup)}
                                            className="px-4 py-2 border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm font-medium"
                                        >
                                            {show2FASetup ? 'Cancelar' : 'Configurar'}
                                        </button>
                                    ) : (
                                        <button 
                                            onClick={handleDisable2FA}
                                            className="px-4 py-2 border border-rose-200 text-rose-600 rounded-lg hover:bg-rose-50 transition-colors text-sm font-medium"
                                        >
                                            Desativar
                                        </button>
                                    )}
                                </div>

                                {show2FASetup && !twoFactorEnabled && (
                                    <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 animate-in slide-in-from-top-2">
                                        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                                            <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm shrink-0">
                                                {/* Mock QR Code for Demo - Points to a dummy otpauth URL */}
                                                <img 
                                                    src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=otpauth://totp/FinFlow:User?secret=JBSWY3DPEHPK3PXP&issuer=FinFlow" 
                                                    alt="QR Code 2FA" 
                                                    className="w-40 h-40"
                                                />
                                            </div>
                                            <div className="flex-1 space-y-4">
                                                <div className="space-y-2">
                                                    <h4 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                                        <QrCode className="w-4 h-4" /> 1. Escaneie o QR Code
                                                    </h4>
                                                    <p className="text-sm text-slate-500">
                                                        Abra seu aplicativo autenticador (Google Authenticator, Authy, etc) e escaneie a imagem ao lado.
                                                    </p>
                                                </div>
                                                <div className="space-y-2">
                                                    <h4 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                                        <Shield className="w-4 h-4" /> 2. Digite o código
                                                    </h4>
                                                    <p className="text-sm text-slate-500 mb-2">
                                                        Insira o código de 6 dígitos gerado pelo aplicativo para confirmar.
                                                    </p>
                                                    <div className="flex gap-2">
                                                        <input 
                                                            type="text" 
                                                            maxLength={6}
                                                            value={otpCode}
                                                            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                                                            placeholder="000000"
                                                            className="w-40 p-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none text-center font-mono text-lg tracking-widest"
                                                        />
                                                        <button 
                                                            onClick={handleVerify2FA}
                                                            className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium transition-colors"
                                                        >
                                                            Verificar e Ativar
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {twoFactorEnabled && (
                                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 border-t border-emerald-100 dark:border-emerald-900/30 flex items-center gap-3">
                                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                                        <span className="text-sm font-medium text-emerald-800 dark:text-emerald-400">
                                            A autenticação de dois fatores está ativa e protegendo sua conta.
                                        </span>
                                    </div>
                                )}
                            </div>

                             <div className="mt-8 pt-8 border-t border-rose-100 dark:border-rose-900/30">
                                <h3 className="text-rose-600 font-bold mb-4 flex items-center gap-2">
                                    <AlertTriangle className="w-5 h-5" /> Zona de Perigo
                                </h3>
                                <div className="p-4 border border-rose-200 dark:border-rose-900/50 rounded-xl bg-rose-50 dark:bg-rose-900/10 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-rose-700 dark:text-rose-400">Resetar Dados da Conta</p>
                                        <p className="text-sm text-rose-600/70 dark:text-rose-400/70">Esta ação irá apagar todas as transações, contas e metas. Não pode ser desfeita.</p>
                                    </div>
                                    <button 
                                        onClick={() => {
                                            if (confirm('Tem certeza absoluta? Isso apagará todos os seus dados locais.')) {
                                                resetData();
                                            }
                                        }}
                                        className="px-4 py-2 bg-white border border-rose-300 text-rose-600 rounded-lg hover:bg-rose-100 transition-colors font-medium text-sm shadow-sm"
                                    >
                                        Resetar Tudo
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
               )}
           </div>
       </div>
    </div>
  );
};

export default Settings;