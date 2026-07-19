import axiosInstance from "./axiosInstance";

export const createGroup = (data) => {
  return axiosInstance.post("/groups", data);
};

export const getUserGroups = () => {
  return axiosInstance.get("/groups");
};

export const getGroupById = (groupId) => {
  return axiosInstance.get(`/groups/${groupId}`);
};

export const addMember = (groupId, memberId) => {
  return axiosInstance.post(`/groups/${groupId}/add-member`, { memberId });
};

export const removeMember = (groupId, memberId) => {
  return axiosInstance.post(`/groups/${groupId}/remove-member`, { memberId });
};

export const deleteGroup = (groupId) => {
  return axiosInstance.delete(`/groups/${groupId}`);
};