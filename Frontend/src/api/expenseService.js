import axiosInstance from "./axiosInstance";

export const createExpense = (groupId, data) => {
  return axiosInstance.post(`/expenses/group/${groupId}`, data);
};

export const getGroupExpenses = (groupId) => {
  return axiosInstance.get(`/expenses/group/${groupId}`);
};

export const getGroupBalances = (groupId) => {
  return axiosInstance.get(`/expenses/group/${groupId}/balances`);
};

export const deleteExpense = (expenseId) => {
  return axiosInstance.delete(`/expenses/${expenseId}`);
};