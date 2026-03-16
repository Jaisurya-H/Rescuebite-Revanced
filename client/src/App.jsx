import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DonorDashboard from "./pages/DonorDashboard";
import NgoDashboard from "./pages/NgoDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Settings from "./pages/Settings";
import PostFood from "./pages/PostFood";
import Orders from "./pages/Orders";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import { useEffect } from "react";

const AppLayout = () => {
  const location = useLocation();
  const isAuthPage = location.pathname.startsWith('/donor') || location.pathname.startsWith('/ngo') || location.pathname.startsWith('/admin');

  let role = "";
  if (isAuthPage) {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        role = JSON.parse(atob(token.split(".")[1])).role;
      } catch (e) { }
    }
  }

  useEffect(() => {
    // Only connect if the user is authenticated / on protected pages
    if (isAuthPage) {
      const socket = io("http://localhost:5000", {
        withCredentials: true
      });

      socket.on("newFood", (data) => {
        window.dispatchEvent(new Event("foodDataChanged"));
        if (role === 'NGO' || role === 'Admin') {
          toast.success(data.message || "New food listing available!", {
            icon: '🍲',
            duration: 5000
          });
        }
      });

      socket.on("foodAccepted", (data) => {
        window.dispatchEvent(new Event("foodDataChanged"));
        if (role === 'Donor' || role === 'Admin') {
          toast.success(data.message || "A food listing was accepted!", {
            icon: '🤝',
            duration: 5000
          });
        }
      });

      socket.on("foodCollected", (data) => {
        window.dispatchEvent(new Event("foodDataChanged"));
        if (role === 'Donor' || role === 'Admin') {
          toast.success(data.message || "A food listing was collected!", {
            icon: '✅',
            duration: 5000
          });
        }
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [isAuthPage, role]);

  return (
    <div className={`min-h-screen font-sans text-gray-900 bg-gray-50 flex ${isAuthPage ? 'flex-row overflow-hidden' : 'flex-col'}`}>
      <Toaster position="top-right" />
      {isAuthPage ? (
        <>
          <Sidebar role={role} />
          <main className="flex-1 h-screen overflow-y-auto bg-[#f4f6f9] w-full relative">
            <Routes>
              <Route path="/donor" element={<ProtectedRoute role="Donor"><DonorDashboard /></ProtectedRoute>} />
              <Route path="/donor/settings" element={<ProtectedRoute role="Donor"><Settings /></ProtectedRoute>} />
              <Route path="/donor/post-food" element={<ProtectedRoute role="Donor"><PostFood /></ProtectedRoute>} />
              <Route path="/donor/orders" element={<ProtectedRoute role="Donor"><Orders /></ProtectedRoute>} />
              <Route path="/donor/*" element={<ProtectedRoute role="Donor"><DonorDashboard /></ProtectedRoute>} />

              <Route path="/ngo" element={<ProtectedRoute role="NGO"><NgoDashboard /></ProtectedRoute>} />
              <Route path="/ngo/settings" element={<ProtectedRoute role="NGO"><Settings /></ProtectedRoute>} />
              <Route path="/ngo/orders" element={<ProtectedRoute role="NGO"><Orders /></ProtectedRoute>} />
              <Route path="/ngo/*" element={<ProtectedRoute role="NGO"><NgoDashboard /></ProtectedRoute>} />

              <Route path="/admin" element={<ProtectedRoute role="Admin"><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/settings" element={<ProtectedRoute role="Admin"><Settings /></ProtectedRoute>} />
              <Route path="/admin/*" element={<ProtectedRoute role="Admin"><AdminDashboard /></ProtectedRoute>} />
            </Routes>
          </main>
        </>
      ) : (
        <>
          <Navbar />
          <main className="flex-1 flex flex-col w-full mt-[72px]">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </main>
        </>
      )}
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;