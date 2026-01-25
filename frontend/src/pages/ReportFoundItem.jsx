import React, { useState } from "react";
import { CheckCircle } from "lucide-react";
import AddItemForm from "../components/AddItemForm";
import SharedLayout from "../components/SharedLayout";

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
                storage_bin: e.target.storage_bin.value || null,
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
            <div className="max-w-md mx-auto mt-24 text-center p-12 glass-panel border border-green-200 bg-white shadow-sm">
                <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8">
                    <CheckCircle className="text-green-600" size={40} />
                </div>
                <h2 className="text-3xl font-bold mb-4 text-[#162645]">Item Reported</h2>
                <p className="text-[#5e6977] mb-10 leading-relaxed text-sm">
                    Thank you for reporting this found item. It has been securely logged into our system.
                </p>
                <button
                    onClick={() => setSubmitted(false)}
                    className="btn btn-primary w-full shadow-sm"
                >
                    Report Another Item
                </button>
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

