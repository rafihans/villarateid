import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios.js';
import AdminLayout from '../../components/AdminLayout.jsx';

export default function UserManage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState('add');
  const [form, setForm] = useState({ nama: '', email: '', password: '' });
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      setLoading(true);
      const res = await api.get('/user/all');
      setUsers(res.data.data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      alert('Gagal memuat data user');
    } finally {
      setLoading(false);
    }
  }

  function openAddForm() {
    setFormMode('add');
    setForm({ nama: '', email: '', password: '' });
    setEditingId(null);
    setShowForm(true);
  }

  function openEditForm(user) {
    setFormMode('edit');
    setForm({ nama: user.nama, email: user.email, password: '' });
    setEditingId(user.id);
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      if (formMode === 'add') {
        if (!form.password) {
          alert('Password harus diisi');
          return;
        }
        await api.post('/user/register', form);
        alert('User berhasil ditambahkan');
      } else {
        const updateData = { nama: form.nama, email: form.email };
        if (form.password) updateData.password = form.password;
        await api.put(`/user/${editingId}`, updateData);
        alert('User berhasil diperbarui');
      }
      setShowForm(false);
      fetchUsers();
    } catch (error) {
      console.error('Error:', error);
      alert(error.response?.data?.message || 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Yakin ingin menghapus user ini?')) return;
    try {
      await api.delete(`/user/${id}`);
      alert('User berhasil dihapus');
      fetchUsers();
    } catch (error) {
      console.error('Error:', error);
      alert('Gagal menghapus user');
    }
  }

  return (
    <AdminLayout title="Kelola User">
      <div style={{ marginBottom: 24 }}>
        <button onClick={openAddForm} className="btn btn-primary">+ Tambah User Baru</button>
      </div>

      {loading && <div className="loader">Loading...</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3>{formMode === 'add' ? 'Tambah User Baru' : 'Edit User'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Nama</label>
              <input
                type="text"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Password {formMode === 'edit' && '(kosongkan jika tidak diubah)'}</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required={formMode === 'add'}
                minLength={6}
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {formMode === 'add' ? 'Tambah' : 'Perbarui'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost">Batal</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--color-line)' }}>
              <th style={{ padding: 12, textAlign: 'left', fontWeight: 600 }}>No</th>
              <th style={{ padding: 12, textAlign: 'left', fontWeight: 600 }}>Nama</th>
              <th style={{ padding: 12, textAlign: 'left', fontWeight: 600 }}>Email</th>
              <th style={{ padding: 12, textAlign: 'left', fontWeight: 600 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, idx) => (
              <tr key={user.id} style={{ borderBottom: '1px solid var(--color-line)' }}>
                <td style={{ padding: 12 }}>{idx + 1}</td>
                <td style={{ padding: 12 }}>{user.nama}</td>
                <td style={{ padding: 12, fontSize: '0.9rem', color: 'var(--color-text-soft)' }}>{user.email}</td>
                <td style={{ padding: 12 }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => openEditForm(user)} className="btn btn-ghost btn-sm">Edit</button>
                    <button onClick={() => handleDelete(user.id)} className="btn btn-ghost btn-sm" style={{ color: 'var(--color-clay)' }}>Hapus</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {users.length === 0 && !loading && <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--color-text-soft)' }}>Belum ada user</p>}
    </AdminLayout>
  );
}
