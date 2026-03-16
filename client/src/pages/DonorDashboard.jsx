import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../lib/api";
import toast from "react-hot-toast";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    PointElement,
    LineElement,
    Filler
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import {
    FiPackage,
    FiTrendingUp,
    FiClock,
    FiMapPin,
    FiPlusCircle,
    FiUser,
    FiCalendar,
    FiDroplet,
    FiActivity
} from 'react-icons/fi';
import { FaHandHoldingHeart } from 'react-icons/fa';
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default Leaflet marker icons not showing in React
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
    BarElement,
    Title,
    Tooltip,
    Legend,
    PointElement,
    LineElement,
    Filler
);

const DonorDashboard = () => {
    const [foods, setFoods] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [monthlyData, setMonthlyData] = useState([0, 0, 0, 0, 0, 0, 0]); // 7 months
    const [isLoading, setIsLoading] = useState(true);
    const [recentActivity, setRecentActivity] = useState([]);
    const navigate = useNavigate();

    const fetchMyFoods = async (isBackground = false) => {
        if (!isBackground) setIsLoading(true);
        try {
            const res = await API.get("/food");
            const token = localStorage.getItem("token");
            if (token) {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setCurrentUser(payload);

                // Filter foods by current donor
                const myFoods = res.data.filter(
                    (food) => food.donor?._id === payload.id || food.donor === payload.id
                );
                setFoods(myFoods);

                // Generate recent activity (last 5 items sorted by createdAt)
                const sorted = [...myFoods].sort((a, b) =>
                    new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
                );
                setRecentActivity(sorted.slice(0, 5));

                // Calculate dynamic chart data based on createdAt months
                const counts = [0, 0, 0, 0, 0, 0, 0];
                const currentMonth = new Date().getMonth();
                myFoods.forEach(food => {
                    if (food.createdAt) {
                        const m = new Date(food.createdAt).getMonth();
                        const diff = currentMonth - m;
                        if (diff >= 0 && diff < 7) {
                            counts[6 - diff] += food.quantity || 1; // use quantity if available
                        }
                    } else {
                        counts[6] += food.quantity || 1; // default add to current
                    }
                });
                setMonthlyData(counts);
            }
        } catch (error) {
            console.error("Error fetching foods", error);
            toast.error("Failed to load dashboard data");
        } finally {
            if (!isBackground) setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMyFoods();

        const handleRealtimeUpdate = () => {
            fetchMyFoods(true);
        };

        window.addEventListener("foodDataChanged", handleRealtimeUpdate);
        return () => window.removeEventListener("foodDataChanged", handleRealtimeUpdate);
    }, []);

    // Helper to get labels for last 7 months
    const getMonthLabels = () => {
        const labels = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            labels.push(d.toLocaleString('default', { month: 'short', year: 'numeric' }));
        }
        return labels;
    };

    // Calculate summary stats
    const totalDonations = foods.reduce((sum, food) => sum + (food.quantity || 1), 0);
    const activeListings = foods.filter(f => f.status === 'Available' || f.status === 'available').length;
    const completedDonations = foods.filter(f => f.status === 'Collected' || f.status === 'completed').length;
    const wasteReduced = totalDonations * 2.5; // rough estimate in kg CO2 equivalent

    // Chart options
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
        }
    };

    const chartData = {
        labels: getMonthLabels(),
        datasets: [{
            label: 'Meals Donated',
            data: monthlyData,
            backgroundColor: 'rgba(34, 197, 94, 0.7)',
            hoverBackgroundColor: 'rgba(34, 197, 94, 0.9)',
            borderRadius: 8,
            barPercentage: 0.6,
            categoryPercentage: 0.8
        }]
    };

    const scrollToMap = () => {
        const mapSection = document.getElementById('dashboard-map');
        if (mapSection) {
            mapSection.scrollIntoView({ behavior: 'smooth' });
        } else {
            toast.success("Nearby NGOs loaded on map!");
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            </div>
        );
    }

    // Default global coordinate or city fallback (e.g. New York) since no full DB GPS coords exist right now
    // Localized coordinates for Coimbatore
    const mapCenter = [11.0168, 76.9558];
    const mockNgos = [
        { id: 1, name: "Coimbatore Food Bank", lat: 11.0183, lng: 76.9658 },
        { id: 2, name: "Helping Hands NGO", lat: 11.0100, lng: 76.9500 },
        { id: 3, name: "Peace Shelter", lat: 11.0250, lng: 77.0100 }
    ];

    return (
        <div className="flex-1 bg-gray-50 p-4 md:p-8">
            {/* Header with welcome and date */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Welcome back, {currentUser?.name || 'Donor'}!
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
                    onClick={() => navigate('/donor/post-food')}
                    className="mt-4 md:mt-0 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 transition shadow-lg hover:shadow-xl"
                >
                    <FiPlusCircle size={20} />
                    Add New Food Listing
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    icon={<FiPackage className="text-green-600" size={24} />}
                    label="Active Listings"
                    value={activeListings}
                    bgColor="bg-green-50"
                    iconBg="bg-green-200"
                />
                <StatCard
                    icon={<FaHandHoldingHeart className="text-blue-600" size={24} />}
                    label="Completed Donations"
                    value={completedDonations}
                    bgColor="bg-blue-50"
                    iconBg="bg-blue-200"
                />
                <StatCard
                    icon={<FiTrendingUp className="text-purple-600" size={24} />}
                    label="Total Meals Shared"
                    value={totalDonations}
                    bgColor="bg-purple-50"
                    iconBg="bg-purple-200"
                />
                <StatCard
                    icon={<FiDroplet className="text-emerald-600" size={24} />}
                    label="Waste Reduced (kg CO₂e)"
                    value={wasteReduced.toFixed(1)}
                    bgColor="bg-emerald-50"
                    iconBg="bg-emerald-200"
                />
            </div>

            {/* Charts and Activity Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                {/* Chart - spans 2 columns */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2"><FiActivity className="text-green-500" /> Donation Trends</h3>
                        <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 focus:outline-none focus:ring-1 focus:ring-green-500">
                            <option>Last 7 months</option>
                            <option>This year</option>
                        </select>
                    </div>
                    <div className="h-80">
                        <Bar data={chartData} options={chartOptions} />
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2"><FiClock className="text-blue-500" /> Recent Activity</h3>
                    <div className="space-y-4 flex-1 overflow-y-auto pr-2">
                        {recentActivity.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No recent activity</p>
                        ) : (
                            recentActivity.map((item, idx) => (
                                <ActivityItem key={idx} item={item} />
                            ))
                        )}
                    </div>
                    <button onClick={() => navigate('/donor/orders')} className="mt-6 text-green-600 hover:text-green-700 text-sm font-semibold flex items-center justify-center gap-1 w-full bg-green-50 py-2 rounded-lg transition-colors">
                        View all activity <FiTrendingUp />
                    </button>
                </div>
            </div>

            {/* Quick Actions & Map Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2"><FiPackage className="text-purple-500" /> Quick Actions</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <QuickAction
                            icon={<FiPackage />}
                            label="Manage Listings"
                            onClick={() => navigate('/donor/orders')}
                        />
                        <QuickAction
                            icon={<FiMapPin />}
                            label="Find NGOs"
                            onClick={scrollToMap}
                        />
                        <QuickAction
                            icon={<FiClock />}
                            label="Schedule Pickup"
                            onClick={() => navigate('/donor/orders')}
                        />
                        <QuickAction
                            icon={<FiUser />}
                            label="Profile Settings"
                            onClick={() => navigate('/donor/settings')}
                        />
                    </div>
                </div>

                {/* Interactive Map */}
                <div id="dashboard-map" className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2"><FiMapPin className="text-red-500" /> Nearby NGOs</h3>
                    
                    <div className="flex-1 w-full h-48 rounded-xl overflow-hidden border border-gray-200 shadow-inner relative z-0 min-h-[220px]">
                        <MapContainer center={mapCenter} zoom={13} scrollWheelZoom={false} style={{ height: "100%", width: "100%", zIndex: 0 }}>
                            <TileLayer
                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            {/* Marker representing the user/donor location */}
                            <Marker position={mapCenter}>
                                <Popup>Your Default Area</Popup>
                            </Marker>
                            {/* Real food markers if they exist for this donor */}
                            {foods.map(food => food.latitude && (
                                <Marker key={food._id} position={[food.latitude, food.longitude]}>
                                    <Popup>
                                        <b className="text-green-600">{food.title}</b><br />{food.location}
                                    </Popup>
                                </Marker>
                            ))}
                            
                            {/* Mock NGO markers jumping off the local map array */}
                            {mockNgos.map(ngo => (
                                <Marker key={ngo.id} position={[ngo.lat, ngo.lng]}>
                                    <Popup>
                                        <b className="text-green-600">{ngo.name}</b><br />Accepting donations!
                                    </Popup>
                                </Marker>
                            ))}
                        </MapContainer>
                    </div>
                    
                    <p className="text-sm font-medium text-gray-500 mt-4 flex items-center gap-2 bg-gray-50 p-2 rounded-lg">
                        <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse"></span>
                        {mockNgos.length} NGOs within your local region are actively looking for donations today.
                    </p>
                </div>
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

// Activity Item Component
const ActivityItem = ({ item }) => {
    const statusColors = {
        Available: 'text-green-600 bg-green-100 border-green-200',
        Accepted: 'text-blue-600 bg-blue-100 border-blue-200',
        Collected: 'text-gray-600 bg-gray-100 border-gray-200',
    };
    const status = item.status || 'Available';
    return (
        <div className="flex items-start gap-3 border-b border-gray-100 pb-3 last:border-0 last:pb-0">
            <div className={`w-2.5 h-2.5 mt-1.5 rounded-full ${statusColors[status]?.split(' ')[0]} bg-current`} />
            <div className="flex-1">
                <p className="text-sm font-bold text-gray-800 truncate" title={item.title}>{item.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                    {item.quantity} servings • {new Date(item.createdAt).toLocaleDateString()}
                </p>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${statusColors[status] || statusColors.Available}`}>
                {status}
            </span>
        </div>
    );
};

// Quick Action Component
const QuickAction = ({ icon, label, onClick }) => (
    <button
        onClick={onClick}
        className="flex flex-col items-center gap-3 p-4 bg-white border border-gray-200 hover:border-green-300 hover:shadow-md hover:bg-green-50 rounded-xl transition-all group"
    >
        <div className="text-gray-400 group-hover:text-green-600 text-2xl transition-colors">{icon}</div>
        <span className="text-xs font-bold text-gray-700 group-hover:text-green-700">{label}</span>
    </button>
);

export default DonorDashboard;