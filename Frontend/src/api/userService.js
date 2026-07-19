// src/api/userService.js
import axiosInstance from "./axiosInstance";

export const registerUser = (formData) => {
  return axiosInstance.post("/users/register", formData);
};

export const loginUser = (data) => {
  return axiosInstance.post("/users/login", data);
};
export const getCurrentUser = () => {
  return axiosInstance.get("/users/current-user");
};
export const findUserByEmail = (email) => {
  return axiosInstance.get(`/users/find-by-email?email=${encodeURIComponent(email)}`);
};
export const logoutUser = () => {
  return axiosInstance.post("/users/logout");
};

export const changePassword = (data) => {
  return axiosInstance.post("/users/change-password", data);
};

export const updateAccountDetails = (data) => {
  return axiosInstance.patch("/users/update-account", data);
};

export const updateAvatar = (formData) => {
  return axiosInstance.patch("/users/update-avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};