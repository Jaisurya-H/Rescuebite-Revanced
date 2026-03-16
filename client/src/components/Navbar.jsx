import { Link } from "react-router-dom";

const Navbar = () => {
    const token = localStorage.getItem("token");

    return (
        <header className="bg-white shadow-[0_2px_10px_rgba(0,0,0,0.1)] fixed w-full top-0 z-[1000]">
            <div className="max-w-[1200px] mx-auto px-5">
                <nav className="flex justify-between items-center py-4">
                    <div className="flex items-center">
                        <img
                            src="https://dynamic.design.com/asset/logo/ed0bbda8-586c-4239-bb32-0ccf4725c87f/logo-search-grid-2x?logoTemplateVersion=2&v=638772112686900000&text=RescueBite&colorpalette=green"
                            alt="RescueBite"
                            className="h-10 mr-2.5"
                        />
                        <h1 className="text-rescue-primary text-2xl font-bold m-0 pt-1">
                            <Link to="/">RescueBite</Link>
                        </h1>
                    </div>

                    <ul className="flex list-none m-0 p-0 items-center">
                        {/* Hidden links on small screens for brevity, just keeping auth buttons visible */}
                        <li className="hidden md:block ml-7">
                            <Link to="/" className="text-rescue-dark font-medium px-2 py-1 transition-colors hover:text-rescue-primary">Home</Link>
                        </li>
                        <li className="hidden md:block ml-7">
                            <Link to="/about" className="text-rescue-dark font-medium px-2 py-1 transition-colors hover:text-rescue-primary">About Us</Link>
                        </li>
                        <li className="ml-7">
                            {!token ? (
                                <Link to="/login" className="inline-block bg-rescue-primary text-white py-2 px-5 rounded-full font-semibold transition-all hover:bg-[#5aa042] hover:-translate-y-0.5 hover:shadow-md border-none cursor-pointer">
                                    Sign In
                                </Link>
                            ) : (
                                <button
                                    onClick={() => {
                                        localStorage.removeItem("token");
                                        window.location.href = "/";
                                    }}
                                    className="inline-block bg-transparent text-rescue-primary border-2 border-rescue-primary py-1.5 px-5 rounded-full font-semibold transition-all hover:bg-rescue-primary hover:text-white cursor-pointer"
                                >
                                    Logout
                                </button>
                            )}
                        </li>
                    </ul>
                </nav>
            </div>
        </header>
    );
};

export default Navbar;
