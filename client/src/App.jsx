import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Search from './pages/Search';
import Booking from './pages/Booking';
import MyBookings from './pages/MyBookings';
import Profile from './pages/Profile';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminHome from './pages/admin/AdminHome';
import AdminAirlines from './pages/admin/AdminAirlines';
import AdminAirports from './pages/admin/AdminAirports';
import AdminSchedules from './pages/admin/AdminSchedules';
import AdminBookings from './pages/admin/AdminBookings';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/search" element={<Search />} />

          <Route path="/booking" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>}>
            <Route index element={<AdminHome />} />
            <Route path="airlines" element={<AdminAirlines />} />
            <Route path="airports" element={<AdminAirports />} />
            <Route path="schedules" element={<AdminSchedules />} />
            <Route path="bookings" element={<AdminBookings />} />
          </Route>

          <Route path="*" element={
            <div className="flex flex-col items-center justify-center gap-4 py-32 text-center">
              <p className="font-display text-6xl font-extrabold text-slate-200">404</p>
              <p className="font-display text-xl font-bold text-slate-700">Page not found</p>
              <a href="/" className="btn-primary mt-2">Go home</a>
            </div>
          } />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
