import React, { useState } from 'react';
import { Package, Inbox, Check, X } from 'lucide-react';
import SharedLayout from '../components/SharedLayout';
import "./AssistantDashboard.css";

const API = 'http://localhost:8000';

const Thumbnail = ({ photoUrl, alt }) => {
    if (!photoUrl) {
        return (
            <div style={{
                width: '80px',
                height: '80px',
                maxWidth: '80px',
                maxHeight: '80px',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                backgroundColor: '#f9fafb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                color: '#9ca3af',
                fontWeight: 'bold',
                flexShrink: 0
            }}>
                No Img
            </div>
        );
    }

    return (
        <img
            src={`${API}/images/${photoUrl}`}
            alt={alt}
            style={{
                width: '80px',
                height: '80px',
                maxWidth: '80px',
                maxHeight: '80px',
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                objectFit: 'cover',
                backgroundColor: '#f9fafb',
                flexShrink: 0
            }}
            loading="lazy"
            onError={(e) => {
                e.currentTarget.style.display = 'none';
            }}
        />
    );
};

const AssistantDashboard = () => {
    const [matchRunning, setMatchRunning] = useState(false);
    const [matchFound, setMatchFound] = useState(null);
    const [inquiries, setInquiries] = useState([]);
    const [inventory, setInventory] = useState([]);

    React.useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [inqRes, invRes] = await Promise.all([
                fetch(`${API}/inquiries`),
                fetch(`${API}/inventory`)
            ]);

            if (inqRes.ok) {
                const inqData = await inqRes.json();
                setInquiries(
                    inqData.map((i) => ({
                        id: i.id,
                        item: i.item_name,
                        desc: i.description,
                        date: i.date_lost || (i.created_at ? i.created_at.split('T')[0] : ''),
                        status: i.status,
                        photo_url: i.photo_url || null,
                    }))
                );
            }

            if (invRes.ok) {
                const invData = await invRes.json();
                setInventory(
                    invData.map((i) => ({
                        id: i.id,
                        item: i.item_name,
                        location: i.location || i.location_found || '',
                        confidence: i.confidence || 0,
                        photo_url: i.photo_url || null,
                    }))
                );
            }
        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
        }
    };

    const runMatch = async (inquiryId) => {
        setMatchFound(null);
        setMatchRunning(inquiryId);

        try {
            const response = await fetch(`${API}/match/${inquiryId}`, { method: 'POST' });

            if (response.ok) {
                const matches = await response.json();
                if (matches.length > 0) {
                    const bestMatch = matches[0];
                    setMatchFound({
                        inquiryId,
                        inventoryId: bestMatch.id,
                        confidence: bestMatch.confidence,
                        matchItem: bestMatch
                    });
                } else {
                    alert('No matching items found in inventory with high confidence.');
                }
            } else {
                console.error('Match failed:', await response.text());
            }
        } catch (error) {
            console.error('Match failed', error);
        } finally {
            setMatchRunning(false);
        }
    };

    const [dashboardTab, setDashboardTab] = useState('incoming'); // 'incoming' | 'active'

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            const res = await fetch(`${API}/inquiries/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                fetchDashboardData();
            }
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    const confirmMatch = async (inquiryId, matchItem) => {
        // 1. Update Inquiry to Resolved
        await handleStatusUpdate(inquiryId, 'Resolved');
        // 2. Ideally update Inventory Item to 'Matched' or 'Returned' as well
        // For now just close the match view
        setMatchFound(null);
        alert(`Match Confirmed! Item ${matchItem.item_name} linked to inquiry.`);
    };

    const incomingInquiries = inquiries.filter(i => i.status === 'Pending' || i.status === 'Under Review');
    const activeInquiries = inquiries.filter(i => i.status === 'Approved' || i.status === 'In Progress');

    return (
        <SharedLayout showBackButton={true} title="Assistant Dashboard" maxWidth="1400px">
            <div className="dashboard-header">
                <div className="sap-welcome">
                    <h2 className="welcome-title">Assistant Dashboard</h2>
                    <p className="welcome-description">Manage lost item inquiries and private inventory.</p>
                </div>
            </div>

            <div className="dashboard-grid">
                {/* Inquiries Column */}
                <div className="inquiries-column">
                    <div className="section-header">
                        <div className="flex gap-4">
                            <button
                                onClick={() => setDashboardTab('incoming')}
                                className={`text-sm font-bold pb-1 border-b-2 ${dashboardTab === 'incoming' ? 'text-[#0a6ed1] border-[#0a6ed1]' : 'text-gray-400 border-transparent'}`}
                            >
                                Incoming ({incomingInquiries.length})
                            </button>
                            <button
                                onClick={() => setDashboardTab('active')}
                                className={`text-sm font-bold pb-1 border-b-2 ${dashboardTab === 'active' ? 'text-[#0a6ed1] border-[#0a6ed1]' : 'text-gray-400 border-transparent'}`}
                            >
                                Active Cases ({activeInquiries.length})
                            </button>
                        </div>
                    </div>

                    <div className="space-y-4 mt-4">
                        {(dashboardTab === 'incoming' ? incomingInquiries : activeInquiries).length === 0 ? (
                            <div className="empty-state empty-inquiries">
                                No {dashboardTab} inquiries.
                            </div>
                        ) : (
                            (dashboardTab === 'incoming' ? incomingInquiries : activeInquiries).map((inq) => (
                                <div key={inq.id} className="inquiry-card">
                                    <div className="inquiry-header">
                                        <Thumbnail photoUrl={inq.photo_url} alt={inq.item} />

                                        <div className="inquiry-content">
                                            <div className="inquiry-title-row">
                                                <h3 className="inquiry-title">{inq.item}</h3>
                                                <span className="inquiry-date">
                                                    {inq.date}
                                                </span>
                                            </div>
                                            <p className="inquiry-description">
                                                {inq.desc}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="inquiry-footer">
                                        <span
                                            className={`status-badge ${inq.status === 'Pending'
                                                ? 'status-pending'
                                                : 'status-default'
                                                }`}
                                        >
                                            {inq.status}
                                        </span>

                                        {dashboardTab === 'incoming' ? (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleStatusUpdate(inq.id, 'Approved')}
                                                    className="px-3 py-1.5 bg-green-100 text-green-700 rounded text-xs font-bold hover:bg-green-200"
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={() => handleStatusUpdate(inq.id, 'Rejected')}
                                                    className="px-3 py-1.5 bg-red-100 text-red-700 rounded text-xs font-bold hover:bg-red-200"
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => runMatch(inq.id)}
                                                disabled={matchRunning || matchFound}
                                                className="btn-run-match"
                                            >
                                                {matchRunning === inq.id ? 'Processing...' : 'Run Match'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Inventory Column */}
                <div className="inventory-column">
                    <div className="section-header">
                        <h2 className="section-title">
                            <Package size={24} className="section-icon" />
                            Private Inventory
                        </h2>
                    </div>

                    <div className="glass-panel inventory-panel">
                        {matchRunning ? (
                            <div className="loading-state">
                                <div className="spinner">
                                    <div className="spinner-ring" />
                                </div>
                                <p className="loading-text">
                                    analyzing description vectors...
                                </p>
                            </div>
                        ) : matchFound ? (
                            <div className="match-found">
                                <div className="match-header">
                                    <div className="match-icon">
                                        <Check size={28} strokeWidth={3} />
                                    </div>
                                    <div>
                                        <h3 className="match-title">Match Identified</h3>
                                        <p className="match-confidence">
                                            {Math.round((matchFound.confidence || 0) * 100)}% Similarity Score
                                        </p>
                                    </div>
                                </div>

                                <div className="match-details">
                                    <div className="match-inquiry-section">
                                        <p className="match-label">
                                            Inquiry
                                        </p>
                                        <p className="match-item-name">
                                            {matchFound.matchItem?.inquiry_item_name || '—'}
                                        </p>
                                        <p className="match-description">
                                            {matchFound.matchItem?.inquiry_description || '—'}
                                        </p>
                                    </div>
                                    <div className="match-inventory-section">
                                        <p className="match-label match-label-primary">
                                            Inventory Match
                                        </p>
                                        <p className="match-item-name">
                                            {matchFound.matchItem?.item_name || '—'}
                                        </p>
                                        <p className="match-location">
                                            Location:{' '}
                                            <span className="location-code">
                                                {matchFound.matchItem?.location || matchFound.matchItem?.location_found || '—'}
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                <div className="match-actions">
                                    <button
                                        onClick={() => confirmMatch(matchFound.inquiryId, matchFound.matchItem)}
                                        className="btn-primary"
                                    >
                                        Confirm Match & Resolve
                                    </button>
                                    <button
                                        onClick={() => setMatchFound(null)}
                                        className="btn-ghost"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="inventory-grid">
                                    {inventory.length === 0 ? (
                                        <div className="empty-inventory">
                                            Inventory is empty. Add items to start.
                                        </div>
                                    ) : (
                                        inventory.map((item) => (
                                            <div key={item.id} className="inventory-item">
                                                <div className="inventory-item-header">
                                                    <div className="inventory-item-info">
                                                        <Thumbnail photoUrl={item.photo_url} alt={item.item} />

                                                        <div>
                                                            <h4 className="inventory-item-title">
                                                                {item.item}
                                                            </h4>
                                                            <p className="inventory-item-location">
                                                                {item.location || '—'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <span
                                                        className="inventory-item-id"
                                                        title={item.id}
                                                    >
                                                        {String(item.id).substring(20)}
                                                    </span>
                                                </div>

                                                <div className="inventory-item-footer">
                                                    <span className="match-percentage">
                                                        {item.confidence}% Match
                                                    </span>
                                                    <span
                                                        className={`match-status ${item.confidence > 80
                                                            ? 'match-status-matched'
                                                            : 'match-status-unmatched'
                                                            }`}
                                                    >
                                                        {item.confidence > 80 ? 'Matched' : 'Unmatched'}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <div className="inventory-footer">
                                    <p>
                                        Inventory is indexed securely. Public access is restricted.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </SharedLayout>
    );
};

export default AssistantDashboard;
