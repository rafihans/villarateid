import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { useUserAuth } from '../context/UserAuthContext.jsx';

// Hook untuk mengelola daftar villa favorit pengguna yang sedang login.
// Dipakai di halaman mana pun yang menampilkan VillaCard, supaya tombol hati bisa aktif/tersinkron.
export default function useFavorit() {
  const { isLoggedIn } = useUserAuth();
  const [favoritIds, setFavoritIds] = useState(new Set());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      setFavoritIds(new Set());
      setLoaded(true);
      return;
    }
    api.get('/favorit')
      .then((res) => setFavoritIds(new Set((res.data || []).map((v) => v.id))))
      .catch(() => setFavoritIds(new Set()))
      .finally(() => setLoaded(true));
  }, [isLoggedIn]);

  const toggleFavorit = useCallback(async (villaId) => {
    if (!isLoggedIn) return { needLogin: true };
    try {
      const res = await api.post(`/favorit/${villaId}/toggle`);
      setFavoritIds((prev) => {
        const next = new Set(prev);
        if (res.data.favorit) next.add(villaId); else next.delete(villaId);
        return next;
      });
      return { favorit: res.data.favorit };
    } catch (err) {
      console.error('Gagal toggle favorit:', err.response?.status, err.response?.data || err.message);
      return { error: err.response?.data?.message || `Gagal memperbarui favorit (${err.response?.status || 'tidak ada koneksi ke server'}).` };
    }
  }, [isLoggedIn]);

  return { favoritIds, loaded, toggleFavorit, isFavorited: (id) => favoritIds.has(id) };
}
