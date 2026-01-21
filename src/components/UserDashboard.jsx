import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SpendForm from "./SpendForm";
import TransactionHistory from "./TransactionHistory";
import { getUserAssignmentsApi, getTransactionsApi } from "../api";

const UserDashboard = () => {
  const navigate = useNavigate();
  // Get auth directly from storage - assuming auth.js updated to store ID
  const auth = JSON.parse(localStorage.getItem("auth"));

  const [user, setUser] = useState({
    id: auth?.id || auth?.user?.id,
    username: auth?.username || auth?.user?.username || "",
    balance: 0,
    role: auth?.role || auth?.user?.role || ""
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!auth || auth.role !== "user") {
      navigate("/");
      return;
    }

    if (auth.id) {
      fetchBalance(auth.id);
    } else {
      // Fallback if ID invalid or old login
      console.warn("No user ID found in auth, please re-login");
    }

  }, [auth?.id, navigate]);

  const fetchBalance = async (userId) => {
    setLoading(true);
    try {
      // 1. Get Assignments (Credits)
      const assignmentsResult = await getUserAssignmentsApi(userId);
      let totalAssigned = 0;
      if (assignmentsResult.success) {
        totalAssigned = assignmentsResult.data.reduce((sum, item) => sum + Number(item.amount), 0);
      }

      // 2. Get Transactions (Debits) - Backend usually has 'credit' and 'debit'.
      // Step 356 Model: type: ENUM('credit', 'debit').
      // Assign Amount module creates 'Assignment' record. 
      // Does it ALSO create a 'Transaction' record?
      // In users.js `assignAmount`, I commented out createTransaction logic in Step 320 to use `createAssignmentApi`.
      // So `Assignments` table tracks credits. `Transactions` table tracks debits (spends).
      // Valid approach: Balance = Sum(Assignments) - Sum(Transactions where type='debit' and userId=me).

      const transactionsResult = await getTransactionsApi();
      let totalSpent = 0;
      if (transactionsResult.success) {
        // Filter by current user and include 'debit' OR 'SPEND'
        const mySpends = transactionsResult.data.filter(t =>
          Number(t.userId) === Number(userId) && (t.type === 'debit' || t.type === 'SPEND')
        );
        totalSpent = mySpends.reduce((sum, item) => sum + Number(item.amount), 0);
      }

      const netBalance = totalAssigned - totalSpent;

      // Update user state with balance AND assignments list
      setUser(prev => ({
        ...prev,
        balance: netBalance,
        assignments: assignmentsResult.success ? assignmentsResult.data : []
      }));

    } catch (error) {
      console.error("Failed to fetch balance", error);
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("auth");
    navigate("/");
  };

  if (loading) {
    return <div className="p-6">Loading data...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top Bar */}
      <div className="bg-gray-800 text-white px-6 py-4 flex justify-between items-center">
        <h2 className="text-lg font-semibold">
          Welcome, {user.username}
        </h2>
        <button
          onClick={handleLogout}
          className="text-red-400 hover:text-red-600"
        >
          Logout
        </button>
      </div>

      {/* Content */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          {/* Balance Card */}
          <div className="bg-white p-6 rounded shadow">
            <h3 className="text-lg font-semibold mb-2">
              Current Balance
            </h3>
            <p className="text-2xl font-bold text-green-600">
              ₹{user.balance.toFixed(2)}
            </p>
          </div>

          {/* Spend Form */}
          <SpendForm user={user} setUser={setUser} />

          {/* Recent Assignments */}
          <div className="bg-white p-6 rounded shadow">
            <h3 className="text-lg font-semibold mb-4">Assignment History</h3>
            {user.assignments && user.assignments.length > 0 ? (
              <ul className="space-y-3">
                {user.assignments.map((assign) => (
                  <li key={assign.id} className="flex justify-between border-b pb-2">
                    <div>
                      <p className="font-medium text-gray-800">{assign.remark || "Assigned Amount"}</p>
                      <p className="text-xs text-gray-500">{new Date(assign.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className="text-green-600 font-bold">+₹{assign.amount}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">No assignments yet.</p>
            )}
          </div>
        </div>

        {/* Transaction History Column */}
        <div>
          <TransactionHistory filterUserId={user.id} />
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
