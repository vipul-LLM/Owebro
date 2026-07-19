import axiosInstance from "./axiosInstance";

export const createSettlement = (groupId, data) => {
  return axiosInstance.post(`/settlements/group/${groupId}`, data);
};

export const getGroupSettlements = (groupId) => {
  return axiosInstance.get(`/settlements/group/${groupId}`);
};

export const deleteSettlement = (settlementId) => {
  return axiosInstance.delete(`/settlements/${settlementId}`);
};