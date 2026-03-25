import { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Plus, Edit2, Trash2, X, Check, Scissors } from 'lucide-react';
import { formatCurrency } from '../../../data/mockData';
import { uploadServicePhoto } from '../../../lib/firebase/storage';
import toast from 'react-hot-toast';
import '../Dashboard/AdminDashboard.css';
import './Services.css';

const CATEGORIES = ['Haircut', 'Beard', 'Color', 'Treatment', 'Package'];
const EMPTY_FORM = { name: '', description: '', price: '', duration: '', category: 'Haircut', popular: false, imageUrl: '' };

export default function ServicesPage() {
  const { services, addService, updateService, deleteService } = useApp();
  const [modal, setModal] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [filterCat, setFilterCat] = useState('Semua');
  const [uploading, setUploading] = useState(false);

  const openAdd = () => { setForm(EMPTY_FORM); setModal('add'); };
  const openEdit = (s) => { setForm({ ...s }); setSelectedId(s.id); setModal('edit'); };
  const openDelete = (id) => { setSelectedId(id); setModal('delete'); };
  const closeModal = () => { setModal(null); setSelectedId(null); setUploading(false); };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Use a temporary ID if adding, or the real ID if editing
    const tempId = selectedId || `temp_${Date.now()}`;
    
    setUploading(true);
    try {
      const url = await uploadServicePhoto(tempId, file);
      setForm(prev => ({ ...prev, imageUrl: url }));
      toast.success('Gambar berhasil diunggah!');
    } catch (error) {
      toast.error('Gagal mengunggah gambar.');
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { ...form, price: Number(form.price), duration: Number(form.duration) };
    if (modal === 'add') addService(data);
    else updateService(selectedId, data);
    closeModal();
  };

  const filtered = filterCat === 'Semua' ? services : services.filter((s) => s.category === filterCat);

  return (
    <div className="admin-page animate-fade-in">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Layanan & Katalog</h1>
          <p className="page-subtitle">{services.length} layanan tersedia</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Tambah Layanan
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="cat-filter-row">
        {['Semua', ...CATEGORIES].map((c) => (
          <button
            key={c}
            className={`cat-tab ${filterCat === c ? 'active' : ''}`}
            onClick={() => setFilterCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Service Cards */}
      <div className="services-manage-grid">
        {filtered.map((s) => (
          <div key={s.id} className="svc-manage-card card">
            <div className="svc-img-placeholder" style={s.imageUrl ? { backgroundImage: `url(${s.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}>
              {!s.imageUrl && <Scissors size={28} />}
              {s.popular && <span className="badge badge-gold popular-badge">Popular</span>}
            </div>
            <div className="svc-card-body">
              <div className="svc-card-top">
                <span className="badge badge-gray">{s.category}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(s)}><Edit2 size={14} /></button>
                  <button className="btn btn-danger btn-icon btn-sm" onClick={() => openDelete(s.id)}><Trash2 size={14} /></button>
                </div>
              </div>
              <h3 className="svc-card-name">{s.name}</h3>
              <p className="svc-card-desc">{s.description}</p>
              <div className="svc-card-footer">
                <span className="svc-card-price gradient-text">{formatCurrency(s.price)}</span>
                <span className="svc-card-dur">{s.duration} mnt</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal === 'add' ? 'Tambah Layanan' : 'Edit Layanan'}</h2>
              <button className="btn btn-ghost btn-icon" onClick={closeModal}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="modal-form-content">
                <div className="form-group">
                  <label className="form-label">Nama Layanan*</label>
                  <input name="name" value={form.name} onChange={handleChange} required className="form-input" placeholder="Nama layanan" />
                </div>
                <div className="form-group">
                  <label className="form-label">Deskripsi</label>
                  <textarea name="description" value={form.description} onChange={handleChange} className="form-input" rows={2} placeholder="Deskripsi layanan..." />
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Harga (Rp)*</label>
                    <input name="price" type="number" value={form.price} onChange={handleChange} required className="form-input" placeholder="45000" min={0} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Durasi (menit)*</label>
                    <input name="duration" type="number" value={form.duration} onChange={handleChange} required className="form-input" placeholder="30" min={5} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Foto / Gambar Layanan</label>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="form-input" style={{ padding: '8px' }} />
                  {uploading && <span style={{ fontSize: '12px', color: '#c9a84c' }}>Sedang mengunggah gambar...</span>}
                  {form.imageUrl && !uploading && (
                    <div style={{ marginTop: '8px', position: 'relative', width: 'fit-content' }}>
                      <img src={form.imageUrl} alt="Preview" style={{ height: '80px', borderRadius: '8px', border: '1px solid #333' }} />
                      <button type="button" onClick={() => setForm({ ...form, imageUrl: '' })} style={{ position: 'absolute', top: -8, right: -8, background: '#e74c3c', color: '#fff', borderRadius: '50%', padding: '4px' }}>
                        <X size={12} />
                      </button>
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Kategori</label>
                  <select name="category" value={form.category} onChange={handleChange} className="form-select">
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <label className="popular-check">
                  <input type="checkbox" name="popular" checked={form.popular} onChange={handleChange} />
                  <span>Tandai sebagai layanan populer</span>
                </label>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={closeModal}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  <Check size={15} /> {modal === 'add' ? 'Tambah' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {modal === 'delete' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Hapus Layanan</h2>
              <button className="btn btn-ghost btn-icon" onClick={closeModal}><X size={18} /></button>
            </div>
            <div className="modal-body"><p>Apakah kamu yakin ingin menghapus layanan ini?</p></div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={closeModal}>Batal</button>
              <button className="btn btn-danger" onClick={() => { deleteService(selectedId); closeModal(); }}><Trash2 size={15} /> Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
