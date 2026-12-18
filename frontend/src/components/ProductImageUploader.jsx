import React, { useRef, useState } from 'react';
import { Upload, X, Star, Plus } from 'lucide-react';
import * as api from '../services/api';
import { compressImageToWebP, FALLBACK_SHOE_IMAGE } from '../shared/utils/imageOptimizer';

export default function ProductImageUploader({ images = [], onChange, onNotify }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const safeImages = Array.isArray(images) ? images.filter(Boolean) : [];

  const processFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    setUploading(true);
    const addedUrls = [];
    try {
      for (const file of files) {
        const webpDataUrl = await compressImageToWebP(file, 1200, 0.84);
        const res = await api.uploadProductImage({
          dataUrl: webpDataUrl,
          fileName: file.name,
        });
        if (res?.success && res?.data?.url) {
          addedUrls.push(res.data.url);
        } else {
          // Graceful fallback when running static/offline mode on Vercel
          addedUrls.push(webpDataUrl);
        }
      }
      if (addedUrls.length > 0) {
        onChange([...safeImages, ...addedUrls]);
        onNotify?.(`បានបញ្ចូលរូបភាពពិត ${addedUrls.length} សន្លឹក (WebP)!`);
      }
    } catch (err) {
      console.error('Image upload error:', err);
      onNotify?.('មិនអាចបញ្ចូលរូបភាពបានទេ', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    onChange([...safeImages, trimmed]);
    setUrlInput('');
  };

  const handleSetCover = (idx) => {
    if (idx === 0) return;
    const next = [...safeImages];
    const [picked] = next.splice(idx, 1);
    onChange([picked, ...next]);
  };

  const handleRemove = (idx) => {
    onChange(safeImages.filter((_, i) => i !== idx));
  };

  return (
    <div className="form-group">
      <label className="form-label">
        រូបភាពស្បែកជើងពិត (Real Product Photos — WebP Auto-Optimize)
      </label>

      {/* Drag & Drop Zone */}
      <div
        onClick={() => !uploading && fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          processFiles(e.dataTransfer.files);
        }}
        style={{
          border: `1.5px dashed ${dragActive ? 'var(--accent-primary)' : 'var(--border-hover)'}`,
          borderRadius: '12px',
          padding: '18px',
          textAlign: 'center',
          cursor: uploading ? 'wait' : 'pointer',
          background: dragActive ? 'rgba(255, 87, 34, 0.08)' : 'rgba(255,255,255,0.02)',
          transition: 'all 0.2s',
          marginBottom: '12px',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          style={{ display: 'none' }}
          onChange={(e) => processFiles(e.target.files)}
        />
        <Upload size={22} color="var(--accent-primary)" style={{ marginBottom: '6px' }} />
        <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>
          {uploading
            ? 'កំពុងបង្រួមជា WebP និង Upload...'
            : 'ចុចជ្រើសរើស ឬអូសរូបភាពស្បែកជើងពិតមកដាក់ទីនេះ'}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          គាំទ្រ JPG, PNG, WebP (បង្រួមស្វ័យប្រវត្តិ 1200px WebP • អាចដាក់ច្រើនមុំ)
        </div>
      </div>

      {/* Preview Gallery */}
      {safeImages.length > 0 && (
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
          {safeImages.map((src, idx) => (
            <div
              key={`${idx}-${src.slice(0, 32)}`}
              style={{
                position: 'relative',
                width: '78px',
                height: '78px',
                borderRadius: '10px',
                overflow: 'hidden',
                border: idx === 0 ? '2px solid var(--accent-primary)' : '1px solid var(--border-light)',
                background: 'rgba(0,0,0,0.2)',
              }}
            >
              <img
                src={src}
                alt={`Product ${idx + 1}`}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_SHOE_IMAGE;
                }}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {idx === 0 ? (
                <span
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: 'rgba(255, 87, 34, 0.9)',
                    color: '#fff',
                    fontSize: '0.62rem',
                    fontWeight: 800,
                    textAlign: 'center',
                    padding: '2px 0',
                  }}
                >
                  COVER
                </span>
              ) : (
                <button
                  type="button"
                  title="កំណត់ជារូបមុខ (Set as Cover)"
                  onClick={() => handleSetCover(idx)}
                  style={{
                    position: 'absolute',
                    bottom: '4px',
                    left: '4px',
                    background: 'rgba(0,0,0,0.7)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '22px',
                    height: '22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#f59e0b',
                    cursor: 'pointer',
                  }}
                >
                  <Star size={12} />
                </button>
              )}
              <button
                type="button"
                title="លុបរូបនេះ"
                onClick={() => handleRemove(idx)}
                style={{
                  position: 'absolute',
                  top: '4px',
                  right: '4px',
                  background: 'rgba(239, 68, 68, 0.9)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Optional URL Input */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="url"
          placeholder="ឬបញ្ចូល Image URL ដោយផ្ទាល់ (https://...)"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          className="form-input"
          style={{ flex: 1 }}
        />
        <button
          type="button"
          onClick={handleAddUrl}
          className="btn btn-secondary btn-sm"
          style={{ whiteSpace: 'nowrap' }}
        >
          <Plus size={14} /> បន្ថែម URL
        </button>
      </div>
    </div>
  );
}
