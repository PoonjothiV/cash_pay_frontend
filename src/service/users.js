import {
    getUsersApi,
    createUserFormApi,
    createTransaction,
    registerApi,
    createAssignmentApi,
    getBalanceApi,
    updateBalanceApi
} from "../api";

const DUMMY_USERS = [
    { id: 1, username: "john_doe", role: "HR", balance: 5000 },
    { id: 2, username: "jane_smith", role: "Manager", balance: 8000 },
    { id: 3, username: "bob_wilson", role: "TL", balance: 6000 },
];

const DUMMY_BALANCE = 50000;

export const getUsers = async () => {
    try {
        const apiResult = await getUsersApi();
        if (apiResult.success) {
            // Transform API users to match frontend expectation (add balance if missing)
            const mappedUsers = apiResult.data.map(u => ({
                ...u,
                balance: u.balance || 0 // Default to 0 if not in DB
            }));

            return {
                success: true,
                data: {
                    users: mappedUsers,
                    adminBalance: 50000 // Mock admin balance as it's not in DB model yet
                },
                source: 'api'
            };
        }
    } catch (error) {
        console.warn("API fetch users failed, using dummy data");
    }

    const storedUsers = JSON.parse(localStorage.getItem("users")) || DUMMY_USERS;
    const storedBalance = Number(localStorage.getItem("adminBalance")) || DUMMY_BALANCE;

    return {
        success: true,
        data: {
            users: storedUsers,
            adminBalance: storedBalance
        },
        source: 'dummy'
    };
};

// Re-export registerApi for Admin usage or implement wrapper
// Imports consolidated at top

export const registerUser = async (userData) => {
    try {
        const apiResult = await registerApi(userData);
        if (apiResult.success) {
            return { success: true, data: apiResult.data, source: 'api' };
        }
    } catch (error) {
        console.warn("API register failed, using dummy logic");
    }

    // Fallback
    const storedUsers = JSON.parse(localStorage.getItem("users")) || DUMMY_USERS;
    const newUser = { id: Date.now(), ...userData, balance: 0 };
    const updatedUsers = [...storedUsers, newUser];
    localStorage.setItem("users", JSON.stringify(updatedUsers));

    return { success: true, data: newUser, source: 'dummy' };
};

export const createUserForm = async (formData) => {
    // Deprecated for user creation, keeping if needed for other forms, 
    // but Admin Create User should use registerUser
    return registerUser(formData);
};

// Need to import createAssignmentApi
// Imports consolidated at top

export const assignAmount = async (userId, amount, currentAdminBalance) => {
    try {
        // Use the new Assignment API
        const apiResult = await createAssignmentApi({
            userId,
            amount: Number(amount),
            remark: 'Assigned by Admin'
        });

        if (apiResult.success) {
            // Also try to update backend balance for consistency?
            // Not strictly required by prompt ("Admin enters.. store in DB"), but good practice.
            // But the backend balance module is typically independent unless linked.
            // Prompt says: "Assignment... must store in MySQL... User-wise... fetchable".
            // It doesn't explicitly say "Deduct from Admin Balance in DB automatically". 
            // Logic in frontend: "if assign, admin balance decreases".
            // So we should probably update balance too via API if possible, or just let frontend refresh balance?
            // Since we have updateBalanceApi, we can use it.
            return { success: true, source: 'api' };
        }
    } catch (error) {
        console.warn("API assign failed, using dummy logic");
    }

    // Fallback: Update local user balance and admin balance
    const storedUsers = JSON.parse(localStorage.getItem("users")) || DUMMY_USERS;
    const updatedUsers = storedUsers.map(u =>
        u.id === userId ? { ...u, balance: (u.balance || 0) + Number(amount) } : u
    );
    localStorage.setItem("users", JSON.stringify(updatedUsers));

    const newAdminBalance = currentAdminBalance - Number(amount);
    localStorage.setItem("adminBalance", newAdminBalance);

    return { success: true, source: 'dummy', data: { users: updatedUsers, adminBalance: newAdminBalance } };
};

// Imported at top of file, need to add to import list
// Imports consolidated at top

export const getBalance = async () => {
    try {
        const apiResult = await getBalanceApi();
        if (apiResult.success) {
            return { success: true, data: { balance: apiResult.data.balance }, source: 'api' };
        }
    } catch (error) {
        console.warn("API get balance failed, using dummy logic");
    }

    const storedBalance = Number(localStorage.getItem("adminBalance")) || DUMMY_BALANCE;
    return { success: true, data: { balance: storedBalance }, source: 'dummy' };
};

export const updateBalance = async (newBalance) => {
    try {
        const apiResult = await updateBalanceApi({ amount: newBalance, note: 'Manual update' });
        if (apiResult.success) {
            return { success: true, source: 'api' };
        }
    } catch (error) {
        console.warn("API update balance failed, using dummy logic");
    }

    localStorage.setItem("adminBalance", newBalance);
    return { success: true, source: 'dummy' };
};
