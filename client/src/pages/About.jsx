import { Link } from "react-router-dom";
import { FiUsers, FiMapPin, FiCheckCircle } from "react-icons/fi";

const About = () => {
    return (
        <div className="flex-1 bg-white font-sans">
            {/* Header Section */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 py-20 px-4 text-center">
                <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">About RescueBite</h1>
                <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                    We're building a network of compassion. RescueBite leverages real-time technology to instantly match food surplus with local communities that need it most.
                </p>
            </div>

            {/* Mission Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
                        <p className="text-lg text-gray-600 mb-4 leading-relaxed">
                            A third of all food produced globally goes to waste while millions face hunger. RescueBite was created to solve this devastating logistical failure.
                        </p>
                        <p className="text-lg text-gray-600 leading-relaxed">
                            By providing a lightning-fast, real-time application bridging Donor entities (restaurants, events, bakeries) with vetted NGOs (Orphanages, Homeless Shelters), we eliminate the friction in charitable food donation.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <img className="rounded-2xl shadow-lg w-full h-48 object-cover" src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" alt="Charity Box" />
                        <img className="rounded-2xl shadow-lg w-full h-48 object-cover mt-8" src="https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" alt="Helping hand" />
                    </div>
                </div>
            </div>

            {/* How It Works */}
            <div className="bg-gray-50 py-16 lg:py-24">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold text-gray-900 mb-12">How it Works</h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition">
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-6">
                                <span className="text-3xl">🍲</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">1. Post Surplus</h3>
                            <p className="text-gray-600">Donors upload quick details about available food, dropping a pin on the map instantly.</p>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition">
                            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-6">
                                <FiMapPin />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">2. Alert NGOs</h3>
                            <p className="text-gray-600">Our real-time Socket.io engine pings nearby vetted shelters and organizations.</p>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition">
                            <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-6">
                                <FiCheckCircle />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">3. Claim & Serve</h3>
                            <p className="text-gray-600">NGOs claim the meal, chat with the donor for logistics, and securely pick it up.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Join Us CTA */}
            <div className="py-20 text-center px-4">
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Be part of the solution</h2>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <Link
                        to="/register"
                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-10 rounded-full shadow-md transition transform hover:-translate-y-1"
                    >
                        Join Us Now
                    </Link>
                    <Link
                        to="/login"
                        className="bg-white text-green-600 border-2 border-green-600 font-bold py-3 px-10 rounded-full shadow-sm hover:bg-green-50 transition"
                    >
                        Sign In
                    </Link>
                </div>
            </div>

            <footer className="bg-gray-800 text-gray-300 py-8 px-4 text-center">
                <p>&copy; {new Date().getFullYear()} RescueBite. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default About;
