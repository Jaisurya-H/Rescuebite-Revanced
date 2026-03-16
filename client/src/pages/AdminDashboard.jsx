import { useEffect, useState } from "react";
import API from "../lib/api";
import toast from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { FiUsers, FiPackage, FiMapPin, FiTrash2, FiActivity } from "react-icons/fi";

// Fix for default Leaflet marker icons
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

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [foods, setFoods] = useState([]);
    const [activeTab, setActiveTab] = useState("users");

    const fetchData = async () => {
        try {
            const [usersRes, foodsRes] = await Promise.all([
                API.get("/admin/users"),
                API.get("/admin/foods")
            ]);
            setUsers(usersRes.data);
            setFoods(foodsRes.data);
        } catch (error) {
            console.error("Error fetching admin data:", error);
        }
    };

    useEffect(() => {
        fetchData();

        const handleRealtimeUpdate = () => {
            fetchData();
        };

        window.addEventListener("foodDataChanged", handleRealtimeUpdate);
        return () => window.removeEventListener("foodDataChanged", handleRealtimeUpdate);
    }, []);

    const deleteUser = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            await API.delete(`/admin/users/${id}`);
            toast.success("User deleted successfully");
            fetchData();
        } catch (error) {
            toast.error("Error deleting user");
        }
    };

    const deleteFood = async (id) => {
        if (!window.confirm("Are you sure you want to delete this food posting?")) return;
        try {
            await API.delete(`/admin/foods/${id}`);
            toast.success("Food deleted successfully");
            fetchData();
        } catch (error) {
            toast.error("Error deleting food");
        }
    };

    return (
        <div className="flex-1 bg-[#f4f6f9] p-5 lg:p-8">
            <h2 className="text-2xl text-rescue-dark font-semibold mb-5 pl-1 border-l-4 border-rescue-primary">Admin Dashboard</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div
                    onClick={() => setActiveTab("users")}
                    className={`p-6 rounded-2xl shadow-sm flex items-center gap-4 cursor-pointer transition-all border ${activeTab === 'users' ? 'bg-blue-50 border-blue-200 shadow-md ring-1 ring-blue-100' : 'bg-white border-gray-100 hover:bg-gray-50'}`}
                >
                    <div className="w-14 h-14 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-2xl shadow-inner">
                        <FiUsers />
                    </div>
                    <div>
                        <h3 className="text-3xl font-extrabold text-gray-900 leading-none">{users.length}</h3>
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mt-1">Platform Users</p>
                    </div>
                </div>
                
                <div
                    onClick={() => setActiveTab("foods")}
                    className={`p-6 rounded-2xl shadow-sm flex items-center gap-4 cursor-pointer transition-all border ${activeTab === 'foods' ? 'bg-orange-50 border-orange-200 shadow-md ring-1 ring-orange-100' : 'bg-white border-gray-100 hover:bg-gray-50'}`}
                >
                    <div className="w-14 h-14 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center text-2xl shadow-inner">
                        <FiPackage />
                    </div>
                    <div>
                        <h3 className="text-3xl font-extrabold text-gray-900 leading-none">{foods.length}</h3>
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mt-1">Total Postings</p>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-green-100 text-green-600 flex items-center justify-center text-2xl shadow-inner">
                        <FiActivity />
                    </div>
                    <div>
                        <h3 className="text-3xl font-extrabold text-gray-900 leading-none">{foods.filter(f => f.status === 'Collected').length}</h3>
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mt-1">Successful Pickups</p>
                    </div>
                </div>
            </div>

            {/* Platform Overview Map */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><FiMapPin className="text-red-500" /> Platform Activity Heatmap</h3>
                    <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full font-semibold">Live Distribution</span>
                </div>
                <div className="h-[350px] rounded-xl overflow-hidden border border-gray-100 relative z-0">
                    <MapContainer center={[11.0168, 76.9558]} zoom={11} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        {foods.map((food, idx) => (
                            // Use actual coordinates if they exist, otherwise fallback to randomized Coimbatore offsets
                            <Marker 
                                key={food._id} 
                                position={[
                                    food.latitude || (11.0168 + (Math.random() - 0.5) * 0.1), 
                                    food.longitude || (76.9558 + (Math.random() - 0.5) * 0.1)
                                ]}
                            >
                                <Popup>
                                    <div className="p-1">
                                        <b className="text-rescue-primary">{food.title}</b><br />
                                        <span className="text-sm font-medium">{food.location}</span><br />
                                        <span className="text-xs text-gray-500">Status: {food.status}</span>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>
            </div>

            {activeTab === "users" && (
                <div className="bg-white p-6 md:p-8 rounded-[10px] shadow-[0_4px_6px_rgba(0,0,0,0.05)]">
                    <div className="flex justify-between items-center mb-6 pb-3 border-b">
                        <h3 className="text-lg font-semibold text-gray-800 m-0">Registered Users</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider border-b">
                                    <th className="font-semibold p-4">Name</th>
                                    <th className="font-semibold p-4">Email</th>
                                    <th className="font-semibold p-4">Role</th>
                                    <th className="font-semibold p-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u._id} className="border-b transition-colors hover:bg-gray-50/50">
                                        <td className="p-4 font-medium text-rescue-dark">{u.name}</td>
                                        <td className="p-4 text-gray-600 text-sm">{u.email}</td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${u.role === 'Admin' ? 'bg-purple-100 text-purple-700' : u.role === 'NGO' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            {u.role !== 'Admin' && (
                                                <button
                                                    onClick={() => deleteUser(u._id)}
                                                    className="text-red-500 hover:text-red-700 font-semibold text-sm px-3 py-1 rounded bg-transparent border border-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                                                >
                                                    <i className="fas fa-trash-alt mr-1"></i> Delete
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === "foods" && (
                <div className="bg-white p-6 md:p-8 rounded-[10px] shadow-[0_4px_6px_rgba(0,0,0,0.05)]">
                    <div className="flex justify-between items-center mb-6 pb-3 border-b">
                        <h3 className="text-lg font-semibold text-gray-800 m-0">Food Postings Registry</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider border-b">
                                    <th className="font-semibold p-4">Title</th>
                                    <th className="font-semibold p-4">Donor</th>
                                    <th className="font-semibold p-4">Status</th>
                                    <th className="font-semibold p-4">Accepted By</th>
                                    <th className="font-semibold p-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {foods.map(f => (
                                    <tr key={f._id} className="border-b transition-colors hover:bg-gray-50/50">
                                        <td className="p-4 font-medium text-rescue-dark">{f.title}</td>
                                        <td className="p-4 text-gray-600 text-sm">{f.donor?.name || 'Unknown'}</td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${f.status === 'Available' ? 'bg-[#4CAF50]/10 text-[#4CAF50]' : f.status === 'Accepted' ? 'bg-[#FF9800]/10 text-[#FF9800]' : 'bg-gray-100 text-gray-700'}`}>
                                                {f.status}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-600 text-sm">{f.acceptedBy?.name || '-'}</td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={() => deleteFood(f._id)}
                                                className="text-red-500 hover:text-red-700 font-semibold text-sm px-3 py-1 rounded bg-transparent border border-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                                            >
                                                <i className="fas fa-trash-alt mr-1"></i> Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
