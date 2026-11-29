import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LayoutDashboard, Users, Settings, FileText, FolderOpen, UtensilsCrossed, Package, Truck, ShoppingCart, Monitor, ClipboardList, ChefHat, UserCheck, TrendingDown, TrendingUp, CalendarCheck, BarChart3, Database, X, LogOut, User, Globe } from 'lucide-react';

const allLinks = [
  { to: '/', label: 'Dashboard', key: 'nav_dashboard', icon: LayoutDashboard, permission: 'dashboard' },
  { to: '/users', label: 'Users', key: 'nav_users', icon: Users, permission: 'users' },
  { to: '/menu/categories', label: 'Categories', key: 'nav_categories', icon: FolderOpen, permission: 'menu' },
  { to: '/menu/items', label: 'Menu Items', key: 'nav_menu_items', icon: UtensilsCrossed, permission: 'menu' },
  { to: '/inventory', label: 'Inventory', key: 'nav_inventory', icon: Package, permission: 'inventory' },
  { to: '/suppliers', label: 'Suppliers', key: 'nav_suppliers', icon: Truck, permission: 'suppliers' },
  { to: '/purchases', label: 'Purchases', key: 'nav_purchases', icon: ShoppingCart, permission: 'purchases' },
  { to: '/pos', label: 'POS / Billing', key: 'nav_pos', icon: Monitor, permission: 'pos' },
  { to: '/orders', label: 'Orders', key: 'nav_orders', icon: ClipboardList, permission: 'orders' },
  { to: '/kitchen', label: 'Kitchen (KDS)', key: 'nav_kitchen', icon: ChefHat, permission: 'kitchen' },
  { to: '/waiters', label: 'Waiters', key: 'nav_waiters', icon: User, permission: 'waiters' },
  { to: '/customers', label: 'Customers', key: 'nav_customers', icon: UserCheck, permission: 'customers' },
  { to: '/expenses', label: 'Expenses', key: 'nav_expenses', icon: TrendingDown, permission: 'expenses' },
  { to: '/income', label: 'Income', key: 'nav_income', icon: TrendingUp, permission: 'income' },
  { to: '/daily-closing', label: 'Daily Closing', key: 'nav_daily_closing', icon: CalendarCheck, permission: 'daily_closing' },
  { to: '/reports', label: 'Reports', key: 'nav_reports', icon: BarChart3, permission: 'reports' },
  { to: '/backups', label: 'Backup & System', key: 'nav_backups', icon: Database, permission: 'backups' },
  { to: '/settings', label: 'Settings', key: 'nav_settings', icon: Settings, permission: 'settings' },
  { to: '/audit-logs', label: 'Audit Logs', key: 'nav_audit_logs', icon: FileText, permission: 'audit_logs', superAdminOnly: true },
];

export default function Sidebar({ isOpen, onClose }) {
  const { tenant, hasPermission, isSuperAdmin, profile, logout } = useAuth();
  const { language, setLanguage, isUrdu, t } = useLanguage();

  const links = allLinks.filter(link => {
    if (link.superAdminOnly) return isSuperAdmin;
    return hasPermission(link.permission);
  });

  return (
    <>
      {/* Mobile Overlay - dark background jab sidebar open ho */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-slate-900 text-white flex flex-col z-40
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:relative md:translate-x-0 md:flex md:z-auto
        `}
      >
        {/* Header with close button on mobile */}
        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {tenant?.logo ? (
                <img src={tenant.logo} alt="Logo" className="w-10 h-10 rounded-lg object-cover" />
              ) : (
                <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                  {(tenant?.name || 'R')[0]}
                </div>
              )}
              <div>
                <h1 className="font-bold text-sm leading-tight">{tenant?.name || 'Restaurant'}</h1>
                <p className="text-xs text-slate-400">{isUrdu ? 'ریسٹورنٹ مینجمنٹ سسٹم' : 'Management System'}</p>
              </div>
            </div>
            {/* Close button - sirf mobile pe dikhega */}
            <button
              onClick={onClose}
              className="md:hidden p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={onClose} // Link click hone par mobile pe sidebar band ho
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-orange-600 text-white font-medium shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <link.icon size={18} />
              <span className={isUrdu ? 'font-medium' : ''}>{link.key ? t(link.key) : t(link.label)}</span>
            </NavLink>
          ))}
        </nav>

        {/* Language Quick Switch in Sidebar */}
        <div className="px-3 py-2 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between bg-slate-800/80 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`flex-1 py-1 px-2 text-xs font-semibold rounded-md transition-all ${
                !isUrdu
                  ? 'bg-orange-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ur')}
              className={`flex-1 py-1 px-2 text-xs font-semibold rounded-md transition-all ${
                isUrdu
                  ? 'bg-orange-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              اردو
            </button>
          </div>
        </div>

        {/* User Info + Logout */}
        <div className="p-3 border-t border-slate-700">
          {/* User Info */}
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {(profile?.full_name || profile?.email || 'U')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {profile?.full_name || profile?.email || 'Admin'}
              </p>
              <p className="text-xs text-slate-400 capitalize">
                {profile?.role ? t(profile.role) : (isUrdu ? 'ایڈمن' : 'Admin')}
              </p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={() => {
              if (window.confirm(t('logout_confirm'))) {
                logout();
              }
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-600 hover:text-white transition-colors"
          >
            <LogOut size={18} />
            {t('logout')}
          </button>

          <p className="text-center text-xs text-slate-600 mt-2">{t('version')}</p>
        </div>
      </aside>
    </>
  );
}
