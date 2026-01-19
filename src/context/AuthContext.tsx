import React, { createContext, useContext, useState } from 'react';

interface AuthContextType {
    isAuthenticated: boolean;
    user: any;
    login: (credentials: any) => Promise<boolean>;
    logout: () => void;
    forgotPassword: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
        return localStorage.getItem('isLoggedIn') === 'true';
    });
    const [user, setUser] = useState<any>(null);

    const login = async (credentials: any) => {
        // Simulating API call
        if (credentials.email === 'admin@foodsaver.com' && credentials.password === 'admin123') {
            setIsAuthenticated(true);
            localStorage.setItem('isLoggedIn', 'true');
            setUser({ name: 'Orlando', email: 'admin@foodsaver.com' });
            return true;
        }
        return false;
    };

    const logout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem('isLoggedIn');
        setUser(null);
    };

    const forgotPassword = async (email: string) => {
        // Simulating password reset email
        console.log('Reset link sent to:', email);
        return true;
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, login, logout, forgotPassword }}>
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
