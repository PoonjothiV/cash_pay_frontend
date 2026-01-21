import axios from 'axios';

const API_URL = 'http://localhost:5001';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add interceptor to include token
api.interceptors.request.use((config) => {
    const auth = localStorage.getItem('auth');
    if (auth) {
        try {
            const { token } = JSON.parse(auth);
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (e) {
            console.error("Error parsing auth for token", e);
        }
    }
    return config;
});

export const loginApi = async (credentials) => {
    try {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const registerApi = async (userData) => {
    try {
        const response = await api.post('/auth/register', userData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const getUsersApi = async () => {
    try {
        const response = await api.get('/users');
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const createUserFormApi = async (formData) => {
    try {
        const response = await api.post('/users/form', formData);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const getTransactionsApi = async () => {
    try {
        const response = await api.get('/transactions');
        return response.data;
    } catch (error) {
        throw error;
    }
};

// transactionData can be JSON or FormData. 
// If FormData, axios sets Content-Type automatically.
export const createTransaction = async (transactionData) => {
    try {
        // If it's FormData, let axios handle headers. If JSON, header is already set in api.js interceptor.
        // But our api.js sets 'Content-Type': 'application/json' globally.
        // We might need to override it for FormData?
        // Actually, passing FormData to axios usually overrides the default content-type header.
        // Let's rely on that.
        const response = await api.post('/transactions', transactionData, {
            headers: {
                'Content-Type': 'multipart/form-data' // Explicitly set or rely on axios
            }
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

// Balance APIs
export const getBalanceApi = async () => {
    try {
        const response = await api.get('/balance/current');
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const updateBalanceApi = async (data) => {
    try {
        const response = await api.post('/balance/current', data);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// Assignment APIs
export const createAssignmentApi = async (data) => {
    try {
        const response = await api.post('/assignments', data);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const getAssignmentsApi = async () => {
    try {
        const response = await api.get('/assignments');
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const getUserAssignmentsApi = async (userId) => {
    try {
        const response = await api.get(`/assignments/user/${userId}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export default api;
