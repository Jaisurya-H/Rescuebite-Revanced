import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

const Sidebar = ({ role }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [userRole, setUserRole] = useState(role);
    const [userName, setUserName] = useState("User");
    const [userEmail, setUserEmail] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setUserRole(payload.role);
                // Assume payload contains name and email. Fallback to generic if not present
                if (payload.name) setUserName(payload.name);
                if (payload.email) setUserEmail(payload.email);
            } catch (e) {
                console.error("Error parsing sidebar token", e);
            }
        }
    }, [role]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    const navItems = userRole === "Donor" ? [
        { name: "Dashboard", path: "/donor", icon: "fa-chart-line" },
        { name: "Post Food", path: "/donor/post-food", icon: "fa-plus-circle" },
        { name: "Orders", path: "/donor/orders", icon: "fa-clipboard-list" },
        { name: "Settings", path: "/donor/settings", icon: "fa-cog" },
    ] : userRole === "NGO" ? [
        { name: "Dashboard", path: "/ngo", icon: "fa-chart-line" },
        { name: "Orders", path: "/ngo/orders", icon: "fa-clipboard-list" },
        { name: "Settings", path: "/ngo/settings", icon: "fa-cog" },
    ] : [
        { name: "Dashboard", path: "/admin", icon: "fa-chart-line" },
        { name: "Settings", path: "/admin/settings", icon: "fa-cog" },
    ];

    return (
        <aside className="w-20 md:w-64 bg-rescue-dark text-white flex flex-col items-center md:items-start transition-all sticky top-0 h-screen shadow-lg z-50">
            <div className="w-full h-16 md:h-20 flex justify-center md:justify-start items-center gap-3 px-4 border-b border-white/10">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-white rounded-full flex items-center justify-center font-extrabold text-xl text-rescue-primary overflow-hidden">
                    <img
                        src="https://dynamic.design.com/asset/logo/ed0bbda8-586c-4239-bb32-0ccf4725c87f/logo-search-grid-2x?logoTemplateVersion=2&v=638772112686900000&text=RescueBite&colorpalette=green"
                        alt="Logo"
                        className="w-full h-full object-cover p-1"
                    />
                </div>
                <h2 className="hidden md:block text-xl font-bold tracking-tight text-white m-0">
                    RescueBite
                </h2>
            </div>

            <ul className="w-full list-none p-0 m-0 mt-4 flex-grow">
                {navItems.map((item) => (
                    <li key={item.name} className="w-full mb-1">
                        <Link
                            to={item.path}
                            className={`w-full flex items-center gap-4 px-5 py-4 transition-all no-underline ${location.pathname === item.path ? "bg-white/10 border-l-4 border-rescue-primary text-white" : "border-l-4 border-transparent text-gray-400 hover:text-white hover:bg-white/5"}`}
                        >
                            <i className={`fas ${item.icon} text-lg md:text-xl md:w-6 text-center`}></i>
                            <span className="hidden md:block font-medium">{item.name}</span>
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="w-full p-4 border-t border-white/10 mt-auto">
                <div className="flex items-center gap-3 px-2 mb-4 hidden md:flex">
                    <div className="w-10 h-10 rounded-full bg-rescue-primary flex justify-center items-center text-white shrink-0">
                        <i className="fas fa-user"></i>
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold text-white truncate w-full" title={userName}>{userName}</span>
                        <span className="text-xs text-rescue-secondary truncate w-full" title={userEmail || `${userRole?.toLowerCase()}@rescue.com`}>
                            {userEmail || `${userRole?.toLowerCase()}@rescue.com`}
                        </span>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center md:justify-start gap-4 px-3 py-3 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors bg-transparent border-none cursor-pointer"
                >
                    <i className="fas fa-sign-out-alt text-lg"></i>
                    <span className="hidden md:block font-medium">Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
