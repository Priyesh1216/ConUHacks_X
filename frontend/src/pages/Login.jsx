import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, AlertCircle, User } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [isRegistering, setIsRegistering] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const endpoint = isRegistering ? 'http://localhost:8000/auth/register' : 'http://localhost:8000/auth/login';

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, role: 'user' }), // Role ignored on login
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Authentication failed');
            }

            if (isRegistering) {
                // Auto login after register or ask user to login
                setError('');
                setIsRegistering(false); // Switch to login view
                alert("Account created! Please sign in.");
            } else {
                // Login Success
                localStorage.setItem('token', data.access_token);
                // We might need to update auth context here if using useAuth
                // For now, simple redirect
                navigate('/assistant');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#f0f4f8]">
            <div className="max-w-md w-full space-y-8 glass-panel p-10 bg-white border border-gray-200 shadow-md">
                <div className="text-center">
                    <div className="mx-auto h-16 w-16 bg-[#0a6ed1] rounded flex items-center justify-center shadow-lg mb-6">
                        <Lock className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-[#162645] tracking-tight">{isRegistering ? 'Create Account' : 'Staff Access'}</h2>
                    <p className="mt-2 text-sm text-[#5e6977]">
                        {isRegistering ? 'Join the secure vault team' : 'Secure Vault & Assistant Dashboard'}
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label className="label">Email Address</label>
                            <div className="relative group flex items-center">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                                    <User className="h-5 w-5 text-gray-400 group-focus-within:text-[#0a6ed1] transition-colors" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    className="input-field pl-12 h-12"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="label">Password</label>
                            <div className="relative group flex items-center">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                                    <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-[#0a6ed1] transition-colors" />
                                </div>
                                <input
                                    type="password"
                                    required
                                    className="input-field pl-12 h-12"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm flex items-center gap-2 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary w-full py-3 text-base shadow-sm disabled:opacity-50"
                    >
                        {loading ? 'Processing...' : (isRegistering ? 'Create Account' : 'Sign in to Vault')}
                    </button>

                    <div className="text-center mt-4">
                        <button
                            type="button"
                            onClick={() => setIsRegistering(!isRegistering)}
                            className="text-sm font-medium text-[#0a6ed1] hover:text-[#0050a0] transition-colors"
                        >
                            {isRegistering ? 'Already have an account? Sign in' : 'Need an account? Create one'}
                        </button>
                    </div>

                    <p className="text-center text-xs text-gray-400 mt-4">
                        Session is encrypted and logged for audit purposes.
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;
