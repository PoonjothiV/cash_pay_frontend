import { useState, useEffect } from "react";
import { getBalance, updateBalance } from "../service/users";

const CurrentBalanceForm = ({ onSuccess, onClose }) => {
  const [balance, setBalance] = useState(0);
  const [inputBalance, setInputBalance] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const presets = [1000, 5000, 10000, 50000];

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    setIsLoading(true);
    const result = await getBalance();
    if (result && result.success) {
      setBalance(result.data.balance);
    }
    setIsLoading(false);
  };

  const handleTopup = async (amountToAdd) => {
    setIsSubmitting(true);
    const newTotal = Number(balance) + Number(amountToAdd);
    const result = await updateBalance(newTotal);

    if (result && result.success) {
      setBalance(newTotal);
      if (onSuccess) onSuccess();
    } else {
      alert("Failed to update balance");
    }
    setIsSubmitting(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputBalance || isNaN(inputBalance)) return;

    setIsSubmitting(true);
    const amountToAdd = Number(inputBalance);
    const newTotal = Number(balance) + amountToAdd;
    const result = await updateBalance(newTotal);

    if (result && result.success) {
      setBalance(newTotal);
      if (onSuccess) onSuccess();
      setInputBalance("");
      alert(`₹${amountToAdd.toLocaleString()} added successfully`);
    } else {
      alert("Failed to update balance");
    }
    setIsSubmitting(false);
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin text-3xl mb-2">🔄</div>
        <p className="text-slate-500">Fetching current wallet...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="text-center mb-8">
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Total Available</p>
        <h2 className="text-4xl font-black text-slate-800">₹{balance.toLocaleString()}</h2>
      </div>

      {/* Manual Input - Primary Option */}
      <form onSubmit={handleSubmit} className="space-y-4 mb-8">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">Enter Amount to Add</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
            <input
              type="number"
              value={inputBalance}
              onChange={(e) => setInputBalance(e.target.value)}
              placeholder="Enter amount (e.g. 50000)"
              className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white pl-8 pr-4 py-4 rounded-2xl outline-none transition-all font-bold text-slate-800 text-lg"
              required
              autoFocus
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !inputBalance}
          className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.98] disabled:opacity-50"
        >
          {isSubmitting ? "Updating..." : "Add to Balance"}
        </button>
      </form>

      {/* Quick Add Presets - Secondary Option */}
      <div className="relative mb-6 text-center">
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-slate-100"></div>
        <span className="relative z-10 bg-white px-4 text-xs font-bold text-slate-400 uppercase">Or Quick Add</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {presets.map((amount) => (
          <button
            key={amount}
            onClick={() => handleTopup(amount)}
            disabled={isSubmitting}
            className="py-3 px-4 bg-white border-2 border-slate-100 rounded-2xl font-bold text-slate-700 hover:border-emerald-500 hover:text-emerald-600 hover:shadow-lg hover:shadow-emerald-500/10 transition-all active:scale-95 disabled:opacity-50"
          >
            + ₹{amount.toLocaleString()}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CurrentBalanceForm;

