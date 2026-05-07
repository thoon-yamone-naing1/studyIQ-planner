import axios from "axios";
import type { Login } from "../model/LoginDto";
import type { RegisterDto } from "../model/RegisterDto";

const AUTH_BACKEND_URL = "http://localhost:8080/api/auth";

export const loginApiCall = ( login : Login ) =>
    axios.post<string>(`${AUTH_BACKEND_URL}/login`, login);

export const registerApiCall = (register: RegisterDto) => {
  return axios.post(`${AUTH_BACKEND_URL}/register`, register);
};

export const setRoleName = ( roleName : string ) =>
    sessionStorage.setItem("roleName", roleName);

export const getRoleName = () =>
    sessionStorage.getItem("roleName");

export const setToken = ( token : string ) =>
    localStorage.setItem("token", token);

export const getToken = () =>
    localStorage.getItem("token");

export const setLoggedInUserName = ( username : string ) =>
    sessionStorage.setItem("loggedInUserName", username);

export const getLoggedInUserName = () =>
    sessionStorage.getItem("loggedInUserName");

export const isLoggedIn = () =>
    getLoggedInUserName() !== null;


export const isAdmin = () =>
    getRoleName() === "ROLE_ADMIN";

export const isUser = () =>
    getRoleName() === "ROLE_USER";

export const isGuest = () =>
    getRoleName() === "ROLE_GUEST";