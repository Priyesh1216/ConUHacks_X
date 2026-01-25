import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for persisted user on mount
        const storedUser = localStorage.getItem('sap_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = (username, password) => {
        // Hardcoded credentials
        if (username === 'admin' && password === 'admin') {
            const userData = { username: 'admin', role: 'admin' };
            setUser(userData);
            localStorage.setItem('sap_user', JSON.stringify(userData));
            return true;
        }
        if (username === 'user' && password === 'user') {
            const userData = { username: 'user', role: 'user' };
            setUser(userData);
            localStorage.setItem('sap_user', JSON.stringify(userData));
            return true;
        }
        return false;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('sap_user');
    };

    if (loading) {
        return <div>Loading...</div>; // Or a spinner
    }

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
