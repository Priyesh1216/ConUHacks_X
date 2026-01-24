import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, AlertCircle, User } from 'lucide-react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (login(username, password)) {
            navigate('/assistant');
        } else {
            setError('Invalid credentials');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#f0f4f8]">
            <div className="max-w-md w-full space-y-8 glass-panel p-10 bg-white border border-gray-200 shadow-md">
                <div className="text-center">
                    <div className="mx-auto h-16 w-16 bg-[#0a6ed1] rounded flex items-center justify-center shadow-lg mb-6">
                        <Lock className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-[#162645] tracking-tight">Staff Access</h2>
                    <p className="mt-2 text-sm text-[#5e6977]">
                        Secure Vault & Assistant Dashboard
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label className="label">Username</label>
                            <div className="relative group flex items-center">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                                    <User className="h-5 w-5 text-gray-400 group-focus-within:text-[#0a6ed1] transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    className="input-field pl-12 h-12"
                                    placeholder="Enter your username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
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
                        className="btn btn-primary w-full py-3 text-base shadow-sm"
                    >
                        Sign in to Vault
                    </button>

                    <p className="text-center text-xs text-gray-400 mt-4">
                        Session is encrypted and logged for audit purposes.
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;
