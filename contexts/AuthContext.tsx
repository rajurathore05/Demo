import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';

interface User {
    email: string;
}

interface StoredUserCredentials {
    email: string;
    password: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (credentials: StoredUserCredentials) => Promise<void>;
    register: (credentials: StoredUserCredentials) => Promise<void>;
    logout: () => void;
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

    const getUsers = (): Record<string, StoredUserCredentials> => {
        try {
            const users = localStorage.getItem(USERS_STORAGE_KEY);
            return users ? JSON.parse(users) : {};
        } catch (error) {
            console.error("Failed to parse users from localStorage", error);
            return {};
        }
    };

    const saveUsers = (users: Record<string, StoredUserCredentials>) => {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    };

    const loginUser = (userData: User) => {
        localStorage.setItem('loggedInUser', JSON.stringify(userData));
        setUser(userData);
    };
    
    const register = async ({ email, password }: StoredUserCredentials): Promise<void> => {
        const users = getUsers();
        if (users[email]) {
            throw new Error('User with this email already exists.');
        }
        
        users[email] = { email, password };
        saveUsers(users);
        
        // After registering, log the user in automatically
        loginUser({ email });
    };

    const login = async ({ email, password }: StoredUserCredentials): Promise<void> => {
        const users = getUsers();
        const storedUser = users[email];

        if (!storedUser || storedUser.password !== password) {
            throw new Error('Invalid email or password.');
        }
        
        loginUser({ email });
    };

    const logout = () => {
        localStorage.removeItem('loggedInUser');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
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