import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const LoginView: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLogin, setIsLogin] = useState(true);
    const { login, register } = useAuth();
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            setError('Please enter both email and password.');
            return;
        }
        // Basic email validation
        if (!/\S+@\S+\.\S+/.test(email)) {
            setError('Please enter a valid email address.');
            return;
        }
        setError('');
        setIsLoading(true);

        try {
            if (isLogin) {
                await login({ email, password });
            } else {
                await register({ email, password });
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col justify-center items-center p-4">
            <div className="w-full max-w-sm">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-white">DeltaX</h1>
                    <p className="text-gray-400">Demo Trading Platform</p>
                </div>
                
                <div className="bg-gray-800 p-8 rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold text-white text-center mb-6">{isLogin ? 'Log In' : 'Sign Up'}</h2>
                    
                    <form onSubmit={handleSubmit} noValidate>
                        <div className="mb-4">
                            <label className="block text-gray-400 text-sm mb-2" htmlFor="email">
                                Email Address
                            </label>
                            <input
                                className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={isLoading}
                                autoComplete="email"
                            />
                        </div>
                        <div className="mb-6">
                            <label className="block text-gray-400 text-sm mb-2" htmlFor="password">
                                Password
                            </label>
                            <input
                                className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                                id="password"
                                type="password"
                                placeholder="••••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={isLoading}
                                autoComplete={isLogin ? "current-password" : "new-password"}
                            />
                        </div>
                        
                        {error && <p className="text-red-500 text-xs text-center mb-4">{error}</p>}

                        <div className="mb-6">
                            <button
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:shadow-outline transition-colors disabled:bg-blue-800 disabled:cursor-not-allowed flex items-center justify-center"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>}
                                {isLoading ? 'Processing...' : (isLogin ? 'Log In' : 'Create Account')}
                            </button>
                        </div>
                        
                        <div className="text-center">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsLogin(!isLogin);
                                    setError('');
                                }}
                                className="inline-block align-baseline font-bold text-sm text-blue-400 hover:text-blue-300 disabled:opacity-50"
                                disabled={isLoading}
                            >
                                {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Log In'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default LoginView;