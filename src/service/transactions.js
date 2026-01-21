import { getTransactionsApi, createTransaction as createTransactionApi } from "../api";

export const getTransactions = async () => {
    try {
        const apiResult = await getTransactionsApi();
        if (apiResult.success) {
            return {
                success: true,
                data: apiResult.data,
                source: 'api'
            };
        }
        return { success: false, message: "Failed to fetch transactions" };
    } catch (error) {
        console.error("API fetch failed:", error);
        return { success: false, message: error.message || "API fetch failed" };
    }
};

export const createTransaction = async (transactionData) => {
    try {
        const apiResult = await createTransactionApi(transactionData);
        if (apiResult.success) {
            return { success: true, data: apiResult.data };
        }
        return { success: false, message: apiResult.message || "Failed to create transaction" };
    } catch (error) {
        console.error("API create failed:", error);
        return { success: false, message: error.response?.data?.message || error.message || "API create failed" };
    }
};
