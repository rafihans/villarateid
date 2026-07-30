import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ChatWidget from './components/ChatWidget.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Home from './pages/public/Home.jsx';
import VillaList from './pages/public/VillaList.jsx';
import VillaDetail from './pages/public/VillaDetail.jsx';
import Ranking from './pages/public/Ranking.jsx';

import Login from './pages/admin/Login.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import VillaManage from './pages/admin/VillaManage.jsx';
import KriteriaManage from './pages/admin/KriteriaManage.jsx';
import NilaiManage from './pages/admin/NilaiManage.jsx';
import HasilPerhitungan from './pages/admin/HasilPerhitungan.jsx';
import FasilitasManage from './pages/admin/FasilitasManage.jsx';
import UserManage from './pages/admin/UserManage.jsx';
import UlasanManage from './pages/admin/UlasanManage.jsx';
import PengaturanManage from './pages/admin/PengaturanManage.jsx';
import Favorit from './pages/public/Favorit.jsx';
import RiwayatPencarian from './pages/public/RiwayatPencarian.jsx';
import UserProtectedRoute from './components/UserProtectedRoute.jsx';

function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <ChatWidget />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Halaman publik */}
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/villa" element={<PublicLayout><VillaList /></PublicLayout>} />
      <Route path="/villa/:id" element={<PublicLayout><VillaDetail /></PublicLayout>} />
      <Route path="/rekomendasi" element={<PublicLayout><Ranking /></PublicLayout>} />
      <Route path="/favorit" element={<PublicLayout><UserProtectedRoute><Favorit /></UserProtectedRoute></PublicLayout>} />
      <Route path="/riwayat" element={<PublicLayout><UserProtectedRoute><RiwayatPencarian /></UserProtectedRoute></PublicLayout>} />

      {/* Admin (tidak ditautkan di navigasi publik) */}
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/admin/villa" element={<ProtectedRoute><VillaManage /></ProtectedRoute>} />
      <Route path="/admin/kriteria" element={<ProtectedRoute><KriteriaManage /></ProtectedRoute>} />
      <Route path="/admin/nilai" element={<ProtectedRoute><NilaiManage /></ProtectedRoute>} />
      <Route path="/admin/fasilitas" element={<ProtectedRoute><FasilitasManage /></ProtectedRoute>} />
      <Route path="/admin/hasil" element={<ProtectedRoute><HasilPerhitungan /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute><UserManage /></ProtectedRoute>} />
      <Route path="/admin/ulasan" element={<ProtectedRoute><UlasanManage /></ProtectedRoute>} />
      <Route path="/admin/pengaturan" element={<ProtectedRoute><PengaturanManage /></ProtectedRoute>} />

      <Route path="*" element={<PublicLayout><div className="container" style={{ padding: 80 }}><h1>404</h1><p>Halaman tidak ditemukan.</p></div></PublicLayout>} />
    </Routes>
  );
}
