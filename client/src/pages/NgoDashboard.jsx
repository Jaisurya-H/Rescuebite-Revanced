import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../lib/api";
import toast from "react-hot-toast";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import {
    FiPackage,
    FiCheckCircle,
    FiClock,
    FiMapPin,
    FiCalendar,
    FiUsers,
    FiPlusCircle,
    FiSearch,
    FiTrendingUp
} from 'react-icons/fi';
import { FaHandHoldingHeart } from 'react-icons/fa';
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import icon from "leaflet/dist/images/marker-icon.png";
import iconRetina from "leaflet/dist/images/marker-icon-2x.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
    iconUrl: icon,
    iconRetinaUrl: iconRetina,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const NgoDashboard = () => {
    const [foods, setFoods] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [monthlyData, setMonthlyData] = useState([0, 0, 0, 0, 0, 0, 0]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, available, accepted
    const navigate = useNavigate();

    const fetchFoods = async (isBackground = false) => {
        if (!isBackground) setIsLoading(true);
        try {
            const res = await API.get("/food");
            const token = localStorage.getItem("token");
            if (token) {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setCurrentUser(payload);
            }
            setFoods(res.data);

            // Calculate monthly collections (status = 'Collected')
            const collectedFoods = res.data.filter(f => f.status === 'Collected');
            const counts = [0, 0, 0, 0, 0, 0, 0];
            const currentMonth = new Date().getMonth();
            collectedFoods.forEach(food => {
                const dateToUse = food.updatedAt || food.createdAt;
                if (dateToUse) {
                    const m = new Date(dateToUse).getMonth();
                    const diff = currentMonth - m;
                    if (diff >= 0 && diff < 7) {
                        counts[6 - diff] += food.quantity || 1;
                    }
                } else {
                    counts[6] += food.quantity || 1;
                }
            });
            setMonthlyData(counts);
        } catch (error) {
            console.error("Error fetching foods", error);
            toast.error("Failed to load donations");
        } finally {
            if (!isBackground) setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchFoods();

        const handleRealtimeUpdate = () => {
            fetchFoods(true);
        };

        window.addEventListener("foodDataChanged", handleRealtimeUpdate);
        return () => window.removeEventListener("foodDataChanged", handleRealtimeUpdate);
    }, []);

    const acceptFood = async (id) => {
        try {
            await API.put(`/food/${id}/accept`);
            await fetchFoods(); // refresh data
            toast.success("Food accepted successfully!");
        } catch (error) {
            toast.error("Error accepting food");
        }
    };

    const getMonthLabels = () => {
        const labels = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            labels.push(d.toLocaleString('default', { month: 'short', year: 'numeric' }));
        }
        return labels;
    };

    // Calculate stats
    const availableCount = foods.filter(f => f.status === 'Available' || !f.status).length;
    const acceptedCount = foods.filter(f => f.status === 'Accepted').length;
    const totalCollected = foods.filter(f => f.status === 'Collected').reduce((sum, f) => sum + (f.quantity || 1), 0);
    const estimatedPeopleFed = Math.round(totalCollected * 1.2); // rough estimate

    // Filtered donations for display
    const filteredFoods = foods.filter(f => {
        if (filter === 'available') return f.status === 'Available' || !f.status;
        if (filter === 'accepted') return f.status === 'Accepted';
        return true; // 'all'
    });

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1f2937',
                titleColor: '#f9fafb',
                bodyColor: '#d1d5db',
                padding: 12,
                cornerRadius: 8
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(0, 0, 0, 0.05)' },
                ticks: { stepSize: 1 }
            },
            x: {
                grid: { display: false }
            }
        },
        elements: {
            line: { tension: 0.4 },
            point: { radius: 3, hoverRadius: 5 }
        }
    };

    const chartData = {
        labels: getMonthLabels(),
        datasets: [{
            label: 'Meals Collected',
            data: monthlyData,
            borderColor: '#f97316', // orange-500
            backgroundColor: 'rgba(249, 115, 22, 0.1)',
            fill: true,
            pointBackgroundColor: '#f97316',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
        }]
    };

    const scrollToMap = () => {
        const mapSection = document.getElementById('ngo-dashboard-map');
        if (mapSection) {
            mapSection.scrollIntoView({ behavior: 'smooth' });
        } else {
            toast.success("Donors nearby loaded on map!");
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
            </div>
        );
    }

    const mapCenter = [11.0168, 76.9558];
    const mockDonors = [
        { id: 1, name: "Sri Krishna Sweets", food: "Leftover Snacks", lat: 11.0183, lng: 76.9658 },
        { id: 2, name: "The Residency Towers", food: "Dinner Buffet", lat: 11.0100, lng: 76.9500 },
    ];

    return (
        <div className="flex-1 bg-gray-50 p-4 md:p-8">
            {/* Header with welcome and date */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Welcome back, {currentUser?.name || 'NGO'}!
                    </h1>
                    <p className="text-gray-500 mt-1 flex items-center gap-2">
                        <FiCalendar className="inline" />
                        {new Date().toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </p>
                </div>
                <button
                    onClick={() => {
                        setFilter('available');
                        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                    }}
                    className="mt-4 md:mt-0 bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 transition shadow-lg hover:shadow-xl"
                >
                    <FiSearch size={20} />
                    Find Donations
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    icon={<FiPackage className="text-green-600" size={24} />}
                    label="Available Donations"
                    value={availableCount}
                    bgColor="bg-green-50"
                    iconBg="bg-green-200"
                />
                <StatCard
                    icon={<FiCheckCircle className="text-blue-600" size={24} />}
                    label="Accepted (In Progress)"
                    value={acceptedCount}
                    bgColor="bg-blue-50"
                    iconBg="bg-blue-200"
                />
                <StatCard
                    icon={<FaHandHoldingHeart className="text-purple-600" size={24} />}
                    label="Total Meals Collected"
                    value={totalCollected}
                    bgColor="bg-purple-50"
                    iconBg="bg-purple-200"
                />
                <StatCard
                    icon={<FiUsers className="text-orange-600" size={24} />}
                    label="Estimated People Fed"
                    value={estimatedPeopleFed}
                    bgColor="bg-orange-50"
                    iconBg="bg-orange-200"
                />
            </div>

            {/* Chart and Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                {/* Chart */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6 border border-gray-100 flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2"><FiTrendingUp className="text-orange-500"/> Collection Trends</h3>
                        <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-1 focus:ring-orange-500">
                            <option>Last 7 months</option>
                            <option>This year</option>
                        </select>
                    </div>
                    <div className="h-80 w-full flex-1">
                        <Line data={chartData} options={chartOptions} />
                    </div>
                </div>

                {/* Interactive Map */}
                <div id="ngo-dashboard-map" className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2"><FiMapPin className="text-red-500" /> Nearby Donors</h3>
                    
                    <div className="flex-1 w-full h-48 rounded-xl overflow-hidden border border-gray-200 shadow-inner relative z-0 min-h-[200px]">
                        <MapContainer center={mapCenter} zoom={13} scrollWheelZoom={false} style={{ height: "100%", width: "100%", zIndex: 0 }}>
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            <Marker position={mapCenter}>
                                <Popup>Your Default Area</Popup>
                            </Marker>
                            
                            {foods.map(food => (
                                <Marker 
                                    key={food._id} 
                                    position={[
                                        food.latitude || (11.0168 + (Math.random() - 0.5) * 0.05), 
                                        food.longitude || (76.9558 + (Math.random() - 0.5) * 0.05)
                                    ]}
                                >
                                    <Popup>
                                        <b className="text-orange-600">{food.title}</b><br />
                                        {food.location}<br />
                                        <span className="text-xs text-gray-400">Listed by: {food.donor?.name}</span>
                                    </Popup>
                                </Marker>
                            ))}
                            
                            {mockDonors.map(donor => (
                                <Marker key={donor.id} position={[donor.lat, donor.lng]}>
                                    <Popup>
                                        <b className="text-orange-600">{donor.name}</b><br />Has {donor.food}!
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>
                    
                    <p className="text-sm font-medium text-gray-500 mt-4 flex items-center gap-2 bg-gray-50 p-2 rounded-lg">
                        <span className="w-2 h-2 rounded-full bg-orange-500 inline-block animate-pulse"></span>
                        {mockDonors.length} Donors within your local region have food waiting for pickup!
                    </p>
                </div>
            </div>

            {/* Quick Actions (Moved Below Map Layout to give it horizontal span) */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2"><FiCheckCircle className="text-blue-500" /> Quick Actions</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <QuickAction
                        icon={<FiPackage />}
                        label="Browse All"
                        onClick={() => {
                            setFilter('all');
                            window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                        }}
                    />
                    <QuickAction
                        icon={<FiCheckCircle />}
                        label="My Pickups"
                        onClick={() => navigate('/ngo/orders')}
                    />
                    <QuickAction
                        icon={<FiClock />}
                        label="Schedules"
                        onClick={() => navigate('/ngo/orders')}
                    />
                    <QuickAction
                        icon={<FiMapPin />}
                        label="Nearby Donors"
                        onClick={scrollToMap}
                    />
                </div>
            </div>

            {/* Donations List with Filter Tabs */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-800">Available Donations Near You</h3>
                    <div className="flex gap-2 mt-3 sm:mt-0">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 text-sm rounded-lg transition font-medium ${filter === 'all' ? 'bg-orange-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('available')}
                            className={`px-4 py-2 text-sm rounded-lg transition font-medium ${filter === 'available' ? 'bg-orange-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                        >
                            Available
                        </button>
                        <button
                            onClick={() => setFilter('accepted')}
                            className={`px-4 py-2 text-sm rounded-lg transition font-medium ${filter === 'accepted' ? 'bg-orange-600 text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                        >
                            In Progress
                        </button>
                    </div>
                </div>

                {filteredFoods.length === 0 ? (
                    <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <div className="text-6xl mb-4 opacity-50">🍽️</div>
                        <p className="text-gray-500 font-semibold text-lg">No donations found</p>
                        <p className="text-gray-400 text-sm mt-2">Try adjusting your filters or check back later</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredFoods.map((food) => (
                            <FoodCard key={food._id} food={food} onAccept={acceptFood} />
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
};

// Stat Card Component
const StatCard = ({ icon, label, value, bgColor, iconBg }) => (
    <div className={`${bgColor} rounded-2xl p-6 flex items-start justify-between transition hover:shadow-md border border-black/5`}>
        <div>
            <p className="text-gray-600 text-sm font-medium mb-1">{label}</p>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
        </div>
        <div className={`${iconBg} p-3 rounded-xl shadow-sm`}>
            {icon}
        </div>
    </div>
);

// Quick Action Component
const QuickAction = ({ icon, label, onClick }) => (
    <button
        onClick={onClick}
        className="flex flex-col items-center gap-3 p-4 bg-white border border-gray-200 hover:border-orange-300 hover:shadow-md hover:bg-orange-50 rounded-xl transition-all group"
    >
        <div className="text-gray-400 group-hover:text-orange-600 text-2xl transition-colors">{icon}</div>
        <span className="text-xs font-bold text-gray-700 group-hover:text-orange-700">{label}</span>
    </button>
);

// Food Card Component
const FoodCard = ({ food, onAccept }) => {
    const statusColors = {
        Available: 'text-green-600 bg-green-100 border-green-200',
        Accepted: 'text-blue-600 bg-blue-100 border-blue-200',
        Collected: 'text-gray-600 bg-gray-100 border-gray-200',
    };
    const status = food.status || 'Available';

    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow flex flex-col group">
            {/* Image section */}
            <div className="h-44 bg-gray-100 relative overflow-hidden">
                {food.image ? (
                    <img
                        src={`http://localhost:5000${food.image}`}
                        alt={food.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl text-gray-300 transition-transform duration-500 group-hover:scale-110">
                        🍲
                    </div>
                )}
                <div className="absolute top-3 right-3 shadow-md">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${statusColors[status] || 'bg-gray-100 text-gray-700 border-gray-200'}`}>
                        {status}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-bold text-lg text-gray-800 mb-1 line-clamp-2">
                    {food.title || "Donated Food Item"}
                </h3>
                <p className="text-gray-500 text-sm flex items-center gap-1.5 mb-3 font-medium">
                    <FiMapPin className="text-orange-500 shrink-0" /> {food.location || "Location not specified"}
                </p>

                <div className="flex items-center gap-2 mb-3">
                    <span className="bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold px-2.5 py-1 rounded">
                        {food.quantity || 1} servings
                    </span>
                    {food.expiryDate && (
                        <span className="bg-gray-50 border border-gray-200 text-gray-600 text-xs font-medium px-2.5 py-1 rounded">
                            Expires: {new Date(food.expiryDate).toLocaleDateString()}
                        </span>
                    )}
                </div>

                {food.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
                        {food.description}
                    </p>
                )}

                {/* Action button */}
                {status === 'Available' && (
                    <button
                        onClick={() => onAccept(food._id)}
                        className="mt-auto w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-lg transition transform hover:-translate-y-0.5 shadow-md active:scale-[0.98]"
                    >
                        Accept Donation
                    </button>
                )}
                {status === 'Accepted' && (
                    <button
                        disabled
                        className="mt-auto w-full bg-gray-100 border border-gray-200 text-gray-400 font-bold py-3 rounded-lg cursor-not-allowed"
                    >
                        Already Accepted
                    </button>
                )}
            </div>
        </div>
    );
};

export default NgoDashboard;
NgoDashboard;