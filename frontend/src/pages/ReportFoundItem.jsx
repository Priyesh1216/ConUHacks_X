import React, { useState } from "react";
import { CheckCircle } from "lucide-react";
import AddItemForm from "../components/AddItemForm";
import SharedLayout from "../components/SharedLayout";
import "./UserPortal.css";

const ReportFoundItem = () => {
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleAddItem = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let imageId = null;
            let imageKeywords = [];

            // 1) Upload image (optional)
            const file = e.target.photo?.files?.[0]; // AddItemForm has name="photo"
            if (file) {
                const imageForm = new FormData();
                imageForm.append("file", file);

                const imageRes = await fetch("http://localhost:8000/images/upload", {
                    method: "POST",
                    body: imageForm,
                });

                if (!imageRes.ok) {
                    const errText = await imageRes.text();
                    throw new Error("Image upload failed: " + errText);
                }

                const imageData = await imageRes.json();
                imageId = imageData.image_id;
                imageKeywords = imageData.keywords || [];
            }

            // 2) Create inventory item
            const payload = {
                item_name: e.target.item_name.value,
                description: e.target.description.value,
                date_found: e.target.date_found.value || null,
                location_found: e.target.location_found.value || null,
                finder_name: e.target.finder_name.value || null,
                status: "Unmatched",
                photo_url: imageId,            // ✅ now not null if a photo was uploaded
                image_keywords: imageKeywords, // ✅ optional but consistent with inquiry flow
            };

            const response = await fetch("http://localhost:8000/inventory", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errText = await response.text();
                throw new Error("Inventory create failed: " + errText);
            }

            setSubmitted(true);
        } catch (error) {
            console.error("Failed to report found item", error);
            alert("Failed to report item. Check console for details.");
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="popup-overlay">
                <div className="popup-card">
                    <div className="popup-icon-wrapper">
                        <CheckCircle className="popup-icon" size={40} />
                    </div>
                    <h2 className="popup-title">Item Reported</h2>
                    <p className="popup-message">
                        Thank you for reporting this found item. It has been securely logged into our system.
                    </p>
                    <button
                        onClick={() => setSubmitted(false)}
                        className="popup-button"
                    >
                        Report Another Item
                    </button>
                </div>
            </div>
        );
    }

    return (
        <SharedLayout showBackButton={true} title="Report Found Item">
            <div className="sap-welcome mb-8">
                <h2>Item Details</h2>
                <p>Log a found item into the secure database.</p>
            </div>

            <div className="bg-white p-8 rounded border border-gray-200 shadow-sm">
                {/* optional: pass loading if you want to disable button/spinner */}
                <AddItemForm onSubmit={handleAddItem} />
                {loading && (
                    <p className="text-sm text-gray-500 mt-4">Uploading & saving...</p>
                )}
            </div>
        </SharedLayout>
    );
};

export default ReportFoundItem;

