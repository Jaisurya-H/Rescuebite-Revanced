import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../lib/api";
import MapBox from "../components/MapBox";
import ChatBox from "../components/ChatBox";

const FoodListings = () => {
    const navigate = useNavigate();
    const [foods, setFoods] = useState([]);
    const [formData, setFormData] = useState({
        title: "",
        quantity: "",
        expiryTime: "",
        pickupLocation: "",
        description: "",
        image: null
    });

    // Parse currentUser for chat
    const [currentUser, setCurrentUser] = useState(null);

    const fetchFoods = useCallback(async () => {
        try {
            const res = await API.get("/food");
            setFoods(res.data);
        } catch (error) {
            console.error("Error fetching foods:", error);
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        } else {
            const payload = JSON.parse(atob(token.split(".")[1]));
            setCurrentUser(payload);
        }
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchFoods();
    }, [navigate, fetchFoods]);

    const postFood = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            data.append("title", formData.title);
            data.append("quantity", formData.quantity);
            if (formData.expiryTime) {
                data.append("expiryTime", formData.expiryTime);
            }
            data.append("location", formData.pickupLocation);
            data.append("description", formData.description);
            if (formData.image) {
                data.append("image", formData.image);
            }

            await API.post("/food", data, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            alert("Food posted successfully");
            fetchFoods();
            // Clear form
            setFormData({
                title: "",
                quantity: "",
                expiryTime: "",
                pickupLocation: "",
                description: "",
                image: null
            });
            const fileInput = document.getElementById("generalFoodImage");
            if (fileInput) fileInput.value = "";
        } catch (error) {
            alert(error.response?.data?.message || "Error posting food");
        }
    };

    const handleChange = (e) => {
        if (e.target.name === "image") {
            setFormData({ ...formData, image: e.target.files[0] });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const acceptFood = async (id) => {
        try {
            await API.put(`/food/${id}/accept`);
            fetchFoods();
        } catch (error) {
            alert("Error accepting food");
        }
    };

    const collectFood = async (id) => {
        try {
            await API.put(`/food/${id}/collect`);
            fetchFoods();
        } catch (error) {
            alert("Error collecting food");
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-12 pb-12">
            <div className="bg-teal-50 rounded-3xl p-8 md:p-12 mt-4 text-center">
                <h1 className="text-4xl font-extrabold text-teal-900 mb-4">Community Food Hub</h1>
                <p className="text-teal-700 max-w-2xl mx-auto">See all available food donations or contribute your own to the community.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-3xl mx-auto">
                <h2 className="text-2xl font-extrabold text-gray-900 mb-6 border-b pb-4">Post Food</h2>
                <form onSubmit={postFood} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Food Title</label>
                            <input
                                name="title"
                                placeholder="e.g. Fresh Bread"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                className="w-full p-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all text-gray-800"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity</label>
                            <input
                                name="quantity"
                                type="text"
                                placeholder="e.g. 10 Loaves"
                                value={formData.quantity}
                                onChange={handleChange}
                                required
                                className="w-full p-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all text-gray-800"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Expiry Time (Optional)</label>
                            <input
                                name="expiryTime"
                                type="datetime-local"
                                value={formData.expiryTime}
                                onChange={handleChange}
                                className="w-full p-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all text-gray-800"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Pickup Location</label>
                            <input
                                name="pickupLocation"
                                placeholder="Complete Address"
                                value={formData.pickupLocation}
                                onChange={handleChange}
                                required
                                className="w-full p-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all text-gray-800"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Food Photo</label>
                        <input
                            type="file"
                            id="generalFoodImage"
                            name="image"
                            accept="image/*"
                            onChange={handleChange}
                            className="w-full p-3 rounded-lg bg-gray-50 border border-dashed border-gray-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                        <textarea
                            name="description"
                            placeholder="Add more details..."
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full p-3 rounded-lg bg-gray-50 border border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-200 outline-none transition-all text-gray-800"
                            rows="3"
                        ></textarea>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-teal-500 hover:bg-teal-600 active:scale-[0.99] text-white font-bold text-lg px-6 py-4 rounded-xl transition-all shadow-lg shadow-teal-500/30"
                    >
                        Post Food to Hub
                    </button>
                </form>
            </div>

            <div>
                <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Available Foods Near You</h2>

                {foods.length === 0 ? (
                    <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-gray-300">
                        <div className="text-gray-400 text-6xl mb-4">🍽️</div>
                        <p className="text-gray-500 text-lg">No active food listings right now.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {foods.map((food) => (
                            <div key={food._id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-shadow border border-gray-100 overflow-hidden flex flex-col">
                                {food.image ? (
                                    <div className="h-56 w-full bg-gray-200 relative">
                                        <img src={`http://localhost:5000${food.image}`} alt={food.title} className="w-full h-full object-cover" />
                                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-900 shadow-sm">
                                            {food.status || 'Available'}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-56 w-full bg-gray-100 flex flex-col items-center justify-center relative">
                                        <span className="text-gray-300 text-5xl mb-2">🍲</span>
                                        <span className="text-gray-400 text-sm font-medium">No Image Provided</span>
                                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-900 shadow-sm">
                                            {food.status || 'Available'}
                                        </div>
                                    </div>
                                )}

                                <div className="p-6 flex flex-col flex-grow">
                                    <h3 className="font-extrabold text-2xl text-gray-900 mb-1 line-clamp-2">{food.title || "Donated Food"}</h3>

                                    <div className="mb-4">
                                        <MapBox address={food.location || food.pickupLocation} />
                                    </div>

                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="bg-gray-100 text-gray-800 text-sm font-bold px-3 py-1 rounded-md">
                                            {food.quantity} servings
                                        </span>
                                    </div>

                                    {food.description && <p className="text-gray-600 text-sm mb-4 line-clamp-3">{food.description}</p>}

                                    {food.status === "Accepted" && currentUser && (
                                        <div className="mt-4 mb-4">
                                            <ChatBox foodId={food._id} currentUser={currentUser} />
                                        </div>
                                    )}

                                    <div className="mt-auto pt-4 border-t border-gray-50 flex gap-2">
                                        {(!food.status || food.status === "Available") && (
                                            <button
                                                onClick={() => acceptFood(food._id)}
                                                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 rounded-xl transition-transform active:scale-95 shadow-md shadow-yellow-500/20"
                                            >
                                                Accept
                                            </button>
                                        )}
                                        {food.status === "Accepted" && (
                                            <button
                                                onClick={() => collectFood(food._id)}
                                                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 rounded-xl transition-transform active:scale-95 shadow-md shadow-emerald-500/20"
                                            >
                                                Mark Collected
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FoodListings;
