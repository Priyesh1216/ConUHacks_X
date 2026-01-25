import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft } from 'lucide-react';
import '../pages/LandingPage.css'; // Ensure styles are available

const SharedLayout = ({ children, title, showBackButton = false, maxWidth = '700px' }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="sap-app">
            {/* Header */}
            <header className="sap-header">
                <div className="sap-header-left">
                    {showBackButton && (
                        <button
                            onClick={() => navigate('/')}
                            className="p-1 hover:bg-gray-100 rounded-full mr-2"
                            title="Back to Home"
                        >
                            <ArrowLeft size={20} className="text-[#32363a]" />
                        </button>
                    )}
                    <h1>SAP Internal Tool</h1>
                    <span>Hackathon Prototype</span>
                </div>
                <div className="sap-header-right">
                    <span className="sap-user-name">{user?.username} ({user?.role})</span>
                    <button onClick={handleLogout} className="sap-logout-btn">Logout</button>
                </div>
            </header>

            {/* Main Content */}
            <main className="sap-container" style={{ maxWidth: maxWidth }}>
                {children}
            </main>

            {/* Footer */}
            <footer className="sap-footer">
                © 2026 Internal SAP-Style Tool
            </footer>
        </div>
    );
};

export default SharedLayout;
