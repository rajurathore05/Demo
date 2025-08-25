import React, { useState, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';

const AppLogo = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="logoGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
        </defs>
        <polygon points="50,15 90,85 10,85" fill="url(#logoGradient)" />
    </svg>
);

const EyeIcon = ({ visible }: { visible: boolean }) => {
    if (visible) {
        return ( // Eye slashed icon for "Hide Password"
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a9.97 9.97 0 01-2.032 3.971" />
            </svg>
        );
    }
    return ( // Eye icon for "Show Password"
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
    );
};

const LoginView: React.FC = () => {
    const [view, setView] = useState<'login' | 'signup' | 'forgotPassword'>('login');
    const [forgotPasswordStep, setForgotPasswordStep] = useState<'enterEmail' | 'resetPassword'>('enterEmail');
    
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
    
    const { login, register, forgotPassword, userExists } = useAuth();
    
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const validatePassword = (pass: string) => {
        if (pass.length < 8) return 'Password must be at least 8 characters long.';
        if (!/[A-Z]/.test(pass)) return 'Password must contain at least one uppercase letter.';
        if (!/[0-9]/.test(pass)) return 'Password must contain at least one number.';
        return '';
    };

    const handleSignup = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!fullName || !email || !password || !confirmPassword) {
            return setError('Please fill in all fields.');
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            return setError('Please enter a valid email address.');
        }
        const passwordError = validatePassword(password);
        if (passwordError) {
            return setError(passwordError);
        }
        if (password !== confirmPassword) {
            return setError('Passwords do not match.');
        }

        setIsLoading(true);
        try {
            await register({ fullName, email, password });
            setSuccess('Registration successful! Please log in.');
            setView('login');
            // Clear form fields
            setFullName('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleLogin = async (e: FormEvent) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            return setError('Please enter both email and password.');
        }
        
        setIsLoading(true);
        try {
            await login({ email, password });
            // On success, the AuthProvider will handle the redirect.
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleForgotPassword = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        if (forgotPasswordStep === 'enterEmail') {
            if (!email) {
                 setIsLoading(false);
                 return setError('Please enter your email address.');
            }
            if (await userExists(email)) {
                setSuccess('Account found. You can now reset your password.');
                setForgotPasswordStep('resetPassword');
            } else {
                setError('No account found with that email address.');
            }
        } else { // resetPassword step
            const passwordError = validatePassword(password);
            if (passwordError) {
                setIsLoading(false);
                return setError(passwordError);
            }
            if (password !== confirmPassword) {
                setIsLoading(false);
                return setError('Passwords do not match.');
            }
            try {
                await forgotPassword(email, password);
                setSuccess('Password has been reset successfully. Please log in.');
                setView('login');
                setPassword('');
                setConfirmPassword('');
            } catch (err: any) {
                setError(err.message || 'An unexpected error occurred.');
            }
        }
        setIsLoading(false);
    };

    const switchView = (newView: 'login' | 'signup' | 'forgotPassword') => {
        setError('');
        setSuccess('');
        setFullName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setIsPasswordVisible(false);
        setIsConfirmPasswordVisible(false);
        setView(newView);
        if (newView === 'forgotPassword') {
            setForgotPasswordStep('enterEmail');
        }
    };

    const renderLoginForm = () => (
        <form onSubmit={handleLogin} noValidate>
            <div className="mb-4">
                <label className="block text-gray-400 text-sm mb-2" htmlFor="login-email">Email Address</label>
                <input className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-orange-500" id="login-email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={isLoading} autoComplete="email" />
            </div>
            <div className="mb-4">
                <label className="block text-gray-400 text-sm mb-2" htmlFor="login-password">Password</label>
                <div className="relative">
                    <input className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 pr-10 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-orange-500" id="login-password" type={isPasswordVisible ? 'text' : 'password'} placeholder="••••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={isLoading} autoComplete="current-password" />
                    <button type="button" onClick={() => setIsPasswordVisible(!isPasswordVisible)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-orange-500" title={isPasswordVisible ? 'Hide Password' : 'Show Password'} aria-label={isPasswordVisible ? 'Hide Password' : 'Show Password'}>
                        <EyeIcon visible={isPasswordVisible} />
                    </button>
                </div>
            </div>
            <div className="text-right mb-6">
                <button type="button" onClick={() => switchView('forgotPassword')} className="text-sm text-orange-400 hover:text-orange-300" disabled={isLoading}>Forgot Password?</button>
            </div>
            <div className="mb-6">
                <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:shadow-outline transition-colors disabled:bg-orange-800 disabled:cursor-not-allowed flex items-center justify-center" type="submit" disabled={isLoading}>
                    {isLoading ? 'Processing...' : 'Log In'}
                </button>
            </div>
            <div className="text-center">
                <button type="button" onClick={() => switchView('signup')} className="font-bold text-sm text-orange-400 hover:text-orange-300" disabled={isLoading}>
                    Need an account? Sign Up
                </button>
            </div>
        </form>
    );

     const renderSignupForm = () => (
        <form onSubmit={handleSignup} noValidate>
            <div className="mb-4">
                <label className="block text-gray-400 text-sm mb-2" htmlFor="signup-fullname">Full Name</label>
                <input className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-orange-500" id="signup-fullname" type="text" placeholder="John Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} required disabled={isLoading} autoComplete="name" />
            </div>
            <div className="mb-4">
                <label className="block text-gray-400 text-sm mb-2" htmlFor="signup-email">Email Address</label>
                <input className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-orange-500" id="signup-email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={isLoading} autoComplete="email" />
            </div>
            <div className="mb-4">
                <label className="block text-gray-400 text-sm mb-2" htmlFor="signup-password">Password</label>
                <div className="relative">
                    <input className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 pr-10 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-orange-500" id="signup-password" type={isPasswordVisible ? 'text' : 'password'} placeholder="••••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={isLoading} autoComplete="new-password" />
                    <button type="button" onClick={() => setIsPasswordVisible(!isPasswordVisible)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-orange-500" title={isPasswordVisible ? 'Hide Password' : 'Show Password'} aria-label={isPasswordVisible ? 'Hide Password' : 'Show Password'}>
                        <EyeIcon visible={isPasswordVisible} />
                    </button>
                </div>
                 <p className="text-xs text-gray-500 mt-1">Min 8 chars, 1 uppercase, 1 number.</p>
            </div>
            <div className="mb-6">
                <label className="block text-gray-400 text-sm mb-2" htmlFor="signup-confirm-password">Confirm Password</label>
                <div className="relative">
                    <input className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 pr-10 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-orange-500" id="signup-confirm-password" type={isConfirmPasswordVisible ? 'text' : 'password'} placeholder="••••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required disabled={isLoading} autoComplete="new-password" />
                    <button type="button" onClick={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-orange-500" title={isConfirmPasswordVisible ? 'Hide Password' : 'Show Password'} aria-label={isConfirmPasswordVisible ? 'Hide Password' : 'Show Password'}>
                        <EyeIcon visible={isConfirmPasswordVisible} />
                    </button>
                </div>
            </div>
            <div className="mb-6">
                <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:shadow-outline transition-colors disabled:bg-orange-800 disabled:cursor-not-allowed flex items-center justify-center" type="submit" disabled={isLoading}>
                     {isLoading ? 'Processing...' : 'Create Account'}
                </button>
            </div>
            <div className="text-center">
                <button type="button" onClick={() => switchView('login')} className="font-bold text-sm text-orange-400 hover:text-orange-300" disabled={isLoading}>
                    Already have an account? Log In
                </button>
            </div>
        </form>
    );

    const renderForgotPasswordForm = () => (
        <form onSubmit={handleForgotPassword} noValidate>
            {forgotPasswordStep === 'enterEmail' ? (
                 <div className="mb-4">
                    <label className="block text-gray-400 text-sm mb-2" htmlFor="forgot-email">Email Address</label>
                    <input className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-orange-500" id="forgot-email" type="email" placeholder="Enter your registered email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={isLoading} autoComplete="email" />
                </div>
            ) : (
                <>
                <div className="mb-4">
                    <label className="block text-gray-400 text-sm mb-2" htmlFor="reset-password">New Password</label>
                    <div className="relative">
                        <input className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 pr-10 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-orange-500" id="reset-password" type={isPasswordVisible ? 'text' : 'password'} placeholder="••••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={isLoading} autoComplete="new-password" />
                        <button type="button" onClick={() => setIsPasswordVisible(!isPasswordVisible)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-orange-500" title={isPasswordVisible ? 'Hide Password' : 'Show Password'} aria-label={isPasswordVisible ? 'Hide Password' : 'Show Password'}>
                            <EyeIcon visible={isPasswordVisible} />
                        </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Min 8 chars, 1 uppercase, 1 number.</p>
                </div>
                 <div className="mb-6">
                    <label className="block text-gray-400 text-sm mb-2" htmlFor="reset-confirm-password">Confirm New Password</label>
                    <div className="relative">
                        <input className="w-full bg-gray-900 border border-gray-700 rounded-md py-2 px-3 pr-10 text-white leading-tight focus:outline-none focus:ring-2 focus:ring-orange-500" id="reset-confirm-password" type={isConfirmPasswordVisible ? 'text' : 'password'} placeholder="••••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required disabled={isLoading} autoComplete="new-password" />
                         <button type="button" onClick={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-orange-500" title={isConfirmPasswordVisible ? 'Hide Password' : 'Show Password'} aria-label={isConfirmPasswordVisible ? 'Hide Password' : 'Show Password'}>
                            <EyeIcon visible={isConfirmPasswordVisible} />
                        </button>
                    </div>
                </div>
                </>
            )}
             <div className="mb-6">
                <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:shadow-outline transition-colors disabled:bg-orange-800 disabled:cursor-not-allowed flex items-center justify-center" type="submit" disabled={isLoading}>
                    {isLoading ? 'Processing...' : (forgotPasswordStep === 'enterEmail' ? 'Find Account' : 'Reset Password')}
                </button>
            </div>
            <div className="text-center">
                <button type="button" onClick={() => switchView('login')} className="font-bold text-sm text-orange-400 hover:text-orange-300" disabled={isLoading}>
                    Back to Log In
                </button>
            </div>
        </form>
    );

    const getTitle = () => {
        if (view === 'login') return 'Log In';
        if (view === 'signup') return 'Create Account';
        if (view === 'forgotPassword') return 'Reset Password';
        return '';
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col justify-center items-center p-4">
            <div className="w-full max-w-sm">
                <div className="text-center mb-8">
                    <AppLogo className="w-16 h-16 mx-auto mb-4" />
                    <h1 className="text-4xl font-bold text-white">DeltaX</h1>
                    <p className="text-gray-400">Demo Trading Platform</p>
                </div>
                
                <div className="bg-gray-800 p-8 rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold text-white text-center mb-6">{getTitle()}</h2>
                    
                    {error && <p className="text-red-500 text-xs text-center mb-4 bg-red-900/20 p-2 rounded-md">{error}</p>}
                    {success && <p className="text-green-400 text-xs text-center mb-4 bg-green-900/20 p-2 rounded-md">{success}</p>}
                    
                    {view === 'login' && renderLoginForm()}
                    {view === 'signup' && renderSignupForm()}
                    {view === 'forgotPassword' && renderForgotPasswordForm()}
                </div>
            </div>
        </div>
    );
};

export default LoginView;