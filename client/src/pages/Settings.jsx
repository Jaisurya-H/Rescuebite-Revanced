import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { FiUser, FiBell, FiShield, FiGlobe, FiSave, FiLock, FiSmartphone, FiMail } from "react-icons/fi";

const Settings = () => {
    const [activeTab, setActiveTab] = useState("profile");
    const [isLoading, setIsLoading] = useState(false);
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        role: "",
        organization: ""
    });

    const [preferences, setPreferences] = useState({
        emailNotifications: true,
        smsAlerts: false,
        language: "english",
        darkMode: false,
        twoFactorAuth: false
    });

    useEffect(() => {
        // Load mock/real user data from token
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setProfile({
                    name: payload.name || "User",
                    email: payload.email || "user@rescuebite.com",
                    role: payload.role || "Donor",
                    organization: payload.organization || ""
                });
            } catch (e) {
                console.error("Failed to parse token in settings", e);
            }
        }
    }, []);

    const handleProfileChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handlePreferenceToggle = (key) => {
        setPreferences({ ...preferences, [key]: !preferences[key] });
    };

    const handleSave = async () => {
        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            toast.success("Settings saved successfully!");
        }, 800);
    };

    const tabs = [
        { id: "profile", label: "Profile Information", icon: <FiUser /> },
        { id: "notifications", label: "Notifications", icon: <FiBell /> },
        { id: "security", label: "Security & Privacy", icon: <FiShield /> },
        { id: "preferences", label: "App Preferences", icon: <FiGlobe /> },
    ];

    return (
        <div className="flex-1 bg-gray-50/50 p-4 md:p-8 min-h-screen">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Account Settings</h1>
                    <p className="text-gray-500 mt-2">Manage your account preferences and personal information.</p>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar Nav */}
                    <div className="w-full md:w-64 shrink-0">
                        <nav className="flex flex-col gap-1 bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-sm font-semibold transition-all duration-200 ${activeTab === tab.id
                                        ? "bg-green-50 text-green-700 shadow-sm"
                                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                        }`}
                                >
                                    <span className={`text-lg ${activeTab === tab.id ? 'text-green-600' : 'text-gray-400'}`}>
                                        {tab.icon}
                                    </span>
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 min-h-[500px]">
                            
                            {/* Profile Tab */}
                            {activeTab === "profile" && (
                                <div className="animate-fadeIn">
                                    <div className="flex items-center gap-6 mb-8 pb-8 border-b border-gray-100">
                                        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-green-400 to-green-600 flex items-center justify-center text-3xl text-white font-bold shadow-lg ring-4 ring-green-50">
                                            {profile.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900">{profile.name}</h3>
                                            <p className="text-gray-500 text-sm mt-1">{profile.role} Account</p>
                                            <button className="mt-3 text-sm font-semibold text-green-600 hover:text-green-700 bg-green-50 px-4 py-1.5 rounded-lg transition-colors">
                                                Change Avatar
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={profile.name}
                                                onChange={handleProfileChange}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all bg-gray-50 focus:bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                                            <div className="relative">
                                                <FiMail className="absolute left-4 top-3.5 text-gray-400" />
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={profile.email}
                                                    onChange={handleProfileChange}
                                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all bg-gray-50 focus:bg-white"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Organization (Optional)</label>
                                            <input
                                                type="text"
                                                name="organization"
                                                value={profile.organization}
                                                onChange={handleProfileChange}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all bg-gray-50 focus:bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Account Role</label>
                                            <input
                                                type="text"
                                                disabled
                                                value={profile.role}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Notifications Tab */}
                            {activeTab === "notifications" && (
                                <div className="animate-fadeIn">
                                    <h2 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Notification Preferences</h2>
                                    
                                    <div className="space-y-6">
                                        <ToggleRow 
                                            icon={<FiMail />}
                                            title="Email Notifications" 
                                            description="Receive daily summaries and critical alerts via email."
                                            checked={preferences.emailNotifications}
                                            onChange={() => handlePreferenceToggle('emailNotifications')}
                                        />
                                        <ToggleRow 
                                            icon={<FiSmartphone />}
                                            title="SMS Alerts" 
                                            description="Get instant text messages for urgent pickup requests."
                                            checked={preferences.smsAlerts}
                                            onChange={() => handlePreferenceToggle('smsAlerts')}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Security Tab */}
                            {activeTab === "security" && (
                                <div className="animate-fadeIn">
                                    <h2 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Security Settings</h2>
                                    
                                    <div className="mb-8 p-5 bg-blue-50/50 border border-blue-100 rounded-2xl flex items-start gap-4">
                                        <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                                            <FiLock size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900">Change Password</h4>
                                            <p className="text-sm text-gray-600 mt-1 mb-3">Ensure your account is using a long, random password to stay secure.</p>
                                            <button className="text-sm font-semibold bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition">
                                                Update Password
                                            </button>
                                        </div>
                                    </div>

                                    <ToggleRow 
                                        icon={<FiShield />}
                                        title="Two-Factor Authentication" 
                                        description="Add an extra layer of security to your account."
                                        checked={preferences.twoFactorAuth}
                                        onChange={() => handlePreferenceToggle('twoFactorAuth')}
                                    />
                                </div>
                            )}

                            {/* Preferences Tab */}
                            {activeTab === "preferences" && (
                                <div className="animate-fadeIn">
                                    <h2 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">App Preferences</h2>
                                    
                                    <div className="mb-6">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Display Language</label>
                                        <select 
                                            value={preferences.language}
                                            onChange={(e) => setPreferences({...preferences, language: e.target.value})}
                                            className="w-full md:w-1/2 px-4 py-3 rounded-xl border border-gray-200 focus:border-green-500 outline-none bg-gray-50 focus:bg-white"
                                        >
                                            <option value="english">English (US)</option>
                                            <option value="spanish">Spanish (ES)</option>
                                            <option value="french">French (FR)</option>
                                            <option value="hindi">Hindi (IN)</option>
                                        </select>
                                    </div>

                                    <ToggleRow 
                                        icon={<FiGlobe />}
                                        title="Dark Mode Experience" 
                                        description="Switch the app interface native color scheme."
                                        checked={preferences.darkMode}
                                        onChange={() => handlePreferenceToggle('darkMode')}
                                    />
                                </div>
                            )}

                            {/* Footer Actions */}
                            <div className="mt-10 pt-6 border-t border-gray-100 flex justify-end gap-3">
                                <button className="px-6 py-2.5 rounded-xl font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
                                    Discard Changes
                                </button>
                                <button 
                                    onClick={handleSave}
                                    disabled={isLoading}
                                    className="px-6 py-2.5 rounded-xl font-semibold bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-70"
                                >
                                    {isLoading ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    ) : (
                                        <FiSave />
                                    )}
                                    {isLoading ? "Saving..." : "Save Preferences"}
                                </button>
                            </div>
                            
                        </div>
                    </div>
                </div>
            </div>
            
            <style>{`
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-in-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(5px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

// Reusable Toggle Row Component
const ToggleRow = ({ icon, title, description, checked, onChange }) => (
    <div className="flex items-center justify-between p-4 bg-gray-50/50 border border-gray-200/60 rounded-xl hover:bg-gray-50 transition-colors">
        <div className="flex items-start gap-4">
            <div className="mt-1 text-gray-400 text-xl">{icon}</div>
            <div>
                <h4 className="font-semibold text-gray-900">{title}</h4>
                <p className="text-sm text-gray-500 mt-0.5">{description}</p>
            </div>
        </div>
        <button 
            type="button"
            onClick={onChange}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 ${checked ? 'bg-green-500' : 'bg-gray-200'}`}
        >
            <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
    </div>
);

export default Settings;
