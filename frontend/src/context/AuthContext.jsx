import { createContext, useContext, useState } from "react";
import axiosClient from "../api/axiosClient";

const AuthContext=createContext();
export const AuthProvider=({children})=>{
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('user');
        if (!saved) return null;
        try {
            return JSON.parse(saved);
        } catch {
            localStorage.removeItem('user');
            return null;
        }
    });
    const [token, setToken] = useState(() => localStorage.getItem('token'));

    const storeAuth = (data) => {
        const authUser = {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
        };
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(authUser));
        setToken(data.token);
        setUser(authUser);
        return authUser;
    };

    const login=async(email,password)=>{
        const{data}=await axiosClient.post('/auth/login', { email, password });
        return storeAuth(data);
    };
    const register = async (payload) => {
    const { data } = await axiosClient.post('/auth/register', payload);
    return storeAuth(data);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);