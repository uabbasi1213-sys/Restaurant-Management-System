import React, { createContext, useContext, useState, useEffect } from 'react';

// Comprehensive dictionary for English and Urdu
export const translations = {
  en: {
    // Top Bar & Layout
    'app_name': 'Restaurant Management System',
    'admin': 'Admin',
    'cashier': 'Cashier',
    'waiter': 'Waiter',
    'kitchen_staff': 'Kitchen Staff',
    'logout': 'Logout',
    'logout_confirm': 'Are you sure you want to logout?',
    'language': 'Language',
    'english': 'English',
    'urdu': 'اردو',
    'switch_to_urdu': 'اردو میں دیکھیں',
    'switch_to_english': 'Switch to English',
    'version': 'Restaurant MS v1.0',

    // Sidebar Navigation
    'nav_dashboard': 'Dashboard',
    'nav_users': 'Users',
    'nav_categories': 'Categories',
    'nav_menu_items': 'Menu Items',
    'nav_inventory': 'Inventory',
    'nav_suppliers': 'Suppliers',
    'nav_purchases': 'Purchases',
    'nav_pos': 'POS / Billing',
    'nav_orders': 'Orders',
    'nav_kitchen': 'Kitchen (KDS)',
    'nav_waiters': 'Waiters & Commission',
    'nav_customers': 'Customers',
    'nav_expenses': 'Expenses',
    'nav_income': 'Income',
    'nav_daily_closing': 'Daily Closing',
    'nav_reports': 'Reports',
    'nav_backups': 'Backup & System',
    'nav_settings': 'Settings',
    'nav_audit_logs': 'Audit Logs',

    // Dashboard
    'dashboard_title': 'Dashboard',
    'dashboard_welcome': 'Welcome back',
    'dashboard_refresh': 'Refresh',
    'dashboard_refreshed': 'Dashboard refreshed successfully',
    'todays_sales': "Today's Sales",
    'todays_orders': "Today's Orders",
    'todays_profit': "Today's Profit",
    'low_stock': 'Low Stock',
    'monthly_sales': 'Monthly Sales',
    'menu_items': 'Menu Items',
    'customers': 'Customers',
    'users': 'Users',
    'orders_count': 'orders',
    'pending_cooking': 'pending · cooking',
    'items_below_minimum': 'items below minimum',
    'income_minus_expenses': 'Income - Expenses',
    'sales_expense_trend': 'Sales & Expenses Overview',
    'payment_breakdown': 'Payment Breakdown',
    'recent_orders': 'Recent Orders',
    'top_selling_items': 'Top Selling Items',
    'low_stock_alerts': 'Low Stock Alerts',
    'order_number': 'Order #',
    'customer': 'Customer',
    'amount': 'Amount',
    'payment_method': 'Method',
    'status': 'Status',
    'time': 'Time',
    'items_sold': 'Items Sold',
    'current_stock': 'Current Stock',
    'min_required': 'Min Required',
    'no_orders_yet': 'No orders recorded yet today',
    'no_top_items': 'No sales recorded yet',
    'all_stock_healthy': 'All stock levels are healthy!',
    'quick_actions': 'Quick Actions',
    'new_order': 'New Order',
    'view_all': 'View All',
    'today_summary': "Today's Summary",
    'language_selector_title': 'Language / زبان کا انتخاب',
    'language_selector_desc': 'Select your preferred language. Clicking Urdu translates the entire software.',

    // Common Order Statuses
    'status_pending': 'Pending',
    'status_preparing': 'Preparing',
    'status_ready': 'Ready',
    'status_completed': 'Completed',
    'status_cancelled': 'Cancelled',

    // Payment Methods
    'payment_cash': 'Cash',
    'payment_card': 'Card',
    'payment_online': 'Online / Bank',
    'payment_credit': 'Credit (Udhar)',

    // Common Buttons & Actions
    'save': 'Save',
    'cancel': 'Cancel',
    'delete': 'Delete',
    'edit': 'Edit',
    'add': 'Add New',
    'search': 'Search...',
    'filter': 'Filter',
    'print': 'Print',
    'export': 'Export',
    'download': 'Download',
    'actions': 'Actions',
    'loading': 'Loading...',
    'success': 'Success',
    'error': 'Error',
    'total': 'Total',
    'subtotal': 'Subtotal',
    'discount': 'Discount',
    'tax': 'Tax',
    'grand_total': 'Grand Total',
    'notes': 'Notes',
    'description': 'Description',
    'date': 'Date',
    'name': 'Name',
    'price': 'Price',
    'quantity': 'Quantity',
    'phone': 'Phone',
    'address': 'Address',
    'confirm': 'Confirm',
    'close': 'Close',
    'apply': 'Apply',
    'all': 'All',

    // POS & Orders
    'dine_in': 'Dine In',
    'takeaway': 'Takeaway',
    'delivery': 'Delivery',
    'table': 'Table',
    'select_table': 'Select Table',
    'cart_empty': 'Cart is empty',
    'place_order': 'Place Order',
    'clear_cart': 'Clear Cart',
    'order_placed_success': 'Order placed successfully!',
    'receipt': 'Receipt',
    'kitchen_receipt': 'Kitchen KOT',
    'kot': 'KOT',

    // Daily Closing & Accounts
    'opening_balance': 'Opening Balance',
    'cash_in_hand': 'Cash in Hand',
    'closing_balance': 'Closing Balance',
    'close_day': 'Close Day / Shift',
    'expense_total': 'Total Expenses',
    'income_total': 'Total Income',
    'net_profit': 'Net Profit'
  },

  ur: {
    // Top Bar & Layout
    'app_name': 'ریسٹورنٹ مینجمنٹ سسٹم',
    'admin': 'ایڈمن',
    'cashier': 'کیشیئر',
    'waiter': 'ویٹر',
    'kitchen_staff': 'کچن عملہ',
    'logout': 'لاگ آؤٹ',
    'logout_confirm': 'کیا آپ لاگ آؤٹ کرنا چاہتے ہیں؟',
    'language': 'زبان',
    'english': 'English',
    'urdu': 'اردو',
    'switch_to_urdu': 'اردو میں دیکھیں',
    'switch_to_english': 'English میں دیکھیں',
    'version': 'ریسٹورنٹ ایم ایس ورژن 1.0',

    // Sidebar Navigation
    'nav_dashboard': 'ڈیش بورڈ',
    'nav_users': 'صارفین اور ملازمین',
    'nav_categories': 'مینو کیٹیگریز',
    'nav_menu_items': 'مینو آئٹمز',
    'nav_inventory': 'اسٹاک اور انوینٹری',
    'nav_suppliers': 'سپلائرز',
    'nav_purchases': 'خریداریاں (پرچیزز)',
    'nav_pos': 'بلنگ اور پی او ایس (POS)',
    'nav_orders': 'آرڈرز کی فہرست',
    'nav_kitchen': 'کچن ڈسپلے (KDS)',
    'nav_waiters': 'ویٹرز اور کمیشن',
    'nav_customers': 'کسٹمرز (گاہک)',
    'nav_expenses': 'روزانہ اخراجات',
    'nav_income': 'دیگر آمدنی',
    'nav_daily_closing': 'روزانہ کلوزنگ (حساب کتاب)',
    'nav_reports': 'رپورٹس اور تفاصیل',
    'nav_backups': 'بیک اپ اور سسٹم',
    'nav_settings': 'سیٹنگز (ترتیبات)',
    'nav_audit_logs': 'آڈٹ لاگز',

    // Dashboard
    'dashboard_title': 'ڈیش بورڈ',
    'dashboard_welcome': 'خوش آمدید',
    'dashboard_refresh': 'ریفریش کریں',
    'dashboard_refreshed': 'ڈیش بورڈ کامیابی سے ریفریش ہو گیا',
    'todays_sales': 'آج کی کل فروخت',
    'todays_orders': 'آج کے کل آرڈرز',
    'todays_profit': 'آج کا خالص منافع',
    'low_stock': 'کم اسٹاک کی اشیاء',
    'monthly_sales': 'ماہانہ کل فروخت',
    'menu_items': 'کل مینو آئٹمز',
    'customers': 'کل کسٹمرز (گاہک)',
    'users': 'سسٹم یوزرز',
    'orders_count': 'آرڈرز',
    'pending_cooking': 'زیر التواء · ککنگ جاری',
    'items_below_minimum': 'اشیاء کم از کم حد سے کم ہیں',
    'income_minus_expenses': 'آمدنی منہا اخراجات',
    'sales_expense_trend': 'فروخت اور اخراجات کا تقابل',
    'payment_breakdown': 'ادائیگی کی تفاصیل',
    'recent_orders': 'حالیہ آرڈرز',
    'top_selling_items': 'سب سے زیادہ بکنے والے آئٹمز',
    'low_stock_alerts': 'کم اسٹاک الرٹس',
    'order_number': 'آرڈر نمبر',
    'customer': 'گاہک / کسٹمر',
    'amount': 'رقم',
    'payment_method': 'ادائیگی کا طریقہ',
    'status': 'اسٹیٹس / حالت',
    'time': 'وقت',
    'items_sold': 'فروخت شدہ تعداد',
    'current_stock': 'موجودہ اسٹاک',
    'min_required': 'کم از کم ضرورت',
    'no_orders_yet': 'آج ابھی تک کوئی آرڈر موصول نہیں ہوا',
    'no_top_items': 'ابھی تک کوئی فروخت ریکارڈ نہیں ہوئی',
    'all_stock_healthy': 'تمام سامان اور اسٹاک تسلی بخش ہے!',
    'quick_actions': 'فوری اختیارات',
    'new_order': 'نیا بل / آرڈر بنائیں',
    'view_all': 'سب دیکھیں',
    'today_summary': 'آج کا خلاصہ',
    'language_selector_title': 'زبان کا انتخاب (Language Selection)',
    'language_selector_desc': 'سافٹ ویئر کو انگریزی یا اردو میں چلانے کے لیے نیچے دیا گیا آپشن منتخب کریں۔',

    // Common Order Statuses
    'status_pending': 'زیر التواء (Pending)',
    'status_preparing': 'تیار ہو رہا ہے (Cooking)',
    'status_ready': 'تیار ہے (Ready)',
    'status_completed': 'مکمل ہو گیا (Done)',
    'status_cancelled': 'منسوخ (Cancelled)',

    // Payment Methods
    'payment_cash': 'نقد رقم (Cash)',
    'payment_card': 'کارڈ (Card)',
    'payment_online': 'آن لائن / بینک',
    'payment_credit': 'ادھار (Credit)',

    // Common Buttons & Actions
    'save': 'محفوظ کریں',
    'cancel': 'منسوخ',
    'delete': 'حذف کریں',
    'edit': 'ترمیم کریں',
    'add': 'نیا شامل کریں',
    'search': 'تلاش کریں...',
    'filter': 'فلٹر',
    'print': 'پرنٹ کریں',
    'export': 'ایکسپورٹ',
    'download': 'ڈاؤن لوڈ',
    'actions': 'کارروائی / اختیارات',
    'loading': 'لوڈ ہو رہا ہے...',
    'success': 'کامیابی',
    'error': 'خرابی',
    'total': 'کل رقم',
    'subtotal': 'سب ٹوٹل',
    'discount': 'رعایت (ڈسکاؤنٹ)',
    'tax': 'ٹیکس',
    'grand_total': 'مکمل رقم (Grand Total)',
    'notes': 'تفصیل / نوٹس',
    'description': 'تفصیل',
    'date': 'تاریخ',
    'name': 'نام',
    'price': 'قیمت',
    'quantity': 'تعداد',
    'phone': 'فون نمبر',
    'address': 'پتہ',
    'confirm': 'تصدیق کریں',
    'close': 'بند کریں',
    'apply': 'لاگو کریں',
    'all': 'تمام',

    // POS & Orders
    'dine_in': 'یہیں بیٹھ کر کھانا (Dine In)',
    'takeaway': 'پارسل / لے جانا (Takeaway)',
    'delivery': 'ہوم ڈلیوری (Delivery)',
    'table': 'میز (ٹیبل)',
    'select_table': 'ٹیبل منتخب کریں',
    'cart_empty': 'آرڈر کی فہرست خالی ہے',
    'place_order': 'آرڈر کنفرم کریں',
    'clear_cart': 'صاف کریں',
    'order_placed_success': 'آرڈر کامیابی سے درج ہو گیا!',
    'receipt': 'رسید (بل)',
    'kitchen_receipt': 'کچن پرچی (KOT)',
    'kot': 'KOT پرچی',

    // Daily Closing & Accounts
    'opening_balance': 'شروع کی نقد رقم',
    'cash_in_hand': 'موجودہ کیش',
    'closing_balance': 'آخری بقایا بیلنس',
    'close_day': 'روزانہ حساب بند کریں (کلوزنگ)',
    'expense_total': 'کل اخراجات',
    'income_total': 'کل آمدنی',
    'net_profit': 'خالص بچت / منافع'
  }
};

// Fallback reverse map for automatic text matching
const textMapToKey = {
  // Navigation
  'dashboard': 'nav_dashboard',
  'users': 'nav_users',
  'categories': 'nav_categories',
  'menu items': 'nav_menu_items',
  'inventory': 'nav_inventory',
  'suppliers': 'nav_suppliers',
  'purchases': 'nav_purchases',
  'pos / billing': 'nav_pos',
  'orders': 'nav_orders',
  'kitchen (kds)': 'nav_kitchen',
  'waiters': 'nav_waiters',
  'waiters & commission': 'nav_waiters',
  'customers': 'nav_customers',
  'expenses': 'nav_expenses',
  'income': 'nav_income',
  'daily closing': 'nav_daily_closing',
  'reports': 'nav_reports',
  'backup & system': 'nav_backups',
  'settings': 'nav_settings',
  'audit logs': 'nav_audit_logs',

  // Dashboard cards
  "today's sales": 'todays_sales',
  "today's orders": 'todays_orders',
  "today's profit": 'todays_profit',
  'low stock': 'low_stock',
  'monthly sales': 'monthly_sales',
  'recent orders': 'recent_orders',
  'top selling items': 'top_selling_items',
  'low stock alerts': 'low_stock_alerts',
  'order #': 'order_number',
  'customer': 'customer',
  'amount': 'amount',
  'method': 'payment_method',
  'status': 'status',
  'time': 'time',
  'refresh': 'dashboard_refresh',

  // Buttons & Common
  'save': 'save',
  'cancel': 'cancel',
  'delete': 'delete',
  'edit': 'edit',
  'logout': 'logout',
  'print': 'print',
  'total': 'total',
  'dine in': 'dine_in',
  'takeaway': 'takeaway',
  'delivery': 'delivery',
  'cash': 'payment_cash',
  'card': 'payment_card',
  'online': 'payment_online',
  'credit': 'payment_credit'
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('restaurant_language') || 'en';
  });

  const isUrdu = language === 'ur';

  const setLanguage = (newLang) => {
    const lang = newLang === 'ur' ? 'ur' : 'en';
    setLanguageState(lang);
    localStorage.setItem('restaurant_language', lang);
    if (lang === 'ur') {
      document.documentElement.lang = 'ur';
      document.body.classList.add('lang-urdu');
    } else {
      document.documentElement.lang = 'en';
      document.body.classList.remove('lang-urdu');
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ur' : 'en');
  };

  useEffect(() => {
    if (language === 'ur') {
      document.documentElement.lang = 'ur';
      document.body.classList.add('lang-urdu');
    } else {
      document.documentElement.lang = 'en';
      document.body.classList.remove('lang-urdu');
    }
  }, [language]);

  // Translation function: supports explicit translation keys OR standard English phrases
  const t = (textOrKey, fallback = '') => {
    if (!textOrKey) return fallback || '';

    // Direct key lookup
    const langDict = translations[language] || translations.en;
    if (langDict[textOrKey]) {
      return langDict[textOrKey];
    }

    // If language is English and key exists in English dict, return it
    if (language === 'en' && translations.en[textOrKey]) {
      return translations.en[textOrKey];
    }

    // Try finding via lowercase trimmed text
    const normalized = String(textOrKey).trim().toLowerCase();
    const mappedKey = textMapToKey[normalized];
    if (mappedKey && langDict[mappedKey]) {
      return langDict[mappedKey];
    }

    // If in Urdu and no mapping found, return fallback or original
    return fallback || textOrKey;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, isUrdu, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
