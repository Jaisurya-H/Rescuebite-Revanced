import { useEffect, useState } from "react";
import API from "../lib/api";
import ChatBox from "../components/ChatBox";
import toast from "react-hot-toast";
import {
    FiPackage,
    FiMapPin,
    FiStar,
    FiMessageCircle,
    FiCheckCircle,
    FiClock,
    FiXCircle,
    FiThumbsUp
} from "react-icons/fi";
import { FaStar, FaRegStar } from "react-icons/fa";

const Orders = () => {
    const [foods, setFoods] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [feedbackModal, setFeedbackModal] = useState({
        isOpen: false,
        foodId: null,
        rating: 5,
        comment: ""
    });

    const fetchOrders = async (isBackground = false) => {
        if (!isBackground) setIsLoading(true);
        try {
            const token = localStorage.getItem("token");
            if (token) {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setCurrentUser(payload);
                const res = await API.get("/food");

                // If user is NGO, show ONLY accepted/collected foods by them
                if (payload.role === "NGO") {
                    setFoods(res.data.filter(f =>
                        f.acceptedBy === payload.id || f.acceptedBy?._id === payload.id
                    ));
                }
                // If user is donor, show ALL their food listings
                else {
                    setFoods(res.data.filter(f =>
                        f.donor?._id === payload.id || f.donor === payload.id
                    ));
                }
            }
        } catch (error) {
            console.error("Error fetching foods", error);
            toast.error("Failed to load orders");
        } finally {
            if (!isBackground) setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();

        const handleRealtimeUpdate = () => {
            fetchOrders(true);
        };

        window.addEventListener("foodDataChanged", handleRealtimeUpdate);
        return () => window.removeEventListener("foodDataChanged", handleRealtimeUpdate);
    }, []);

    const collectFood = async (id) => {
        try {
            await API.put(`/food/${id}/collect`);
            fetchOrders();
            toast.success("Food collected successfully!");
            setFeedbackModal({ isOpen: true, foodId: id, rating: 5, comment: "" });
        } catch (error) {
            toast.error("Error collecting food");
        }
    };

    const submitFeedback = async (e) => {
        e.preventDefault();
        try {
            await API.post("/feedback", {
                foodId: feedbackModal.foodId,
                rating: feedbackModal.rating,
                comment: feedbackModal.comment
            });
            toast.success("Thank you for your feedback!");
            setFeedbackModal({ isOpen: false, foodId: null, rating: 5, comment: "" });
        } catch (error) {
            toast.error(error.response?.data?.message || "Error submitting feedback");
        }
    };

    // Helper to get status color and icon
    const getStatusInfo = (status) => {
        switch (status) {
            case 'Available':
                return { color: 'bg-green-100 text-green-700', icon: FiPackage };
            case 'Accepted':
                return { color: 'bg-orange-100 text-orange-700', icon: FiClock };
            case 'Collected':
                return { color: 'bg-blue-100 text-blue-700', icon: FiCheckCircle };
            default:
                return { color: 'bg-gray-100 text-gray-700', icon: FiPackage };
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            </div>
        );
    }

    return (
        <div className="flex-1 bg-gray-50 p-4 md:p-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">
                    {currentUser?.role === 'NGO' ? 'My Collections' : 'My Donations'}
                </h1>
                <p className="text-gray-500 mt-1">
                    {currentUser?.role === 'NGO'
                        ? 'Track and manage your accepted food pickups'
                        : 'View and manage the food you have listed'}
                </p>
            </div>

            {/* Orders Grid */}
            {foods.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-gray-100">
                    <div className="text-7xl mb-4">📦</div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No orders yet</h3>
                    <p className="text-gray-500">
                        {currentUser?.role === 'NGO'
                            ? "You haven't accepted any donations yet. Browse available donations to get started."
                            : "You haven't listed any food items yet. Start by adding a new donation."}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {foods.map((food) => {
                        const StatusIcon = getStatusInfo(food.status).icon;
                        const statusColorClass = getStatusInfo(food.status).color;
                        return (
                            <div
                                key={food._id}
                                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
                            >
                                {/* Image section */}
                                <div className="h-48 bg-gray-100 relative">
                                    {food.image ? (
                                        <img
                                            src={`http://localhost:5000${food.image}`}
                                            alt={food.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-6xl text-gray-300">
                                            🍲
                                        </div>
                                    )}
                                    {/* Status badge */}
                                    <div className="absolute top-4 right-4">
                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${statusColorClass}`}>
                                            <StatusIcon size={14} />
                                            {food.status || 'Available'}
                                        </span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-5">
                                    <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2">
                                        {food.title || "Donated Food Item"}
                                    </h3>

                                    <div className="flex items-center text-gray-500 text-sm mb-3">
                                        <FiMapPin className="mr-1 text-green-600" />
                                        {food.location || "Location not specified"}
                                    </div>

                                    <div className="flex items-center justify-between mb-4">
                                        <span className="bg-green-50 text-green-700 text-sm font-medium px-3 py-1 rounded-full">
                                            {food.quantity} {food.quantity === 1 ? 'serving' : 'servings'}
                                        </span>
                                        {food.expiryDate && (
                                            <span className="text-xs text-gray-500">
                                                Expires: {new Date(food.expiryDate).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>

                                    {food.description && (
                                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                            {food.description}
                                        </p>
                                    )}

                                    {/* Action area */}
                                    <div className="border-t pt-4 mt-2">
                                        {food.status === "Accepted" && currentUser ? (
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm font-medium text-gray-700">Chat with donor:</span>
                                                    <ChatBox foodId={food._id} currentUser={currentUser} />
                                                </div>
                                                {currentUser.role === 'NGO' && (
                                                    <button
                                                        onClick={() => collectFood(food._id)}
                                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition transform hover:-translate-y-0.5 shadow-md flex items-center justify-center gap-2"
                                                    >
                                                        <FiCheckCircle size={18} />
                                                        Mark as Collected
                                                    </button>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="text-sm text-gray-500 italic flex items-center gap-2">
                                                <FiMessageCircle className="text-gray-400" />
                                                Chat available after acceptance
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Feedback Modal */}
            {feedbackModal.isOpen && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-8 shadow-2xl transform transition-all animate-fadeIn">
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                                <FiThumbsUp />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-800">Food Collected!</h3>
                            <p className="text-gray-500 mt-2">How was your experience with this donation?</p>
                        </div>

                        <form onSubmit={submitFeedback} className="space-y-6">
                            {/* Star Rating */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                                    Rate your experience
                                </label>
                                <div className="flex justify-center gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            type="button"
                                            key={star}
                                            onClick={() => setFeedbackModal({ ...feedbackModal, rating: star })}
                                            className="text-3xl focus:outline-none transition-transform hover:scale-110"
                                        >
                                            {star <= feedbackModal.rating ? (
                                                <FaStar className="text-orange-400" />
                                            ) : (
                                                <FaRegStar className="text-gray-300" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Comment */}
                            <div>
                                <textarea
                                    className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none resize-none"
                                    placeholder="Leave a note of thanks or share any issues..."
                                    rows="3"
                                    value={feedbackModal.comment}
                                    onChange={(e) => setFeedbackModal({ ...feedbackModal, comment: e.target.value })}
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setFeedbackModal({ ...feedbackModal, isOpen: false })}
                                    className="flex-1 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition"
                                >
                                    Skip
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-xl transition transform hover:-translate-y-0.5 shadow-md"
                                >
                                    Submit
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Animation keyframes */}
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
            `}</style>
        </div>
    );
};

export default Orders;