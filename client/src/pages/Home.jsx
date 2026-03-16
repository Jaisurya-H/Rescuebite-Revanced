import { Link } from "react-router-dom";
import { FiArrowRight, FiHeart, FiGlobe, FiUsers } from "react-icons/fi";

const Home = () => {
    return (
        <div className="flex-1 bg-gradient-to-br from-green-50 to-blue-50 font-sans">
            {/* Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 flex flex-col-reverse lg:flex-row items-center gap-12">
                <div className="lg:w-1/2 text-center lg:text-left">
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight mb-6 animate-[modalOpen_0.5s_ease-out]">
                        Rescue food. <br />
                        <span className="text-green-600">Feed communities.</span>
                    </h1>
                    <p className="text-lg sm:text-xl text-gray-600 mb-10 max-w-2xl mx-auto lg:mx-0">
                        Join RescueBite in our mission to bridge the gap between food surplus and food scarcity.
                        Whether you're a restaurant with extra meals or an NGO helping those in need, your journey starts here.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                        <Link
                            to="/register"
                            className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-full shadow-lg transition transform hover:-translate-y-1 hover:shadow-xl flex items-center justify-center gap-2"
                        >
                            Get Started <FiArrowRight />
                        </Link>
                        <Link
                            to="/about"
                            className="bg-white hover:bg-gray-50 text-gray-800 font-bold py-4 px-8 rounded-full shadow-md border border-gray-100 transition transform hover:-translate-y-1"
                        >
                            Learn More
                        </Link>
                    </div>
                </div>
                <div className="lg:w-1/2">
                    <img
                        src="https://th.bing.com/th/id/OIP.n4fFLDTvTPCwaNtcBfHqNgHaEK?w=288&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3"
                        alt="Volunteers organizing food"
                        className="rounded-2xl shadow-2xl w-full object-cover transform transition duration-500 hover:scale-105 h-[400px] lg:h-[500px]"
                    />
                </div>
            </div>

            {/* Impact Stats */}
            <div className="bg-white py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-gray-100">
                        <div className="p-6">
                            <FiHeart className="mx-auto text-4xl text-green-500 mb-4" />
                            <h3 className="text-4xl font-black text-gray-900 mb-2">10K+</h3>
                            <p className="text-lg text-gray-500 font-medium">Meals Rescued</p>
                        </div>
                        <div className="p-6">
                            <FiUsers className="mx-auto text-4xl text-blue-500 mb-4" />
                            <h3 className="text-4xl font-black text-gray-900 mb-2">500+</h3>
                            <p className="text-lg text-gray-500 font-medium">Partner NGOs</p>
                        </div>
                        <div className="p-6">
                            <FiGlobe className="mx-auto text-4xl text-orange-500 mb-4" />
                            <h3 className="text-4xl font-black text-gray-900 mb-2">25K kg</h3>
                            <p className="text-lg text-gray-500 font-medium">CO₂ Prevented</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Call to Action Wrapper */}
            <div className="bg-green-600 py-16 text-center text-white px-4">
                <h2 className="text-3xl font-bold mb-4">Ready to make a difference?</h2>
                <p className="text-green-100 mb-8 max-w-xl mx-auto">
                    Every meal matters. Sign up today and immediately get access to our real-time food rescue dashboard.
                </p>
                <Link
                    to="/login"
                    className="inline-block bg-white text-green-700 font-bold py-3 px-8 rounded-full shadow-lg transition hover:bg-gray-100 hover:scale-105"
                >
                    Sign In to Dashboard
                </Link>
            </div>

            {/* Simple Footer */}
            <footer className="bg-gray-800 text-gray-300 py-8 px-4 text-center">
                <p>&copy; {new Date().getFullYear()} RescueBite. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default Home;
