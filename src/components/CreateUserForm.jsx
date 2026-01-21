import { useState, useEffect } from "react";
import { getUsers, registerUser } from "../service/users";
import { getAuthData } from "../service/auth";

// Dummy users as fallback
const DUMMY_USERS = [
  { id: 1, username: "john_doe", role: "HR" },
  { id: 2, username: "jane_smith", role: "Manager" },
  { id: 3, username: "bob_wilson", role: "TL" },
];

const CreateUserForm = ({ onSuccess }) => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dataSource, setDataSource] = useState("dummy");
  const [currentUser, setCurrentUser] = useState(null);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role: "user", // Default role
  });

  useEffect(() => {
    fetchUsers();
    const auth = getAuthData();
    if (auth) {
      setCurrentUser(auth);
    }
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);

    const result = await getUsers();
    if (result && result.success) {
      setUsers(result.data.users);
      setDataSource(result.source === 'api' ? 'api' : 'dummy');
    }
    setIsLoading(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await registerUser(formData);

    if (result && result.success) {
      alert("User created successfully");
      if (onSuccess) onSuccess();
      fetchUsers(); // Refresh list from source
    } else {
      alert("Failed to create user");
    }

    setFormData({
      username: "",
      password: "",
      role: "user",
    });
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl shadow-sm border border-slate-100">
        <div className="animate-spin text-3xl mb-2">🔄</div>
        <p className="text-slate-500">Fetching user profiles...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 md:mb-8">
        <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-xl md:text-2xl">
          ➕
        </div>
        <div>
          <h2 className="text-lg md:text-xl font-bold text-slate-800">Add New User</h2>
          <p className="text-xs md:text-sm text-slate-500 font-medium tracking-tight">Create accounts for team members</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6 mb-8 md:mb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div>
            <label className="block text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="e.g. johndoe"
              className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white px-4 py-3 md:py-3.5 rounded-2xl outline-none transition-all font-bold text-slate-800 text-sm md:text-base"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white px-4 py-3 md:py-3.5 rounded-2xl outline-none transition-all font-bold text-slate-800 text-sm md:text-base"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 md:py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black shadow-lg shadow-slate-900/20 transition-all active:scale-[0.98] text-sm md:text-base"
        >
          Create Account
        </button>
      </form>

      {/* User List */}
      <div className="mt-8 md:mt-10">
        <div className="flex justify-between items-center mb-4 ml-1">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Manage Users</h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-600 uppercase border border-blue-100">
            {users.length} Users
          </span>
        </div>

        <div className="bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 text-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[300px]">
              <thead className="bg-slate-100 text-[10px] md:text-xs font-bold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 md:px-6 py-3 md:py-4">Username</th>
                  <th className="px-4 md:px-6 py-3 md:py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user.username} className="hover:bg-white transition-colors">
                      <td className="px-4 md:px-6 py-3 md:py-4">
                        <span className="font-bold text-slate-700 text-sm md:text-base">{user.username.toUpperCase()}</span>
                      </td>
                      <td className="px-4 md:px-6 py-3 md:py-4 text-right">
                        <button className="text-red-500 text-xs md:text-sm font-bold hover:underline transition-all">Delete</button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="2" className="px-6 py-8 text-center text-slate-400 text-xs italic">No users found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateUserForm;

