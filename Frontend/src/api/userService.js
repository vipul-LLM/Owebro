// src/api/userService.js
import axiosInstance from "./axiosInstance";

export const registerUser = (formData) => {
  return axiosInstance.post("/users/register", formData);
};

export const loginUser = (data) => {
  return axiosInstance.post("/users/login", data);
};