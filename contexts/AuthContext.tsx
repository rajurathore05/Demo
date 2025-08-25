import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';

interface User {
    email: string;
}

interface StoredUser {
    fullName: string;
    email: string;
    password: string; // In a real app, this would be a hash
}

interface LoginCredentials {
    email: string;
    password: string;
}

interface RegisterCredentials {
    fullName: string;
    email: string;
    password: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (credentials: LoginCredentials) => Promise<void>;
    register: (credentials: RegisterCredentials) => Promise<void>;
    logout: () => void;
    forgotPassword: (email: string, newPassword: string) => Promise<void>;
    userExists: (email: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_STORAGE_KEY = 'deltaXUsers';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for a logged-in user in localStorage on initial load
        try {
            const storedUser = localStorage.getItem('loggedInUser');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        } catch (error) {
            console.error("Failed to parse user from localStorage", error);
            localStorage.removeItem('loggedInUser');
        } finally {
            setLoading(false);
        }
    }, []);

    const getUsers = (): Record<string, StoredUser> => {
        try {
            const users = localStorage.getItem(USERS_STORAGE_KEY);
            return users ? JSON.parse(users) : {};
        } catch (error) {
            console.error("Failed to parse users from localStorage", error);
            return {};
        }
    };

    const saveUsers = (users: Record<string, StoredUser>) => {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    };

    const loginUser = (userData: User) => {
        localStorage.setItem('loggedInUser', JSON.stringify(userData));
        setUser(userData);
    };
    
    const register = async ({ fullName, email, password }: RegisterCredentials): Promise<void> => {
        // Simulate network delay
        await new Promise(res => setTimeout(res, 500));
        const users = getUsers();
        if (users[email]) {
            throw new Error('User with this email already exists.');
        }
        
        users[email] = { fullName, email, password };
        saveUsers(users);
        // Do not log in after registration, user should be redirected to login page
    };

    const login = async ({ email, password }: LoginCredentials): Promise<void> => {
        // Simulate network delay
        await new Promise(res => setTimeout(res, 500));
        const users = getUsers();
        const storedUser = users[email];

        if (!storedUser || storedUser.password !== password) {
            throw new Error('Invalid email or password.');
        }
        
        loginUser({ email });
    };

    const forgotPassword = async (email: string, newPassword: string): Promise<void> => {
        // Simulate network delay
        await new Promise(res => setTimeout(res, 500));
        const users = getUsers();
        if (!users[email]) {
            throw new Error('No user found with this email.');
        }
        users[email].password = newPassword;
        saveUsers(users);
    };

    const userExists = async (email: string): Promise<boolean> => {
        // Simulate network delay
        await new Promise(res => setTimeout(res, 500));
        const users = getUsers();
        return !!users[email];
    };

    const logout = () => {
        localStorage.removeItem('loggedInUser');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, forgotPassword, userExists }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
