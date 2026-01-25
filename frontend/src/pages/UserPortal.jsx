import React, { useState } from 'react';
import { Upload, CheckCircle, Search, Lock, Shield } from 'lucide-react';
import './UserPortal.css';
import SharedLayout from '../components/SharedLayout';

const UserPortal = () => {
    const [submitted, setSubmitted] = useState(false);
    const [file, setFile] = useState(null);
    const [activeTab, setActiveTab] = useState('submit');
    const [myInquiries, setMyInquiries] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch Inquiries
    React.useEffect(() => {
        if (activeTab === 'history') {
            fetchInquiries();
        }
    }, [activeTab]);

    const fetchInquiries = async () => {
        try {
            const response = await fetch('http://localhost:8000/inquiries');
            if (response.ok) {
                const data = await response.json();
                // Map API fields to UI fields
                const formatted = data.map(item => ({
                    id: item.id,
                    item: item.item_name,
                    date: item.date_lost || item.created_at.split('T')[0],
                    status: item.status
                }));
                setMyInquiries(formatted);
            }
        } catch (error) {
            console.error("Failed to fetch inquiries", error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let imageId = null;
            let imageKeywords = [];

            // 1️⃣ Upload image (optional)
            if (e.target.photo?.files[0]) {
                const imageForm = new FormData();
                imageForm.append("file", e.target.photo.files[0]);

                const imageRes = await fetch("http://localhost:8000/images/upload", {
                    method: "POST",
                    body: imageForm,
                });

                if (!imageRes.ok) {
                    throw new Error("Image upload failed");
                }

                const imageData = await imageRes.json();
                imageId = imageData.image_id;
                imageKeywords = imageData.keywords || [];
            }

            // 2️⃣ Submit inquiry
            const payload = {
                item_name: e.target.item_name.value,
                description: e.target.description.value,
                date_lost: e.target.date_lost.value || null,
                location: e.target.location.value || null,
                status: "Pending",
                photo_url: imageId,
                image_keywords: imageKeywords,
            };

            const response = await fetch("http://localhost:8000/inquiries", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(errText);
            }

            // ✅ response is defined here
            setSubmitted(true);
            fetchInquiries();

        } catch (err) {
            console.error("Submission failed:", err);
            alert("Submission failed. Check console for details.");
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFile(URL.createObjectURL(e.target.files[0]));
        }
    };

    // ... existing code ...

    if (submitted) {
        return (
            <div className="popup-overlay">
                <div className="popup-card">
                    <div className="popup-icon-wrapper">
                        <CheckCircle className="popup-icon" size={40} />
                    </div>
                    <h2 className="popup-title">Inquiry Received</h2>
                    <p className="popup-message">
                        Our system is securely cross-referencing your description with our private inventory.
                        You will be notified only if a high-confidence match is found.
                    </p>
                    <button
                        onClick={() => setSubmitted(false)}
                        className="popup-button"
                    >
                        Submit another inquiry
                    </button>
                </div>
            </div>
        );
    }
    return (
        <SharedLayout showBackButton={true} title="Lost Item Search" maxWidth="1200px">
            <div className="sap-welcome text-center mb-12">
                <h2>Recover your items, <span className="text-[#0a6ed1]">privately.</span></h2>
                <p>Secure enterprise matching technology protects your lost property without exposing inventory details.</p>
            </div>

            {/* Tabs - Enterprise Segmented Control */}
            <div class="menu-button">
                <div className="flex justify-center mb-16 mt-8">
                    <div className="flex gap-8">
                        <button
                            disabled={activeTab === 'submit'}
                            onClick={() => setActiveTab('submit')}
                            className={`btn px-8 py-3 rounded-md text-sm font-bold flex items-center gap-3 border transition
        ${activeTab === 'submit'
                                    ? 'bg-[#0a6ed1] text-white border-[#0a6ed1] shadow-lg'
                                    : 'bg-white text-[#5e6977] border-gray-300 hover:border-[#0a6ed1]'
                                }
      `}
                        >
                            <Search size={18} strokeWidth={2.5} />
                            Submit Inquiry
                        </button>

                        <button
                            disabled={activeTab === 'history'}
                            onClick={() => setActiveTab('history')}
                            className={`btn px-8 py-3 rounded-md text-sm font-bold flex items-center gap-3 border transition
        ${activeTab === 'history'
                                    ? 'bg-[#0a6ed1] text-white border-[#0a6ed1] shadow-lg'
                                    : 'bg-white text-[#5e6977] border-gray-300 hover:border-[#0a6ed1]'
                                }
                        `}
                        >
                            <CheckCircle size={18} strokeWidth={2.5} />
                            My Inquiries
                        </button>
                    </div>
                </div>
            </div>

            {activeTab === 'submit' ? (
                <div className="grid md:grid-cols-12 gap-20 items-start">
                    {/* Form Section */}
                    <div className="md:col-span-7 bg-white p-10 border border-gray-200 shadow-sm rounded-lg">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div class="menu-margin-item">
                                <label className="label">Item Name</label>
                                <input
                                    name="item_name"
                                    type="text"
                                    placeholder="e.g. Blue Leather Wallet"
                                    className="input-field"
                                    required
                                />
                            </div>

                            <div class="menu-margin-item">
                                <label className="label">Description & Distinctive Marks</label>
                                <textarea
                                    name="description"
                                    rows="5"
                                    placeholder="e.g. Has a small scratch on the corner..."
                                    className="input-field resize-none leading-relaxed"
                                    required
                                ></textarea>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div class="menu-margin-item">
                                    <label className="label">Date Lost</label>
                                    <input name="date_lost" type="date" className="input-field" />
                                </div>
                                <div class="menu-margin-item">
                                    <label className="label">Location</label>
                                    <input name="location" type="text" placeholder="e.g. Hall Building" className="input-field" />
                                </div>
                            </div>

                            <div class="menu-margin-item">
                                <label className="label">Upload Photo (Optional)</label>
                                <div className="border-2 border-dashed border-gray-300 bg-[#f9fafb] hover:bg-gray-50 rounded-lg p-12 text-center relative cursor-pointer group">
                                    <input
                                        name="photo"
                                        type="file"
                                        accept="image/*"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        onChange={handleFileChange}
                                    />



                                    {file ? (
                                        <div className="relative">
                                            <img src={file} alt="Preview" className="max-h-56 mx-auto rounded shadow-lg" />
                                            <span className="text-sm text-green-600 mt-4 block font-bold">Photo Added Successfully</span>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="w-16 h-16 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:border-[#0a6ed1] transition-colors">
                                                <Upload size={24} className="text-gray-400 group-hover:text-[#0a6ed1]" />
                                            </div>
                                            <p className="text-base text-gray-600 font-medium">Click to upload or drag and drop</p>
                                            <p className="text-xs text-gray-400 mt-2">PNG, JPG up to 10MB</p>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div class="menu-button">
                                <button type="submit" className="btn btn-primary w-full text-lg py-4 mt-8 shadow-sm">
                                    <Search size={20} strokeWidth={3} />
                                    Start Secure Search
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            ) : (
                <div className="max-w-5xl mx-auto animate-fade-in">
                    <div className="space-y-4">
                        {myInquiries.map(ticket => (
                            <div key={ticket.id} className="inquiry-card">
                                <div className="inquiry-main">
                                    <div className="inquiry-icon">
                                        <Search size={22} />
                                    </div>
                                    <div className="inquiry-info">
                                        <h3 className="inquiry-item-name">{ticket.item}</h3>
                                        <p className="inquiry-date">Submitted on {ticket.date}</p>
                                    </div>
                                </div>

                                <div className="inquiry-status-wrapper">
                                    <span className={`inquiry-badge ${ticket.status === 'Resolved' ? 'badge-resolved' :
                                            (ticket.status === 'Approved' || ticket.status === 'In Progress') ? 'badge-active' :
                                                ticket.status === 'Under Review' ? 'badge-review' :
                                                    ticket.status === 'Rejected' ? 'badge-rejected' :
                                                        'badge-default'
                                        }`}>
                                        {ticket.status}
                                    </span>
                                    <span className="inquiry-id">ID: {ticket.id.substring(ticket.id.length - 8)}</span>
                                </div>
                            </div>
                        ))}

                        <div className="inquiry-empty-state">
                            <p className="empty-title">Don't see your inquiry?</p>
                            <p className="empty-subtitle">Resolved items are archived after 30 days.</p>
                        </div>
                    </div>
                </div>
            )}
        </SharedLayout>
    );
};

export default UserPortal;
