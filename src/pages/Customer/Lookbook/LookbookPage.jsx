import { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Heart, Search, SlidersHorizontal } from 'lucide-react';
import './Lookbook.css';

const CATEGORIES = ['Semua', 'Classic', 'Modern', 'Fade', 'Trendy', 'Minimalist'];

const HAIR_COLORS_BG = [
  ['#1a1408', '#2d2110'],
  ['#0a1020', '#121830'],
  ['#0d1a0d', '#162016'],
  ['#1a0d0d', '#2d1010'],
  ['#1a1a0a', '#2d2d10'],
  ['#0d0d1a', '#10102d'],
  ['#1a0d1a', '#2a102a'],
  ['#1a1008', '#2d2010'],
];

const HAIR_ICONS = ['💈', '✂️', '🪒', '🎨', '💇', '👤', '⚡', '🌟'];

export default function LookbookPage() {
  const { hairstyles, toggleLike } = useApp();
  const [category, setCategory] = useState('Semua');
  const [search, setSearch] = useState('');
  const [liked, setLiked] = useState(new Set());

  const filtered = hairstyles.filter((h) => {
    const matchCat = category === 'Semua' || h.category === category;
    const matchSearch = h.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleLike = (id) => {
    if (!liked.has(id)) {
      toggleLike(id);
      setLiked((prev) => new Set([...prev, id]));
    }
  };

  return (
    <div className="lookbook-page animate-fade-in">
      <div className="container">
        {/* Header */}
        <div className="lookbook-header">
          <h1 className="lookbook-title">Visual <span className="gradient-text">Lookbook</span></h1>
          <p className="lookbook-subtitle">
            Temukan inspirasi gaya rambut terbaik. Pilih style favoritmu sebelum booking.
          </p>
        </div>

        {/* Controls */}
        <div className="lookbook-controls">
          <div className="search-wrapper">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Cari nama gaya rambut..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input search-input"
            />
          </div>
          <div className="cat-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`cat-tab ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Count */}
        <p className="lookbook-count">
          <SlidersHorizontal size={14} />
          {filtered.length} gaya ditemukan
        </p>

        {/* Grid */}
        <div className="lookbook-grid">
          {filtered.map((style, idx) => {
            const [bg1, bg2] = HAIR_COLORS_BG[idx % HAIR_COLORS_BG.length];
            const icon = HAIR_ICONS[idx % HAIR_ICONS.length];
            const isLiked = liked.has(style.id);
            return (
              <div key={style.id} className="hair-card card">
                {/* Image placeholder */}
                <div
                  className="hair-card-img"
                  style={{ background: `linear-gradient(135deg, ${bg1}, ${bg2})` }}
                >
                  <span className="hair-icon">{icon}</span>
                  <span className="hair-card-cat badge badge-gold">{style.category}</span>
                  <button
                    className={`hair-like-btn ${isLiked ? 'liked' : ''}`}
                    onClick={() => handleLike(style.id)}
                    title="Suka"
                  >
                    <Heart size={16} fill={isLiked ? '#e74c3c' : 'none'} />
                  </button>
                </div>
                <div className="hair-card-body">
                  <h3 className="hair-card-name">{style.name}</h3>
                  <div className="hair-card-meta">
                    <span className="heart-count">
                      <Heart size={11} fill="#e74c3c" color="#e74c3c" />
                      {style.likes + (isLiked ? 1 : 0)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="lookbook-empty">
            <p>Tidak ada gaya rambut yang ditemukan.</p>
          </div>
        )}
      </div>
    </div>
  );
}
