import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import CurrentBalanceForm from "./CurrentBalanceForm";
import CreateUserForm from "./CreateUserForm";
import AssignAmountForm from "./AssignAmountForm";
import TransactionHistory from "./TransactionHistory";
import { getBalance, getUsers, updateBalance } from "../service/users";
import { getTransactions } from "../service/transactions";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState({
    balance: 0,
    totalTransactions: 0,
    totalUsers: 0
  });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isTopupModalOpen, setIsTopupModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [editableBalance, setEditableBalance] = useState("");
  const [isSavingBalance, setIsSavingBalance] = useState(false);

  useEffect(() => {
    const fetchSummaryData = async () => {
      const [balResult, txnsResult, usersResult] = await Promise.all([
        getBalance(),
        getTransactions(),
        getUsers()
      ]);

      let balance = 0;
      let totalTransactions = 0;
      let totalUsers = 0;

      if (balResult && balResult.success) {
        balance = balResult.data.balance;
      }

      if (txnsResult && txnsResult.success) {
        totalTransactions = (txnsResult.data || []).length;
      }

      if (usersResult && usersResult.success) {
        totalUsers = (usersResult.data.users || []).length;
      }

      setSummary({
        balance,
        totalTransactions,
        totalUsers
      });
      setEditableBalance(balance.toString());
    };

    fetchSummaryData();
  }, [refreshTrigger]);

  const handleSaveBalance = async () => {
    const newBalance = Number(editableBalance);
    if (isNaN(newBalance) || newBalance < 0) {
      alert("Please enter a valid balance amount");
      return;
    }

    setIsSavingBalance(true);
    const result = await updateBalance(newBalance);

    if (result && result.success) {
      setSummary(prev => ({ ...prev, balance: newBalance }));
      alert("✓ Current balance updated successfully");
    } else {
      alert("Failed to update balance");
    }
    setIsSavingBalance(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("auth");
    navigate("/");
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-50">
      {/* ================= Mobile Header ================= */}
      <div className="lg:hidden bg-slate-900 text-white p-4 flex justify-between items-center sticky top-0 z-40 shadow-lg">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-lg">C</div>
          <span className="font-bold tracking-tight">CashPay</span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
        >
          {isSidebarOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* ================= Sidebar ================= */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white p-6 flex flex-col shadow-xl transition-transform duration-300 lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="hidden lg:flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-xl">
            C
          </div>
          <h2 className="text-xl font-bold tracking-tight">CashPay Admin</h2>
        </div>

        <nav className="flex-1 mt-4 lg:mt-0">
          <button
            className="flex items-center gap-3 w-full text-left mb-4 px-4 py-3 rounded-xl bg-blue-600 shadow-lg shadow-blue-900/20 transition-all font-bold"
            onClick={() => setIsSidebarOpen(false)}
          >
            <span className="text-lg">📊</span>
            <span>Dashboard</span>
          </button>
        </nav>

        <button
          className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors mt-auto font-bold"
          onClick={handleLogout}
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* ================= Main Content ================= */}
      <div className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-6 md:mb-10">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Overview</h1>
            <p className="text-sm text-slate-500 mt-1">Ready to manage your workspace</p>
          </div>
          <button
            onClick={() => setRefreshTrigger(prev => prev + 1)}
            className="p-3 bg-white hover:bg-slate-50 rounded-2xl transition-all shadow-sm border border-slate-100 text-xl"
            title="Refresh Dashboard"
          >
            🔄
          </button>
        </header>

        {/* Top Section: Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 md:mb-12">
          {/* Editable Balance Card */}
          <div className="p-6 rounded-2xl border border-slate-100 shadow-sm bg-emerald-50 transition-all hover:shadow-md">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-2xl shadow-sm flex-shrink-0">
                💰
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-500 mb-2">Current Balance</p>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-emerald-600 font-bold text-lg">₹</span>
                  <input
                    type="number"
                    value={editableBalance}
                    onChange={(e) => setEditableBalance(e.target.value)}
                    className="flex-1 bg-white border-2 border-emerald-200 focus:border-emerald-500 px-3 py-2 rounded-xl outline-none font-bold text-emerald-600 text-xl"
                    placeholder="Enter balance"
                  />
                </div>
                <button
                  onClick={handleSaveBalance}
                  disabled={isSavingBalance}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-sm transition-all active:scale-95 disabled:opacity-50"
                >
                  {isSavingBalance ? "Saving..." : "Save Balance"}
                </button>
              </div>
            </div>
          </div>
          <SummaryCard
            title="Total Txns"
            value={summary.totalTransactions}
            icon="📈"
            color="bg-blue-50"
            textColor="text-blue-600"
          />
          <SummaryCard
            title="Total Users"
            value={summary.totalUsers}
            icon="👤"
            color="bg-amber-50"
            textColor="text-amber-600"
          />
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8 mb-8 md:mb-12">
          <button
            onClick={() => setIsUserModalOpen(true)}
            className="group bg-white p-8 rounded-3xl border-2 border-slate-100 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 transition-all text-left flex items-center justify-between overflow-hidden relative"
          >
            <div className="relative z-10">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">➕</div>
              <h3 className="text-xl font-bold text-slate-800 mb-1">Manage Users</h3>
              <p className="text-sm text-slate-500">Add team members and view lists</p>
            </div>
            <div className="text-4xl opacity-10 absolute -right-4 -bottom-4 rotate-12 group-hover:scale-110 transition-all">👥</div>
          </button>

          <button
            onClick={() => setIsAssignModalOpen(true)}
            className="group bg-white p-8 rounded-3xl border-2 border-slate-100 hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-500/10 transition-all text-left flex items-center justify-between overflow-hidden relative"
          >
            <div className="relative z-10">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">🎯</div>
              <h3 className="text-xl font-bold text-slate-800 mb-1">Assign Amount</h3>
              <p className="text-sm text-slate-500">Allocate funds to user wallets</p>
            </div>
            <div className="text-4xl opacity-10 absolute -right-4 -bottom-4 rotate-12 group-hover:scale-110 transition-all">💸</div>
          </button>
        </div>

        {/* Bottom Section: Transaction History */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <TransactionHistory
            refreshTrigger={refreshTrigger}
            onAction={() => setRefreshTrigger(prev => prev + 1)}
          />
        </div>
      </div>

      {/* Modal: Manage Users */}
      {isUserModalOpen && (
        <DashboardModal
          title="User Management"
          onClose={() => setIsUserModalOpen(false)}
        >
          <CreateUserForm onSuccess={() => setRefreshTrigger(prev => prev + 1)} />
        </DashboardModal>
      )}

      {/* Modal: Assign Amount */}
      {isAssignModalOpen && (
        <DashboardModal
          title="Account Funding"
          onClose={() => setIsAssignModalOpen(false)}
        >
          <AssignAmountForm onSuccess={() => setRefreshTrigger(prev => prev + 1)} />
        </DashboardModal>
      )}

      {/* Modal: Top-up Balance */}
      {isTopupModalOpen && (
        <DashboardModal
          title="Top-up Balance"
          onClose={() => setIsTopupModalOpen(false)}
        >
          <CurrentBalanceForm
            onSuccess={() => {
              setRefreshTrigger(prev => prev + 1);
              setIsTopupModalOpen(false);
            }}
          />
        </DashboardModal>
      )}
    </div>
  );
};

const DashboardModal = ({ title, children, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
    <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
      <div className="p-6 flex justify-between items-center border-b border-slate-100 bg-slate-50/50">
        <h3 className="text-xl font-bold text-slate-800">{title}</h3>
        <button
          onClick={onClose}
          className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors text-xl"
        >
          ✕
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  </div>
);

const SummaryCard = ({ title, value, icon, color, textColor, onAction, actionLabel }) => (
  <div className={`p-6 rounded-2xl border border-slate-100 shadow-sm ${color} transition-all hover:shadow-md group relative overflow-hidden`}>
    <div className="flex items-center gap-4 relative z-10">
      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-2xl shadow-sm">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className={`text-2xl font-bold ${textColor}`}>{value}</h3>
      </div>
    </div>
    {onAction && (
      <button
        onClick={onAction}
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/60 hover:bg-white px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 border border-slate-200/50 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0"
      >
        {actionLabel} +
      </button>
    )}
    <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-current opacity-5 group-hover:scale-110 transition-transform ${textColor}`}></div>
  </div>
);

export default AdminDashboard;
