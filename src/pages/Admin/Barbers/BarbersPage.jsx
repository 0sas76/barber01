import { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Plus, Edit2, Trash2, User, Star, X, Check } from 'lucide-react';
import { getInitials } from '../../../data/mockData';
import '../Dashboard/AdminDashboard.css';
import './Barbers.css';

const EMPTY_FORM = { name: '', specialty: '', experience: '', bio: '', status: 'active' };

const HAIR_COLORS = ['#c9a84c','#d4930a','#8b6914','#a07c30','#e8c97a'];

export default function BarbersPage() {
  const { barbers, addBarber, updateBarber, deleteBarber } = useApp();
  const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'delete'
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openAdd = () => { setForm(EMPTY_FORM); setModal('add'); };
  const openEdit = (b) => { setForm({ ...b }); setSelectedId(b.id); setModal('edit'); };
  const openDelete = (id) => { setSelectedId(id); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelectedId(null); };

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (modal === 'add') addBarber(form);
    else updateBarber(selectedId, form);
    closeModal();
  };

  const handleDelete = () => {
    deleteBarber(selectedId);
    closeModal();
  };

  const specialties = ['Classic & Fade Cut', 'Modern & Textured', 'Beard & Styling', 'Kids & Family Cut', 'Color & Treatment', 'Razor & Shave'];

  return (
    <div className="admin-page animate-fade-in">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Kelola Barber</h1>
          <p className="page-subtitle">{barbers.length} barber terdaftar</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Tambah Barber
        </button>
      </div>

      {/* Barber Cards Grid */}
      <div className="barbers-grid">
        {barbers.map((b, idx) => {
          const colorIdx = idx % HAIR_COLORS.length;
          return (
            <div key={b.id} className="barber-card card">
              <div className="barber-card-top">
                <div
                  className="barber-card-av"
                  style={{ background: `linear-gradient(135deg, ${HAIR_COLORS[colorIdx]}, ${HAIR_COLORS[(colorIdx+2)%HAIR_COLORS.length]})` }}
                >
                  {getInitials(b.name)}
                </div>
                <div className="barber-card-actions">
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(b)}>
                    <Edit2 size={15} />
                  </button>
                  <button className="btn btn-danger btn-icon btn-sm" onClick={() => openDelete(b.id)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="barber-card-body">
                <h3 className="barber-card-name">{b.name}</h3>
                <p className="barber-card-spec">{b.specialty}</p>
                <div className="barber-card-rating">
                  <Star size={12} fill="var(--accent-gold)" color="var(--accent-gold)" />
                  <span>{b.rating}</span>
                  <span className="rating-count">({b.reviews} ulasan)</span>
                </div>
                <div className="barber-card-meta">
                  <span>{b.experience} pengalaman</span>
                  <span>·</span>
                  <span>{b.totalCuts} potongan</span>
                </div>
                <p className="barber-card-bio">{b.bio}</p>
                <div className="barber-card-footer">
                  <span className={`badge ${b.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                    {b.status === 'active' ? 'Aktif' : 'Nonaktif'}
                  </span>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => updateBarber(b.id, { status: b.status === 'active' ? 'inactive' : 'active' })}
                  >
                    {b.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Add/Edit */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal === 'add' ? 'Tambah Barber' : 'Edit Barber'}</h2>
              <button className="btn btn-ghost btn-icon" onClick={closeModal}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="modal-form-content">
                <div className="form-group">
                  <label className="form-label">Nama Lengkap*</label>
                  <input name="name" value={form.name} onChange={handleChange} required className="form-input" placeholder="Nama barber" />
                </div>
                <div className="form-group">
                  <label className="form-label">Spesialisasi*</label>
                  <select name="specialty" value={form.specialty} onChange={handleChange} required className="form-select">
                    <option value="">Pilih spesialisasi</option>
                    {specialties.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Pengalaman</label>
                    <input name="experience" value={form.experience} onChange={handleChange} className="form-input" placeholder="Contoh: 3 tahun" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select name="status" value={form.status} onChange={handleChange} className="form-select">
                      <option value="active">Aktif</option>
                      <option value="inactive">Nonaktif</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Bio</label>
                  <textarea name="bio" value={form.bio} onChange={handleChange} className="form-input" rows={3} placeholder="Deskripsi singkat tentang barber..." />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={closeModal}>Batal</button>
                <button type="submit" className="btn btn-primary">
                  <Check size={15} />
                  {modal === 'add' ? 'Tambah' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete */}
      {modal === 'delete' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Hapus Barber</h2>
              <button className="btn btn-ghost btn-icon" onClick={closeModal}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <p>Apakah kamu yakin ingin menghapus barber ini? Data tidak dapat dikembalikan.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Batal</button>
              <button className="btn btn-danger" onClick={handleDelete}><Trash2 size={15} /> Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
