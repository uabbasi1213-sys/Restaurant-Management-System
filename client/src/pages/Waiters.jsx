import { useState, useEffect, useMemo } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import toast from 'react-hot-toast';
import {
  UserPlus, Edit2, Trash2, Search, X, Eye, DollarSign, Wallet, Phone,
  Receipt, Calendar, Percent, ArrowUpRight, History, CreditCard, CheckCircle2,
  Users, TrendingUp, AlertCircle
} from 'lucide-react';

export default function Waiters() {
  const { profile } = useAuth();
  const { isUrdu, t } = useLanguage();

  const [waiters, setWaiters] = useState([]);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState({});
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Add / Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [editingWaiter, setEditingWaiter] = useState(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    commission_rate: 2.0,
    is_active: true
  });

  // Waiter Detail / Khata Modal
  const [selectedWaiter, setSelectedWaiter] = useState(null);
  const [detailTab, setDetailTab] = useState('orders'); // 'orders' | 'payments'
  const [detailDateFilter, setDetailDateFilter] = useState('today'); // 'today' | 'all' | 'custom'
  const [customFromDate, setCustomFromDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [customToDate, setCustomToDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [customCommissionRate, setCustomCommissionRate] = useState(2.0);

  // Payment Modal
  const [showPayModal, setShowPayModal] = useState(false);
  const [payingWaiter, setPayingWaiter] = useState(null);
  const [payForm, setPayForm] = useState({
    amount: '',
    date: () => new Date().toISOString().split('T')[0],
    description: ''
  });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [waitersData, ordersData] = await Promise.all([
        api.get('/waiters'),
        api.get('/orders')
      ]);

      const wList = Array.isArray(waitersData) ? waitersData : [];
      setWaiters(wList);
      setOrders(Array.isArray(ordersData) ? ordersData : []);

      // Load payments for all waiters
      const payMap = {};
      await Promise.all(
        wList.map(async (w) => {
          try {
            const payList = await api.get(`/waiters/${w.id}/payments`);
            payMap[w.id] = Array.isArray(payList) ? payList : [];
          } catch {
            payMap[w.id] = [];
          }
        })
      );
      setPayments(payMap);
    } catch (err) {
      toast.error('Failed to load waiters data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadWaiterPayments = async (waiterId) => {
    try {
      const payList = await api.get(`/waiters/${waiterId}/payments`);
      setPayments(prev => ({ ...prev, [waiterId]: Array.isArray(payList) ? payList : [] }));
    } catch {}
  };

  // Helper: check if order matches waiter
  const isOrderForWaiter = (order, waiter) => {
    if (!order || !waiter) return false;
    if (order.waiter_id && String(order.waiter_id) === String(waiter.id)) return true;
    if (order.waiter_name && order.waiter_name.trim().toLowerCase() === waiter.name.trim().toLowerCase()) return true;
    if (order.special_instructions && order.special_instructions.toLowerCase().includes(waiter.name.trim().toLowerCase())) return true;
    return false;
  };

  // Compute waiter stats
  const waiterStats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const stats = {};

    waiters.forEach(w => {
      const wOrders = orders.filter(o => isOrderForWaiter(o, w) && o.status !== 'cancelled');
      
      const todayOrders = wOrders.filter(o => {
        const oDate = o.created_at ? o.created_at.split('T')[0] : '';
        return oDate === todayStr;
      });

      const todaySales = todayOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      const totalSales = wOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
      
      const rate = Number(w.commission_rate) || 0;
      const totalCommissionEarned = (totalSales * rate) / 100;
      const todayCommissionEarned = (todaySales * rate) / 100;

      const wPayments = payments[w.id] || [];
      const totalPaid = wPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      const balance = totalCommissionEarned - totalPaid;

      stats[w.id] = {
        todayOrdersCount: todayOrders.length,
        todaySales,
        todayCommissionEarned,
        totalOrdersCount: wOrders.length,
        totalSales,
        totalCommissionEarned,
        totalPaid,
        balance
      };
    });

    return stats;
  }, [waiters, orders, payments]);

  // Overall KPI summaries
  const totals = useMemo(() => {
    let todaySales = 0;
    let todayCommission = 0;
    let totalBalance = 0;

    waiters.forEach(w => {
      const st = waiterStats[w.id];
      if (st) {
        todaySales += st.todaySales;
        todayCommission += st.todayCommissionEarned;
        totalBalance += Math.max(0, st.balance);
      }
    });

    return {
      waitersCount: waiters.length,
      todaySales,
      todayCommission,
      totalBalance
    };
  }, [waiters, waiterStats]);

  // Filtered Waiters List
  const filteredWaiters = useMemo(() => {
    return waiters.filter(w => {
      const q = search.toLowerCase();
      return (
        w.name.toLowerCase().includes(q) ||
        (w.phone && w.phone.includes(q))
      );
    });
  }, [waiters, search]);

  // Add / Edit Handlers
  const handleOpenAdd = () => {
    setEditingWaiter(null);
    setForm({ name: '', phone: '', commission_rate: 2.0, is_active: true });
    setShowModal(true);
  };

  const handleOpenEdit = (w) => {
    setEditingWaiter(w);
    setForm({
      name: w.name,
      phone: w.phone || '',
      commission_rate: w.commission_rate !== undefined ? w.commission_rate : 2.0,
      is_active: w.is_active !== undefined ? w.is_active : true
    });
    setShowModal(true);
  };

  const handleSaveWaiter = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Waiter name is required');
    try {
      if (editingWaiter) {
        await api.put(`/waiters/${editingWaiter.id}`, {
          name: form.name.trim(),
          phone: form.phone.trim(),
          commission_rate: Number(form.commission_rate) || 0,
          is_active: form.is_active
        });
        toast.success(isUrdu ? 'ویٹر کا ریکارڈ اپ ڈیٹ ہو گیا' : 'Waiter updated successfully');
      } else {
        await api.post('/waiters', {
          name: form.name.trim(),
          phone: form.phone.trim(),
          commission_rate: Number(form.commission_rate) || 0,
          is_active: form.is_active
        });
        toast.success(isUrdu ? 'نیا ویٹر کامیابی سے شامل کیا گیا' : 'New waiter added successfully');
      }
      setShowModal(false);
      loadAllData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteWaiter = async (id, name) => {
    const msg = isUrdu ? `کیا آپ واقعی ${name} کو حذف کرنا چاہتے ہیں؟` : `Delete waiter ${name}?`;
    if (!window.confirm(msg)) return;
    try {
      await api.delete(`/waiters/${id}`);
      toast.success(isUrdu ? 'ویٹر حذف ہو گیا' : 'Waiter deleted');
      if (selectedWaiter?.id === id) setSelectedWaiter(null);
      loadAllData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Payment Handlers
  const handleOpenPayment = (waiter) => {
    setPayingWaiter(waiter);
    const st = waiterStats[waiter.id];
    const defaultAmount = st && st.balance > 0 ? Math.round(st.balance) : '';
    setPayForm({
      amount: defaultAmount ? String(defaultAmount) : '',
      date: new Date().toISOString().split('T')[0],
      description: isUrdu ? 'کمیشن کی ادائیگی' : 'Commission payout'
    });
    setShowPayModal(true);
  };

  const handleSavePayment = async (e) => {
    e.preventDefault();
    if (!payForm.amount || Number(payForm.amount) <= 0) {
      return toast.error(isUrdu ? 'درست رقم درج کریں' : 'Please enter a valid amount');
    }
    try {
      await api.post(`/waiters/${payingWaiter.id}/payments`, {
        amount: Number(payForm.amount),
        date: payForm.date,
        description: payForm.description
      });
      toast.success(isUrdu ? 'ادائیگی کامیابی سے درج ہو گئی' : 'Payment recorded successfully');
      setShowPayModal(false);
      await loadWaiterPayments(payingWaiter.id);
      loadAllData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Open Khata Detail Modal
  const handleOpenKhata = (waiter) => {
    setSelectedWaiter(waiter);
    setDetailTab('orders');
    setDetailDateFilter('today');
    setCustomCommissionRate(waiter.commission_rate !== undefined ? waiter.commission_rate : 2.0);
    loadWaiterPayments(waiter.id);
  };

  // Calculations for selected waiter in Khata modal
  const selectedWaiterData = useMemo(() => {
    if (!selectedWaiter) return null;
    const todayStr = new Date().toISOString().split('T')[0];

    // Filter orders
    const allWOrders = orders.filter(o => isOrderForWaiter(o, selectedWaiter) && o.status !== 'cancelled');

    let filteredOrders = allWOrders;
    if (detailDateFilter === 'today') {
      filteredOrders = allWOrders.filter(o => o.created_at && o.created_at.split('T')[0] === todayStr);
    } else if (detailDateFilter === 'custom') {
      filteredOrders = allWOrders.filter(o => {
        const d = o.created_at ? o.created_at.split('T')[0] : '';
        return (!customFromDate || d >= customFromDate) && (!customToDate || d <= customToDate);
      });
    }

    const periodSales = filteredOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const dynamicRate = Number(customCommissionRate) || 0;
    const calculatedCommission = (periodSales * dynamicRate) / 100;

    const wPayments = payments[selectedWaiter.id] || [];
    const totalPaid = wPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    
    // Overall total commission using waiter's permanent rate
    const overallSales = allWOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const overallCommission = (overallSales * (Number(selectedWaiter.commission_rate) || 0)) / 100;
    const remainingBalance = overallCommission - totalPaid;

    return {
      filteredOrders,
      periodSales,
      calculatedCommission,
      overallSales,
      overallCommission,
      totalPaid,
      remainingBalance,
      wPayments
    };
  }, [selectedWaiter, orders, payments, detailDateFilter, customFromDate, customToDate, customCommissionRate]);

  return (
    <div className={`space-y-6 ${isUrdu ? 'rtl font-urdu' : ''}`}>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="text-orange-600" />
            {isUrdu ? 'ویٹرز اور کمیشن کھاتہ' : 'Waiters & Commission System'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {isUrdu
              ? 'ویٹرز کی روزانہ سیلز، کمیشن کا حساب، اور بقایا بیلنس کا مکمل کھاتہ'
              : 'Track daily waiter sales, calculate commission %, and manage ledger payouts'}
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-xl shadow-sm transition active:scale-95"
        >
          <UserPlus size={18} />
          {isUrdu ? 'نیا ویٹر شامل کریں' : 'Add New Waiter'}
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Waiters */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              {isUrdu ? 'کل ویٹرز' : 'Total Waiters'}
            </p>
            <h3 className="text-2xl font-bold text-gray-900 mt-0.5">{totals.waitersCount}</h3>
          </div>
        </div>

        {/* Today's Waiter Sales */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center font-bold">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              {isUrdu ? 'آج کی کل ویٹر سیلز' : "Today's Waiter Sales"}
            </p>
            <h3 className="text-2xl font-bold text-gray-900 mt-0.5">
              Rs. {totals.todaySales.toLocaleString()}
            </h3>
          </div>
        </div>

        {/* Today's Commission */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Percent size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              {isUrdu ? 'آج کا بنتا کمیشن' : "Today's Commission"}
            </p>
            <h3 className="text-2xl font-bold text-purple-700 mt-0.5">
              Rs. {Math.round(totals.todayCommission).toLocaleString()}
            </h3>
          </div>
        </div>

        {/* Total Balance Payable */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
            <Wallet size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              {isUrdu ? 'کل واجب الادا کمیشن' : 'Total Balance Due'}
            </p>
            <h3 className="text-2xl font-bold text-orange-600 mt-0.5">
              Rs. {Math.round(totals.totalBalance).toLocaleString()}
            </h3>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isUrdu ? 'نام یا فون نمبر سے تلاش کریں...' : 'Search by name or phone...'}
            className="w-full pl-9 pr-4 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-orange-500 outline-none"
          />
        </div>
        <div className="text-xs text-gray-500">
          {isUrdu ? `کل ویٹرز: ${filteredWaiters.length}` : `Showing ${filteredWaiters.length} Waiters`}
        </div>
      </div>

      {/* Waiters List Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400">
            <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p>{isUrdu ? 'لوڈ ہو رہا ہے...' : 'Loading waiters...'}</p>
          </div>
        ) : filteredWaiters.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <Users size={48} className="mx-auto mb-3 opacity-30" />
            <p className="text-base font-semibold text-gray-600">
              {isUrdu ? 'کوئی ویٹر موجود نہیں ہے' : 'No waiters found'}
            </p>
            <p className="text-sm mt-1">
              {isUrdu ? 'اوپر بٹن پر کلک کر کے نیا ویٹر شامل کریں' : 'Click "Add New Waiter" above to get started'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-600 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">{isUrdu ? 'ویٹر کا نام' : 'Waiter'}</th>
                  <th className="py-3.5 px-4">{isUrdu ? 'فون نمبر' : 'Phone'}</th>
                  <th className="py-3.5 px-4 text-center">{isUrdu ? 'کمیشن شرح' : 'Commission %'}</th>
                  <th className="py-3.5 px-4 text-right">{isUrdu ? 'آج کی سیلز' : "Today's Sales"}</th>
                  <th className="py-3.5 px-4 text-right">{isUrdu ? 'آج کا کمیشن' : "Today's Commission"}</th>
                  <th className="py-3.5 px-4 text-right">{isUrdu ? 'کل ادا شدہ' : 'Total Paid'}</th>
                  <th className="py-3.5 px-4 text-right">{isUrdu ? 'بقایا بیلنس' : 'Balance Due'}</th>
                  <th className="py-3.5 px-4 text-center">{isUrdu ? 'ایکشن' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredWaiters.map((w) => {
                  const st = waiterStats[w.id] || {
                    todaySales: 0,
                    todayCommissionEarned: 0,
                    totalPaid: 0,
                    balance: 0
                  };

                  return (
                    <tr key={w.id} className="hover:bg-orange-50/40 transition">
                      {/* Name */}
                      <td className="py-4 px-4 font-semibold text-gray-900">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-sm">
                            {w.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div>{w.name}</div>
                            {w.is_active === false && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">Inactive</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="py-4 px-4 text-gray-600">
                        {w.phone ? (
                          <span className="flex items-center gap-1.5 font-mono text-xs">
                            <Phone size={13} className="text-gray-400" />
                            {w.phone}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs italic">-</span>
                        )}
                      </td>

                      {/* Commission % */}
                      <td className="py-4 px-4 text-center">
                        <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          {w.commission_rate !== undefined ? w.commission_rate : 2}%
                        </span>
                      </td>

                      {/* Today's Sales */}
                      <td className="py-4 px-4 text-right font-semibold text-gray-800">
                        Rs. {st.todaySales.toLocaleString()}
                        <div className="text-[11px] text-gray-400 font-normal">
                          {st.todayOrdersCount} {isUrdu ? 'آرڈرز' : 'orders'}
                        </div>
                      </td>

                      {/* Today's Commission */}
                      <td className="py-4 px-4 text-right font-bold text-purple-700">
                        Rs. {Math.round(st.todayCommissionEarned).toLocaleString()}
                      </td>

                      {/* Total Paid */}
                      <td className="py-4 px-4 text-right font-medium text-green-700">
                        Rs. {st.totalPaid.toLocaleString()}
                      </td>

                      {/* Balance Due */}
                      <td className="py-4 px-4 text-right">
                        <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${
                          st.balance > 0
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : st.balance < 0
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          Rs. {Math.round(st.balance).toLocaleString()}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Khata / View Details */}
                          <button
                            onClick={() => handleOpenKhata(w)}
                            title={isUrdu ? 'کھاتہ / تفصیلات' : 'View Khata / Orders'}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          >
                            <Eye size={17} />
                          </button>

                          {/* Quick Pay */}
                          <button
                            onClick={() => handleOpenPayment(w)}
                            title={isUrdu ? 'کمیشن ادا کریں' : 'Pay Commission'}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition"
                          >
                            <DollarSign size={17} />
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => handleOpenEdit(w)}
                            title={isUrdu ? 'ترمیم' : 'Edit'}
                            className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                          >
                            <Edit2 size={16} />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDeleteWaiter(w.id, w.name)}
                            title={isUrdu ? 'حذف کریں' : 'Delete'}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* ADD / EDIT WAITER MODAL */}
      {/* ========================================================================= */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                <Users className="text-orange-600" size={20} />
                {editingWaiter
                  ? (isUrdu ? 'ویٹر کی تفصیلات تبدیل کریں' : 'Edit Waiter')
                  : (isUrdu ? 'نیا ویٹر شامل کریں' : 'Add New Waiter')}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveWaiter} className="p-5 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  {isUrdu ? 'ویٹر کا نام *' : 'Waiter Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={isUrdu ? 'مثال: محمد احمد' : 'e.g. Muhammad Ahmad'}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  {isUrdu ? 'فون نمبر' : 'Phone Number'}
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="0300-1234567"
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              {/* Commission Rate % */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  {isUrdu ? 'کمیشن کی شرح (فیصد %) *' : 'Commission Rate (%) *'}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    required
                    value={form.commission_rate}
                    onChange={(e) => setForm({ ...form, commission_rate: e.target.value })}
                    placeholder="2.0"
                    className="w-full px-3 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">
                    %
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 mt-1">
                  {isUrdu
                    ? 'مثال: اگر 2 فیصد ہو اور ویٹر 10,000 کا آرڈر لے تو 200 روپے کمیشن بنے گا'
                    : 'e.g. 2% on Rs. 10,000 sales = Rs. 200 commission'}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-xl shadow-sm"
                >
                  {isUrdu ? 'محفوظ کریں' : 'Save Waiter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* QUICK PAYMENT MODAL */}
      {/* ========================================================================= */}
      {showPayModal && payingWaiter && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                <DollarSign className="text-green-600" size={20} />
                {isUrdu ? `کمیشن ادائیگی: ${payingWaiter.name}` : `Pay Commission: ${payingWaiter.name}`}
              </h3>
              <button
                onClick={() => setShowPayModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePayment} className="p-5 space-y-4">
              {/* Balance reminder */}
              {waiterStats[payingWaiter.id] && (
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 flex items-center justify-between text-xs">
                  <span className="text-gray-700 font-medium">
                    {isUrdu ? 'موجودہ واجب الادا کمیشن:' : 'Current Balance Due:'}
                  </span>
                  <span className="font-bold text-orange-700 text-sm">
                    Rs. {Math.round(waiterStats[payingWaiter.id].balance).toLocaleString()}
                  </span>
                </div>
              )}

              {/* Amount */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  {isUrdu ? 'ادائیگی کی رقم (روپے) *' : 'Payment Amount (Rs.) *'}
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={payForm.amount}
                  onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                  placeholder="e.g. 500"
                  className="w-full px-3 py-2.5 border rounded-xl text-sm font-semibold focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>

              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  {isUrdu ? 'تاریخ' : 'Date'}
                </label>
                <input
                  type="date"
                  required
                  value={payForm.date}
                  onChange={(e) => setPayForm({ ...payForm, date: e.target.value })}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>

              {/* Description / Note */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  {isUrdu ? 'تفصیل / نوٹ' : 'Description / Note'}
                </label>
                <input
                  type="text"
                  value={payForm.description}
                  onChange={(e) => setPayForm({ ...payForm, description: e.target.value })}
                  placeholder={isUrdu ? 'مثال: آج کی کمیشن ادائیگی' : 'e.g. Daily commission payout'}
                  className="w-full px-3 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl shadow-sm"
                >
                  {isUrdu ? 'ادائیگی درج کریں' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DETAILED WAITER KHATA / ORDERS / LEDGER MODAL */}
      {/* ========================================================================= */}
      {selectedWaiter && selectedWaiterData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b bg-gradient-to-r from-orange-50 via-white to-orange-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white flex items-center justify-center font-bold text-xl shadow-sm">
                  {selectedWaiter.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-xl flex items-center gap-2">
                    {selectedWaiter.name}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 font-normal">
                      {isUrdu ? 'کھاتہ' : 'Khata Ledger'}
                    </span>
                  </h3>
                  <p className="text-xs text-gray-500 flex items-center gap-3 mt-0.5">
                    {selectedWaiter.phone && (
                      <span className="flex items-center gap-1">
                        <Phone size={12} /> {selectedWaiter.phone}
                      </span>
                    )}
                    <span>
                      {isUrdu ? 'مقررہ کمیشن شرح:' : 'Default Commission:'} <b>{selectedWaiter.commission_rate}%</b>
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenPayment(selectedWaiter)}
                  className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5"
                >
                  <DollarSign size={14} />
                  {isUrdu ? 'ادائیگی کریں' : 'Pay Now'}
                </button>
                <button
                  onClick={() => setSelectedWaiter(null)}
                  className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Dynamic Commission Calculator & Filter Bar */}
            <div className="p-4 bg-gray-50 border-b space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Date Filter selector */}
                <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border text-xs">
                  <button
                    onClick={() => setDetailDateFilter('today')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition ${
                      detailDateFilter === 'today'
                        ? 'bg-orange-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {isUrdu ? 'آج' : 'Today'}
                  </button>
                  <button
                    onClick={() => setDetailDateFilter('all')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition ${
                      detailDateFilter === 'all'
                        ? 'bg-orange-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {isUrdu ? 'تمام وقت' : 'All Time'}
                  </button>
                  <button
                    onClick={() => setDetailDateFilter('custom')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition ${
                      detailDateFilter === 'custom'
                        ? 'bg-orange-600 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {isUrdu ? 'تاریخ منتخب کریں' : 'Custom Dates'}
                  </button>
                </div>

                {/* Custom Date Range if active */}
                {detailDateFilter === 'custom' && (
                  <div className="flex items-center gap-2 text-xs">
                    <input
                      type="date"
                      value={customFromDate}
                      onChange={(e) => setCustomFromDate(e.target.value)}
                      className="px-2.5 py-1.5 border rounded-lg bg-white"
                    />
                    <span>-</span>
                    <input
                      type="date"
                      value={customToDate}
                      onChange={(e) => setCustomToDate(e.target.value)}
                      className="px-2.5 py-1.5 border rounded-lg bg-white"
                    />
                  </div>
                )}

                {/* Live Commission % Adjuster */}
                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border text-xs">
                  <span className="font-semibold text-gray-700">
                    {isUrdu ? 'کمیشن شرح:' : 'Calculate Commission at:'}
                  </span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="100"
                      value={customCommissionRate}
                      onChange={(e) => setCustomCommissionRate(e.target.value)}
                      className="w-16 px-2 py-1 border rounded text-xs font-bold text-center text-orange-600 outline-none"
                    />
                    <span className="font-bold text-gray-600">%</span>
                  </div>
                </div>
              </div>

              {/* Calculator Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <div className="bg-white p-2.5 rounded-xl border text-center">
                  <p className="text-[11px] text-gray-500 uppercase">
                    {isUrdu ? 'منتخب مدت کی سیلز' : 'Period Sales'}
                  </p>
                  <p className="text-base font-bold text-gray-900 mt-0.5">
                    Rs. {selectedWaiterData.periodSales.toLocaleString()}
                  </p>
                </div>

                <div className="bg-white p-2.5 rounded-xl border text-center">
                  <p className="text-[11px] text-gray-500 uppercase">
                    {isUrdu ? `بنتا کمیشن (${customCommissionRate}%)` : `Commission (${customCommissionRate}%)`}
                  </p>
                  <p className="text-base font-bold text-purple-700 mt-0.5">
                    Rs. {Math.round(selectedWaiterData.calculatedCommission).toLocaleString()}
                  </p>
                </div>

                <div className="bg-white p-2.5 rounded-xl border text-center">
                  <p className="text-[11px] text-gray-500 uppercase">
                    {isUrdu ? 'کل ادا شدہ رقم' : 'Total Paid Out'}
                  </p>
                  <p className="text-base font-bold text-green-700 mt-0.5">
                    Rs. {selectedWaiterData.totalPaid.toLocaleString()}
                  </p>
                </div>

                <div className="bg-white p-2.5 rounded-xl border text-center">
                  <p className="text-[11px] text-gray-500 uppercase">
                    {isUrdu ? 'کل واجب الادا بیلنس' : 'Net Balance Due'}
                  </p>
                  <p className={`text-base font-bold mt-0.5 ${
                    selectedWaiterData.remainingBalance > 0 ? 'text-red-600' : 'text-gray-700'
                  }`}>
                    Rs. {Math.round(selectedWaiterData.remainingBalance).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b px-5 bg-white text-xs font-semibold">
              <button
                onClick={() => setDetailTab('orders')}
                className={`py-3 px-4 border-b-2 flex items-center gap-1.5 transition ${
                  detailTab === 'orders'
                    ? 'border-orange-600 text-orange-600 font-bold'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Receipt size={15} />
                {isUrdu ? 'ویٹر کے آرڈرز' : 'Served Orders'} ({selectedWaiterData.filteredOrders.length})
              </button>

              <button
                onClick={() => setDetailTab('payments')}
                className={`py-3 px-4 border-b-2 flex items-center gap-1.5 transition ${
                  detailTab === 'payments'
                    ? 'border-orange-600 text-orange-600 font-bold'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <History size={15} />
                {isUrdu ? 'ادائیگیوں کا ریکارڈ' : 'Payment History'} ({selectedWaiterData.wPayments.length})
              </button>
            </div>

            {/* Content Body */}
            <div className="p-5 overflow-y-auto flex-1">
              {detailTab === 'orders' ? (
                selectedWaiterData.filteredOrders.length === 0 ? (
                  <div className="py-12 text-center text-gray-400">
                    <Receipt size={40} className="mx-auto mb-2 opacity-30" />
                    <p>{isUrdu ? 'اس مدت میں کوئی آرڈر نہیں ملا' : 'No orders found in this period'}</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-500 uppercase font-semibold">
                        <tr>
                          <th className="py-2.5 px-3">{isUrdu ? 'آرڈر #' : 'Order #'}</th>
                          <th className="py-2.5 px-3">{isUrdu ? 'تاریخ / وقت' : 'Date / Time'}</th>
                          <th className="py-2.5 px-3">{isUrdu ? 'ٹیبل' : 'Table'}</th>
                          <th className="py-2.5 px-3">{isUrdu ? 'قسم' : 'Type'}</th>
                          <th className="py-2.5 px-3 text-right">{isUrdu ? 'بل کی رقم' : 'Bill Total'}</th>
                          <th className="py-2.5 px-3 text-right">
                            {isUrdu ? `کمیشن (${customCommissionRate}%)` : `Commission (${customCommissionRate}%)`}
                          </th>
                          <th className="py-2.5 px-3 text-center">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedWaiterData.filteredOrders.map((ord) => {
                          const orderCommission = (Number(ord.total || 0) * (Number(customCommissionRate) || 0)) / 100;
                          return (
                            <tr key={ord.id} className="hover:bg-gray-50">
                              <td className="py-2.5 px-3 font-bold text-gray-900">{ord.order_number}</td>
                              <td className="py-2.5 px-3 text-gray-600">
                                {ord.created_at ? new Date(ord.created_at).toLocaleString() : '-'}
                              </td>
                              <td className="py-2.5 px-3">
                                {ord.table_number ? (
                                  <span className="font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded">
                                    {ord.table_number}
                                  </span>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 capitalize text-gray-600">{ord.order_type || 'dine-in'}</td>
                              <td className="py-2.5 px-3 text-right font-bold text-gray-900">
                                Rs. {Number(ord.total || 0).toLocaleString()}
                              </td>
                              <td className="py-2.5 px-3 text-right font-bold text-purple-700">
                                Rs. {Math.round(orderCommission).toLocaleString()}
                              </td>
                              <td className="py-2.5 px-3 text-center">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  ord.status === 'completed'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {ord.status}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
              ) : (
                /* Payment History Tab */
                selectedWaiterData.wPayments.length === 0 ? (
                  <div className="py-12 text-center text-gray-400">
                    <History size={40} className="mx-auto mb-2 opacity-30" />
                    <p>{isUrdu ? 'ابھی تک کوئی ادائیگی ریکارڈ نہیں کی گئی' : 'No payments recorded yet'}</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-500 uppercase font-semibold">
                        <tr>
                          <th className="py-2.5 px-3">{isUrdu ? 'تاریخ' : 'Date'}</th>
                          <th className="py-2.5 px-3">{isUrdu ? 'تفصیل' : 'Description'}</th>
                          <th className="py-2.5 px-3 text-right">{isUrdu ? 'ادا شدہ رقم' : 'Amount Paid'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedWaiterData.wPayments.map((p) => (
                          <tr key={p.id} className="hover:bg-gray-50">
                            <td className="py-2.5 px-3 font-medium text-gray-800">{p.date || '-'}</td>
                            <td className="py-2.5 px-3 text-gray-600">{p.description || 'Commission payment'}</td>
                            <td className="py-2.5 px-3 text-right font-bold text-green-700">
                              Rs. {Number(p.amount || 0).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
