import { useEffect, useState } from "react";
import { getTransactions } from "../service/transactions";

const TransactionHistory = ({ filterUserId, onAction, refreshTrigger }) => {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTxn, setSelectedTxn] = useState(null);

  useEffect(() => {
    fetchTransactions();
  }, [filterUserId, refreshTrigger]);

  const fetchTransactions = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await getTransactions();

      if (result && result.success) {
        let data = result.data || [];

        // If filterUserId is provided (User Dashboard), filter the list
        if (filterUserId) {
          data = data.filter(t => Number(t.userId) === Number(filterUserId));
        }

        setTransactions(data);
      } else {
        throw new Error(result.message || "Failed to fetch transactions");
      }
    } catch (err) {
      console.error("Transaction fetch error:", err);
      setError("Unable to load transactions from server");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchTransactions();
    if (onAction) onAction();
  };

  /* 🔄 Loading state */
  if (isLoading) {
    return (
      <div className="p-12 text-center">
        <div className="animate-spin text-4xl mb-4">🔄</div>
        <p className="text-slate-500 font-medium">Loading transactions...</p>
      </div>
    );
  }

  /* ❌ Error state */
  if (error) {
    return (
      <div className="p-12 text-center">
        <div className="text-rose-500 text-4xl mb-4">⚠️</div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Error</h2>
        <p className="text-slate-500 mb-6">{error}</p>
        <button onClick={handleRefresh} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/10">Retry</button>
      </div>
    );
  }

  /* ✅ Success UI */
  return (
    <div className="p-0">
      <div className="flex justify-between items-center p-4 md:p-6 border-b border-slate-100">
        <h2 className="text-lg md:text-xl font-bold text-slate-800">
          Recent Transactions
        </h2>
        <button onClick={handleRefresh} className="text-blue-600 text-xs md:text-sm font-semibold hover:text-blue-700 flex items-center gap-1 transition-colors">
          <span>🔄</span> Refresh
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[600px] md:min-w-0">
          <thead className="bg-slate-50 text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-wider">
            <tr>
              <th className="px-4 md:px-6 py-3 md:py-4">User</th>
              <th className="px-4 md:px-6 py-3 md:py-4">Description</th>
              <th className="px-4 md:px-6 py-3 md:py-4">Amount</th>
              <th className="px-4 md:px-6 py-3 md:py-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-10 text-center text-slate-400 italic">
                  No transactions found.
                </td>
              </tr>
            ) : (
              transactions.map((txn) => (
                <tr
                  key={txn.id}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 md:px-6 py-3 md:py-4">
                    <div className="font-semibold text-slate-700 text-sm md:text-base uppercase">{txn.username || "Unknown"}</div>
                  </td>

                  <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm">
                    <div className="text-slate-600 truncate max-w-[120px] md:max-w-xs">{txn.description || txn.vendor || "-"}</div>
                  </td>

                  <td className="px-4 md:px-6 py-3 md:py-4 text-xs md:text-sm">
                    <span className={`font-bold ${Number(txn.amount) > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {Number(txn.amount) > 0 ? '-' : '+'}₹{Math.abs(Number(txn.amount)).toFixed(2)}
                    </span>
                  </td>

                  <td className="px-4 md:px-6 py-3 md:py-4 text-center">
                    <button
                      onClick={() => setSelectedTxn(txn)}
                      className="text-[10px] md:text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 md:px-3 py-1 md:py-1.5 rounded-lg transition-all"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Transaction Detail Modal */}
      {selectedTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-4 md:p-6 flex justify-between items-center border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800">Transaction Details</h3>
              <button
                onClick={() => setSelectedTxn(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="p-6 md:p-8 max-h-[70vh] overflow-y-auto">
              <div className="flex items-center gap-4 mb-6 md:mb-8">
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl md:text-3xl">
                  👤
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">User</p>
                  <h4 className="text-lg md:text-xl font-bold text-slate-800 uppercase">{selectedTxn.username}</h4>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Amount</p>
                  <p className={`text-xl md:text-2xl font-black ${Number(selectedTxn.amount) > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    ₹{Math.abs(Number(selectedTxn.amount)).toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Date</p>
                  <p className="text-xs md:text-sm font-bold text-slate-700">
                    {selectedTxn.createdAt ? new Date(selectedTxn.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="mb-6 md:mb-8">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Description</p>
                <div className="p-3 md:p-4 bg-slate-50 rounded-2xl text-slate-600 text-xs md:text-sm italic">
                  "{selectedTxn.description || selectedTxn.vendor || 'No description provided'}"
                </div>
              </div>

              {selectedTxn.image && (
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Attached Receipt</p>
                  <div className="relative group overflow-hidden rounded-2xl border-4 border-slate-100 shadow-sm">
                    <img
                      src={selectedTxn.image}
                      alt="Receipt"
                      className="w-full h-32 md:h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <button
                      onClick={() => window.open(selectedTxn.image, '_blank')}
                      className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                    >
                      <span className="bg-white px-3 md:px-4 py-1.5 md:py-2 rounded-xl text-[10px] md:text-xs font-bold shadow-xl">View Original</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 md:p-6 bg-slate-50 flex justify-end">
              <button
                onClick={() => setSelectedTxn(null)}
                className="w-full md:w-auto px-6 py-2.5 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900 transition-all shadow-lg shadow-slate-900/20"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
