import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../lib/api";
import toast from "react-hot-toast";
import {
    FiUser,
    FiMail,
    FiLock,
    FiPhone,
    FiMapPin,
    FiEye,
    FiEyeOff,
    FiBriefcase,
    FiFileText,
    FiCheckCircle
} from "react-icons/fi";

const Register = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [role, setRole] = useState("Donor");
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        contactNumber: "",
        location: "",
        role: "Donor",
        organizationName: "",
        businessType: "",
        proofOfRegistration: ""
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRoleChange = (newRole) => {
        setRole(newRole);
        setFormData({ ...formData, role: newRole });
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        // Basic frontend validation
        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        setIsLoading(true);
        try {
            // Remove confirmPassword before sending to API
            const { confirmPassword, ...submitData } = formData;
            const res = await API.post("/auth/register", submitData);
            toast.success(res.data.message);
            navigate("/login");
        } catch (error) {
            toast.error(error.response?.data?.message || "Registration Error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex flex-col">
            <div className="flex-grow flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-start">
                    {/* Left side - Illustration & message */}
                    <div className="hidden lg:block">
                        <h1 className="text-4xl font-extrabold text-gray-800 mb-4">
                            Join <span className="text-green-600">RescueBite</span>
                        </h1>
                        <p className="text-lg text-gray-600 mb-8">
                            Create an account to start reducing food waste and helping communities.
                        </p>
                        <img
                            src="https://th.bing.com/th/id/OIP.coW8N4N0nWgFnYwPh_o8ggHaEH?w=312&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3"
                            alt="Food sharing illustration"
                            className="w-full max-w-md"
                        />
                        <div className="mt-8 space-y-4">
                            <div className="flex items-center gap-3">
                                <FiCheckCircle className="text-green-600 text-xl" />
                                <p className="text-gray-700">List surplus food for donation</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <FiCheckCircle className="text-green-600 text-xl" />
                                <p className="text-gray-700">Receive real‑time alerts for nearby donations</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <FiCheckCircle className="text-green-600 text-xl" />
                                <p className="text-gray-700">Track your impact on the community</p>
                            </div>
                        </div>
                    </div>

                    {/* Registration Card */}
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden transform transition-all hover:shadow-2xl">
                        <div className="bg-green-600 p-6 text-center">
                            <h2 className="text-2xl font-bold text-white">Create Account</h2>
                            <p className="text-green-100 mt-1">Join as a donor or recipient</p>
                        </div>

                        <div className="p-8">
                            {/* Role Toggle */}
                            <div className="flex gap-3 mb-8">
                                <button
                                    type="button"
                                    onClick={() => handleRoleChange("Donor")}
                                    className={`flex-1 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${role === "Donor"
                                        ? "bg-green-600 text-white shadow-md"
                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                        }`}
                                >
                                    <FiBriefcase /> I want to donate
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleRoleChange("NGO")}
                                    className={`flex-1 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${role === "NGO"
                                        ? "bg-green-600 text-white shadow-md"
                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                        }`}
                                >
                                    <FiUser /> I'm an NGO
                                </button>
                            </div>

                            <form onSubmit={handleRegister} className="space-y-5">
                                {/* Common Fields */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        {role === "Donor" ? "Full Name / Organization Name" : "Organization Name"}
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FiUser className="text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                            placeholder={role === "Donor" ? "Enter your name" : "Enter NGO name"}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FiMail className="text-gray-400" />
                                        </div>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                            placeholder="you@example.com"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <FiPhone className="text-gray-400" />
                                            </div>
                                            <input
                                                type="tel"
                                                name="contactNumber"
                                                value={formData.contactNumber}
                                                onChange={handleChange}
                                                required
                                                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                                placeholder="+1234567890"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">City / Area</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <FiMapPin className="text-gray-400" />
                                            </div>
                                            <input
                                                type="text"
                                                name="location"
                                                value={formData.location}
                                                onChange={handleChange}
                                                required
                                                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                                placeholder="New York"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Password Fields */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FiLock className="text-gray-400" />
                                        </div>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                            className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                            placeholder="••••••••"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                        >
                                            {showPassword ? <FiEyeOff /> : <FiEye />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FiLock className="text-gray-400" />
                                        </div>
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            required
                                            className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                            placeholder="••••••••"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                        >
                                            {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
                                        </button>
                                    </div>
                                </div>

                                {/* Role-Specific Fields */}
                                {role === 'NGO' && (
                                    <div className="space-y-4 border-t pt-4 animate-fadeIn">
                                        <h4 className="font-semibold text-gray-800">NGO Details</h4>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Organization Name</label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <FiBriefcase className="text-gray-400" />
                                                </div>
                                                <input
                                                    type="text"
                                                    name="organizationName"
                                                    value={formData.organizationName}
                                                    onChange={handleChange}
                                                    required={role === 'NGO'}
                                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                                    placeholder="Official NGO Name"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Proof of Registration (TAX ID / PAN)</label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <FiFileText className="text-gray-400" />
                                                </div>
                                                <input
                                                    type="text"
                                                    name="proofOfRegistration"
                                                    value={formData.proofOfRegistration}
                                                    onChange={handleChange}
                                                    required={role === 'NGO'}
                                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                                    placeholder="Registration Number"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {role === 'Donor' && (
                                    <div className="space-y-4 border-t pt-4 animate-fadeIn">
                                        <h4 className="font-semibold text-gray-800">Donor Details</h4>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Business Type</label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <FiBriefcase className="text-gray-400" />
                                                </div>
                                                <select
                                                    name="businessType"
                                                    value={formData.businessType}
                                                    onChange={handleChange}
                                                    required={role === 'Donor'}
                                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition appearance-none bg-white"
                                                >
                                                    <option value="">Select Type</option>
                                                    <option value="Restaurant">Restaurant</option>
                                                    <option value="Hotel">Hotel / Catering</option>
                                                    <option value="Event">Event Organizer</option>
                                                    <option value="Individual">Individual Donor</option>
                                                </select>
                                            </div>
                                        </div>
                                        {(formData.businessType === 'Restaurant' || formData.businessType === 'Hotel') && (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                        <FiBriefcase className="text-gray-400" />
                                                    </div>
                                                    <input
                                                        type="text"
                                                        name="organizationName"
                                                        value={formData.organizationName}
                                                        onChange={handleChange}
                                                        required={formData.businessType === 'Restaurant' || formData.businessType === 'Hotel'}
                                                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
                                                        placeholder="Name of your establishment"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition transform hover:-translate-y-0.5 mt-6"
                                >
                                    {isLoading ? (
                                        <>
                                            <svg
                                                className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                            >
                                                <circle
                                                    className="opacity-25"
                                                    cx="12"
                                                    cy="12"
                                                    r="10"
                                                    stroke="currentColor"
                                                    strokeWidth="4"
                                                ></circle>
                                                <path
                                                    className="opacity-75"
                                                    fill="currentColor"
                                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                                ></path>
                                            </svg>
                                            Creating account...
                                        </>
                                    ) : (
                                        "Sign Up"
                                    )}
                                </button>
                            </form>

                            {/* Sign in link */}
                            <p className="text-center mt-8 text-sm text-gray-600">
                                Already have an account?{" "}
                                <Link to="/login" className="font-medium text-green-600 hover:text-green-500">
                                    Sign in
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Simple Footer (optional) */}
            <footer className="bg-gray-800 text-gray-300 py-8 px-4 text-center">
                <p>&copy; {new Date().getFullYear()} RescueBite. All rights reserved.</p>
            </footer>

            {/* Animation keyframes */}
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
            `}</style>
        </div>
    );
};

export default Register;