import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, AlertCircle, User } from 'lucide-react';
import SharedLayout from '../components/SharedLayout';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Simulate network delay for effect
        setTimeout(() => {
            const success = login(username, password);
            setLoading(false);
            if (success) {
                navigate('/');
            } else {
                setError('Invalid username or password');
            }
        }, 500);
    };

    // The "Create User" button should "NOT do anything" as per request.
    const handleCreateUser = () => {
        console.log("Create user clicked - disabled.");
    };

    return (
        <SharedLayout>
            {/* Login Card Container - Centered by SharedLayout */}
            <div className="sap-welcome text-center mb-12">
                <h2>System Login</h2>
                <p>Secure Access Portal</p>
            </div>

            <div className="bg-white p-10 border border-gray-200 shadow-xl rounded-lg">
                <form className="space-y-6 flex flex-col items-center" onSubmit={handleSubmit}>
                    <div className="space-y-4 w-full">
                        <div>
                            <div className="flex items-center justify-center gap-2 mb-1">
                                <label className="label mb-0">Username</label>
                            </div>
                            <div className="relative group flex items-center">
                                <input
                                    type="text"
                                    required
                                    className="input-field h-12 text-center"
                                    placeholder="Enter username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center justify-center gap-2 mb-1">
                                <label className="label mb-0">Password</label>
                            </div>
                            <div className="relative group flex items-center">
                                <input
                                    type="password"
                                    required
                                    className="input-field h-12 text-center"
                                    placeholder="Enter password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm flex items-center gap-2 font-medium w-full justify-center">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                            {error}
                        </div>
                    )}

                    <div className="flex gap-4 mt-6 w-full">
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary flex-1 py-3 text-base shadow-sm disabled:opacity-50"
                        >
                            {loading ? 'Verifying...' : 'Login'}
                        </button>

                        <button
                            type="button"
                            onClick={handleCreateUser}
                            className="btn flex-1 py-3 text-base shadow-sm bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-300"
                            title="Registration disabled by administrator"
                        >
                            Create Account
                        </button>
                    </div>

                    <p className="text-center text-xs text-gray-400 mt-4">
                        Authorized personnel only.
                    </p>
                </form>
            </div>
        </SharedLayout>
    );
};

export default Login;
