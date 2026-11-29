import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { syncManager } from '../utils/syncManager';
import { Menu, LogOut, Globe, RefreshCw } from 'lucide-react';

export default function Layout() {
  const { tenant, profile, logout } = useAuth();
  const { language, setLanguage, isUrdu, t } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [syncStatus, setSyncStatus] = useState(() => syncManager.getStatus());

  useEffect(() => {
    const unsubscribe = syncManager.subscribe((st) => {
      setSyncStatus({ ...st });
    });
    return unsubscribe;
  }, []);

  const handleLogout = () => {
    setShowUserMenu(false);
    if (window.confirm(t('logout_confirm'))) {
      logout();
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden ${isUrdu ? 'font-urdu' : ''}`}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm border-b px-4 md:px-6 py-3 flex items-center justify-between">
          {/* Hamburger - mobile only */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors mr-3"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <h2 className="text-base md:text-lg font-semibold text-gray-700 truncate flex-1">
            {tenant?.name || t('app_name')}
          </h2>

          {/* Offline/Online Cloud Sync Status Badge */}
          <div className="mr-2 md:mr-3">
            {syncStatus.isSyncing ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                <RefreshCw size={12} className="animate-spin text-blue-600" />
                <span className="hidden sm:inline">{isUrdu ? 'کلاؤڈ سنک ہو رہا ہے...' : 'Syncing...'}</span>
              </div>
            ) : !syncStatus.isOnline ? (
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"
                title={isUrdu ? 'انٹرنیٹ منقطع ہے، آرڈرز لوکل محفوظ ہیں' : 'Internet disconnected, orders saved locally'}
              >
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span>{isUrdu ? 'آف لائن' : 'Offline'}</span>
                {syncStatus.pendingCount > 0 && (
                  <span className="bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                    {syncStatus.pendingCount}
                  </span>
                )}
              </div>
            ) : syncStatus.pendingCount > 0 ? (
              <button
                type="button"
                onClick={() => syncManager.syncNow()}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 transition active:scale-95"
                title={isUrdu ? 'کلاؤڈ پر بھیجنے کے لیے کلک کریں' : 'Click to sync pending orders'}
              >
                <RefreshCw size={12} className="text-orange-600" />
                <span>{isUrdu ? 'سنک کریں' : 'Sync'}</span>
                <span className="bg-orange-200 text-orange-900 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                  {syncStatus.pendingCount}
                </span>
              </button>
            ) : (
              <div
                className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-semibold text-emerald-700 bg-emerald-50/80 border border-emerald-200/60"
                title={isUrdu ? 'کلاؤڈ کنیکٹڈ ہے' : 'Connected to cloud'}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="hidden sm:inline">{isUrdu ? 'آن لائن' : 'Online'}</span>
              </div>
            )}
          </div>

          {/* Language Switcher Button in Header */}
          <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-lg border border-gray-200 mr-2 md:mr-3">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                !isUrdu
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Switch to English"
            >
              <span>English</span>
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ur')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                isUrdu
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="اردو میں تبدیل کریں"
            >
              <span>اردو</span>
            </button>
          </div>

          {/* User Avatar + Logout (top right) */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {(profile?.full_name || profile?.email || 'U')[0].toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-gray-800 leading-tight">
                  {profile?.full_name || profile?.email || 'Admin'}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {profile?.role ? t(profile.role) : (isUrdu ? 'ایڈمن' : 'Admin')}
                </p>
              </div>
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <>
                {/* Backdrop */}
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowUserMenu(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 z-20 overflow-hidden">
                  {/* User Info */}
                  <div className="px-4 py-3 border-b bg-gray-50">
                    <p className="text-sm font-bold text-gray-800 truncate">
                      {profile?.full_name || profile?.email || 'Admin'}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">{profile?.role ? t(profile.role) : 'Admin'}</p>
                    {tenant?.name && (
                      <p className="text-xs text-orange-600 font-medium mt-0.5">{tenant.name}</p>
                    )}
                  </div>

                  {/* Language selection in dropdown */}
                  <div className="px-4 py-2 border-b">
                    <p className="text-xs text-gray-400 font-medium mb-1.5">{t('language')}</p>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setLanguage('en');
                          setShowUserMenu(false);
                        }}
                        className={`text-xs py-1.5 px-2 rounded-md font-medium text-center ${
                          !isUrdu ? 'bg-orange-50 text-orange-700 font-bold border border-orange-200' : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLanguage('ur');
                          setShowUserMenu(false);
                        }}
                        className={`text-xs py-1.5 px-2 rounded-md font-medium text-center ${
                          isUrdu ? 'bg-orange-50 text-orange-700 font-bold border border-orange-200' : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        اردو
                      </button>
                    </div>
                  </div>

                  {/* Logout Button */}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} />
                    {t('logout')}
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
