import { useState, useEffect } from "react";
import { getUsers, assignAmount as assignAmountService } from "../service/users";
import { getBalanceApi } from "../api";

// Dummy users as fallback
const DUMMY_USERS = [
  { id: 1, username: "john_doe", role: "HR", balance: 5000 },
  { id: 2, username: "jane_smith", role: "Manager", balance: 8000 },
  { id: 3, username: "bob_wilson", role: "TL", balance: 6000 },
];

const DUMMY_BALANCE = 50000;

const AssignAmountForm = ({ onSuccess }) => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [amount, setAmount] = useState("");
  const [adminBalance, setAdminBalance] = useState(DUMMY_BALANCE);
  const [isLoading, setIsLoading] = useState(true);
  const [dataSource, setDataSource] = useState("dummy");

  useEffect(() => {
    fetchData();
  }, []);



  const fetchData = async () => {
    setIsLoading(true);

    try {
      const [usersResult, balanceResult] = await Promise.all([
        getUsers(),
        getBalanceApi()
      ]);

      if (usersResult && usersResult.success) {
        setUsers(usersResult.data.users || []); // Ensure array
      }

      if (balanceResult && balanceResult.success) {
        setAdminBalance(balanceResult.data.balance);
        setDataSource("api");
      }
    } catch (error) {
      console.error("Failed to fetch data", error);
      // Fallback or Alert? User wants "No Dummy Data if API works"
      // If API fails, maybe keep loading or show error?
      // Let's keep existing dummy logic ONLY if API throws.
      setDataSource("dummy");
    }

    setIsLoading(false);
  };

  const handleAssign = async (e) => {
    e.preventDefault();

    const assignAmount = Number(amount);

    if (!selectedUser || assignAmount <= 0) {
      alert("Please select user and enter valid amount");
      return;
    }

    if (assignAmount > adminBalance) {
      alert("Insufficient admin balance");
      return;
    }

    const result = await assignAmountService(Number(selectedUser), assignAmount, adminBalance);

    // Check implementation of assignAmountService in users.js -> it calls API.
    // However, we modified controller to return { success: true, count: ..., newBalance: ... }
    // We should parse that.

    if (result && result.success) {
      alert("Amount assigned successfully");
      // Refetch to get updated balance
      fetchData();
      if (onSuccess) onSuccess();
      setAmount("");
      setSelectedUser("");
    } else {
      // Show backend error message if available
      alert(result.message || "Failed to assign amount");
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded shadow max-w-lg">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center gap-3 mb-6 md:mb-8">
        <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center text-xl md:text-2xl">
          🎯
        </div>
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-800">Assign Amount</h2>
          <p className="text-xs md:text-sm text-slate-500 font-medium tracking-tight">Allocate funds to user wallets</p>
        </div>
      </div>

      <form onSubmit={handleAssign} className="space-y-4 md:space-y-6">
        <div>
          <label className="block text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">
            Select User
          </label>
          <div className="relative">
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white px-4 py-3 md:py-3.5 rounded-2xl outline-none transition-all font-bold text-slate-800 text-sm md:text-base appearance-none cursor-pointer"
              required
            >
              <option value="">Choose a user...</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.username.toUpperCase()}
                </option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
              ▼
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">
            Amount to Add (₹)
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white pl-8 pr-4 py-3 md:py-3.5 rounded-2xl outline-none transition-all font-bold text-slate-800 text-sm md:text-base"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 md:py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.98] mt-2 md:mt-4 text-sm md:text-base"
        >
          Confirm Assignment
        </button>
      </form>
    </div>
  );
};

export default AssignAmountForm;

