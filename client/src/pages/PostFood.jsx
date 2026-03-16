import { useState } from "react";
import API from "../lib/api";
import toast from 'react-hot-toast';
import { useNavigate } from "react-router-dom";

const PostFood = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        title: "",
        quantity: "",
        location: "",
        description: "",
        image: null,
        expiryTime: "",
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append("title", form.title);
            formData.append("quantity", form.quantity);
            formData.append("location", form.location);
            formData.append("description", form.description);
            
            // Geocode address before submitting
            try {
                const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(form.location + ", Coimbatore")}`);
                const geoData = await geoRes.json();
                if (geoData && geoData.length > 0) {
                    formData.append("latitude", geoData[0].lat);
                    formData.append("longitude", geoData[0].lon);
                }
            } catch (err) {
                console.error("Geocoding failed", err);
            }

            if (form.expiryTime) {
                formData.append("expiryTime", form.expiryTime);
            }
            if (form.image) {
                formData.append("image", form.image);
            }

            await API.post("/food", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            setForm({ title: "", quantity: "", location: "", description: "", image: null, expiryTime: "" });
            const fileInput = document.getElementById("foodImage");
            if (fileInput) fileInput.value = "";

            toast.success("Food posted successfully!");
            navigate("/donor/orders"); // redirect to their active orders to see it
        } catch (error) {
            toast.error("Error posting food");
        }
    };

    const handleChange = (e) => {
        if (e.target.name === "image") {
            setForm({ ...form, image: e.target.files[0] });
        } else {
            setForm({ ...form, [e.target.name]: e.target.value });
        }
    };

    return (
        <div className="flex-1 bg-[#f4f6f9] p-5 lg:p-8">
            <h2 className="text-2xl text-rescue-dark font-semibold mb-5 pl-1 border-l-4 border-rescue-primary">Post Food Item</h2>

            <div className="bg-white p-6 md:p-8 rounded-[10px] shadow-[0_4px_6px_rgba(0,0,0,0.05)] max-w-[900px]">
                <h3 className="text-lg font-semibold text-gray-800 mb-6 border-b pb-3">Create New Donation Listing</h3>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-1.5">Food Name</label>
                            <input
                                name="title"
                                className="p-2.5 rounded border border-[#ddd] focus:border-rescue-primary focus:ring-1 focus:ring-rescue-primary outline-none transition-all"
                                placeholder="Enter food name"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-1.5">Quantity / Servings</label>
                            <input
                                name="quantity"
                                className="p-2.5 rounded border border-[#ddd] focus:border-rescue-primary focus:ring-1 focus:ring-rescue-primary outline-none transition-all"
                                placeholder="Enter quantity"
                                value={form.quantity}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-1.5">Pickup Location</label>
                            <input
                                name="location"
                                className="p-2.5 rounded border border-[#ddd] focus:border-rescue-primary focus:ring-1 focus:ring-rescue-primary outline-none transition-all"
                                placeholder="Complete physical address"
                                value={form.location}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-gray-700 mb-1.5">Expires In</label>
                            <input
                                name="expiryTime"
                                type="datetime-local"
                                className="p-2.5 rounded border border-[#ddd] focus:border-rescue-primary focus:ring-1 focus:ring-rescue-primary outline-none transition-all"
                                value={form.expiryTime}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col">
                        <label className="text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                        <textarea
                            name="description"
                            className="p-2.5 rounded border border-[#ddd] focus:border-rescue-primary focus:ring-1 focus:ring-rescue-primary outline-none transition-all resize-y"
                            placeholder="Enter food description"
                            value={form.description}
                            onChange={handleChange}
                            rows="3"
                        />
                    </div>

                    <div className="flex flex-col">
                        <label className="text-sm font-semibold text-gray-700 mb-1.5">Food Image</label>
                        <div className="border border-dashed border-[#ddd] rounded-md p-5 bg-[#f8f9fa] text-center cursor-pointer hover:bg-gray-100 transition-colors relative">
                            <input
                                type="file"
                                id="foodImage"
                                name="image"
                                accept="image/*"
                                onChange={handleChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                required
                            />
                            <i className="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-3 block"></i>
                            <span className="text-gray-500 text-sm">Click to upload image</span>
                        </div>
                        {form.image && <p className="text-sm text-rescue-primary mt-2">File selected: {form.image.name}</p>}
                    </div>

                    <button type="submit" className="bg-rescue-primary hover:bg-[#5aa042] text-white px-5 py-3 rounded text-base font-medium transition-colors cursor-pointer border-none shadow-sm flex items-center justify-center gap-2">
                        <i className="fas fa-plus"></i> Submit Donation Listing
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PostFood;
