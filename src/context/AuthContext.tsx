import React, { createContext, useContext, useState } from 'react';

interface AuthContextType {
    isAuthenticated: boolean;
    user: any;
    setAuthenticated: (value: boolean) => void;
    login: (credentials: any) => Promise<boolean>;
    logout: () => void;
    forgotPassword: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
        const hasToken = !!(
            localStorage.getItem('accessToken') ||
            localStorage.getItem('token') ||
            sessionStorage.getItem('accessToken') ||
            sessionStorage.getItem('token')
        );
        const isLoggedIn =
            localStorage.getItem('isLoggedIn') === 'true' ||
            sessionStorage.getItem('isLoggedIn') === 'true';
        return isLoggedIn || hasToken;
    });
    const [user, setUser] = useState<any>(null);

    const setAuthenticated = (value: boolean) => {
        setIsAuthenticated(value);
        if (value) {
            const name = localStorage.getItem('userName') || sessionStorage.getItem('userName');
            const email = localStorage.getItem('userEmail') || sessionStorage.getItem('userEmail');
            if (name || email) {
                setUser({ name, email });
            }
        }
    };

    const login = async (credentials: any) => {
        // Allowing any login for development/demo purposes
        if (credentials.email && credentials.password) {
            setIsAuthenticated(true);
            localStorage.setItem('isLoggedIn', 'true');
            setUser({ name: 'Orlando', email: credentials.email });
            return true;
        }
        return false;
    };

    const logout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('token');
        sessionStorage.removeItem('isLoggedIn');
        sessionStorage.removeItem('accessToken');
        sessionStorage.removeItem('token');
        setUser(null);
    };

    const forgotPassword = async (email: string) => {
        // Simulating password reset email
        console.log('Reset link sent to:', email);
        return true;
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, setAuthenticated, login, logout, forgotPassword }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
