import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import * as api from '../services/api';
import { API_BASE_URL } from '../shared/api/httpClient';
import { ENDPOINTS } from '../shared/api/endpoints';
import { 
  Search, 
  Truck, 
  CheckCircle, 
  Package, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  AlertCircle,
  Phone
} from 'lucide-react';

export default function OrderTrackingView() {
  const { lastPlacedOrder, lang, t } = useStore();
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [liveConnected, setLiveConnected] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const eventSourceRef = useRef(null);

  const closeStream = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    setLiveConnected(false);
  };

  useEffect(() => {
    return () => closeStream();
  }, []);

  const openLiveStream = (rawQuery) => {
    closeStream();
    const cleaned = String(rawQuery || '').trim().replace(/#/g, '');
    if (!cleaned || typeof EventSource === 'undefined') return;

    const streamUrl = `${API_BASE_URL}${ENDPOINTS.ORDER_TRACK_STREAM(cleaned)}`;
    const es = new EventSource(streamUrl);
    eventSourceRef.current = es;

    const handlePayload = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        const list = Array.isArray(parsed?.orders) ? parsed.orders : [];
        if (list.length > 0) {
          setOrder(list[0]);
          setError('');
        }
        setLastSyncedAt(new Date());
        setLiveConnected(true);
      } catch {
        // ignore parse error
      }
    };

    es.onopen = () => setLiveConnected(true);
    es.addEventListener('snapshot', handlePayload);
    es.addEventListener('update', handlePayload);
    es.onerror = () => {
      setLiveConnected(false);
    };
  };

  const runTrack = async (rawQuery) => {
    const cleaned = String(rawQuery || '').trim().replace(/#/g, '');
    if (!cleaned) return;

    try {
      setLoading(true);
      setError('');
      const res = await api.trackOrder(cleaned);
      if (res.success) {
        setOrder(res.data);
        setLastSyncedAt(new Date());
        openLiveStream(cleaned);
      } else {
        closeStream();
        setError(res.message || 'រកមិនឃើញការបញ្ជាទិញនេះទេ');
        setOrder(null);
      }
    } catch (err) {
      closeStream();
      setError('មិនមានទិន្នន័យការបញ្ជាទិញនេះទេ។ សូមពិនិត្យលេខកូដឡើងវិញ។');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const handleTrack = async (e) => {
    if (e) e.preventDefault();
    await runTrack(query);
  };

  const handleQuickTrack = async (code) => {
    setQuery(code);
    await runTrack(code);
  };

  const statusSteps = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];

  const getStepIndex = (status) => {
    if (!status) return 0;
    const lower = status.toLowerCase();
    if (lower === 'confirmed' || lower === 'pending') return 0;
    if (lower === 'processing') return 1;
    if (lower === 'shipped') return 2;
    if (lower === 'delivered') return 3;
    return 0;
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div className="badge badge-hot" style={{ marginBottom: '8px' }}>
            <Truck size={14} /> {t('តាមដានផ្ទាល់', 'Live Tracking')}
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '8px' }}>
            {t('តាមដានការដឹកជញ្ជូនស្បែកជើង', 'Order Tracking')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            {t('បញ្ចូលលេខកូដបញ្ជាទិញ ឬលេខទូរស័ព្ទរបស់អ្នកដើម្បីពិនិត្យស្ថានភាព', 'Enter your Order ID or phone number to check status')}
          </p>
        </div>

        {/* Tracking Search Input */}
        <form onSubmit={handleTrack} className="glass-panel" style={{
          padding: '24px',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '32px'
        }}>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
              <input
                type="text"
                placeholder={t('ឧ. STEP-2026-9434 ឬ លេខទូរស័ព្ទ 09876543', 'e.g. STEP-2026-9434 or phone number...')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '38px' }}
              />
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary btn-lg">
              <span>{loading ? t('កំពុងស្វែងរក...', 'Searching...') : t('តាមដានឥឡូវនេះ', 'Track Now')}</span>
              <Truck size={18} />
            </button>
          </div>

          {/* Quick Sample / Recent Order Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '16px', fontSize: '0.82rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
            <span>{t('សាកល្បងលេខកូដគំរូ:', 'Sample Tracking ID:')}</span>
            {lastPlacedOrder?.id && (
              <button
                type="button"
                onClick={() => handleQuickTrack(lastPlacedOrder.orderNumber || lastPlacedOrder.id)}
                style={{ background: 'rgba(255,94,54,0.14)', border: '1px solid rgba(255,94,54,0.4)', color: 'var(--accent-primary)', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 700 }}
              >
                #{lastPlacedOrder.orderNumber || lastPlacedOrder.id} ({t('ការកុម្ម៉ង់ថ្មីរបស់អ្នក', 'Your Latest Order')})
              </button>
            )}
            <button
              type="button"
              onClick={() => handleQuickTrack('STEP-2026-8901')}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-light)', color: '#00d2ff', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
            >
              #STEP-2026-8901 (Processing)
            </button>
            <button
              type="button"
              onClick={() => handleQuickTrack('STEP-2026-8902')}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-light)', color: '#10b981', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
            >
              #STEP-2026-8902 (Confirmed)
            </button>
          </div>
        </form>

        {error && (
          <div style={{
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#f87171',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '28px'
          }}>
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {/* Tracking Result View */}
        {order && (
          <div className="glass-panel" style={{ padding: '32px', borderRadius: 'var(--radius-lg)' }}>
            {/* Header info */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
              borderBottom: '1px solid var(--border-light)',
              paddingBottom: '20px',
              marginBottom: '28px'
            }}>
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t('កូដការបញ្ជាទិញ', 'Order ID')}</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                  #{order.orderNumber || order.id}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t('កូដដឹកជញ្ជូន', 'Tracking Number')}</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                  {order.trackingNumber || order.orderNumber || 'DELIV-PP-8821'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t('ស្ថានភាពបច្ចុប្បន្ន', 'Current Status')}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="badge badge-success" style={{ fontSize: '0.85rem' }}>
                    {order.orderStatus || order.status || 'PENDING'}
                  </span>
                  {liveConnected && (
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: '#10b981',
                        background: 'rgba(16, 185, 129, 0.14)',
                        border: '1px solid rgba(16, 185, 129, 0.35)',
                        padding: '2px 8px',
                        borderRadius: '999px',
                      }}
                    >
                      ● {t('ផ្ទាល់ LIVE', 'LIVE')}{lastSyncedAt ? ` • ${lastSyncedAt.toLocaleTimeString()}` : ''}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Visual Step Timeline */}
            <div style={{ marginBottom: '36px' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '8px',
                position: 'relative',
                textAlign: 'center'
              }}>
                {statusSteps.map((step, idx) => {
                  const currentIdx = getStepIndex(order.orderStatus || order.status);
                  const isDone = idx <= currentIdx;
                  return (
                    <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        background: isDone ? 'linear-gradient(135deg, #ff5e36, #ff9900)' : 'rgba(255,255,255,0.06)',
                        color: isDone ? '#fff' : 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        marginBottom: '10px',
                        boxShadow: isDone ? '0 4px 14px rgba(255, 94, 54, 0.4)' : 'none'
                      }}>
                        {idx === 0 && <CheckCircle size={20} />}
                        {idx === 1 && <Package size={20} />}
                        {idx === 2 && <Truck size={20} />}
                        {idx === 3 && <ShieldCheck size={20} />}
                      </div>
                      <div style={{ fontSize: '0.82rem', fontWeight: isDone ? 700 : 500, color: isDone ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                        {step === 'Confirmed' && t('បញ្ជាក់ការកុម្ម៉ង់', 'Confirmed')}
                        {step === 'Processing' && t('រៀបចំទំនិញ', 'Processing')}
                        {step === 'Shipped' && t('កំពុងដឹកជញ្ជូន', 'Shipped')}
                        {step === 'Delivered' && t('បានប្រគល់ជូន', 'Delivered')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Timeline Notes */}
            {(order.timeline || order.statusTimeline) && (order.timeline || order.statusTimeline).length > 0 && (
              <div style={{
                background: 'rgba(255,255,255,0.02)',
                borderRadius: 'var(--radius-md)',
                padding: '20px',
                marginBottom: '28px',
                border: '1px solid var(--border-light)'
              }}>
                <h4 style={{ fontSize: '0.98rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={16} color="var(--accent-primary)" />
                  <span>{t('កំណត់ត្រាលំហូរដឹកជញ្ជូន', 'Activity Timeline')}</span>
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(order.timeline || order.statusTimeline || []).map((event, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '14px', fontSize: '0.85rem' }}>
                      <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>•</span>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{event.status || event.label}:</span>{' '}
                        <span style={{ color: 'var(--text-secondary)' }}>{event.note || event.label || ''}</span>
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        {event.time || (event.date ? `${event.date}` : '')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Items in Order */}
            <h4 style={{ fontSize: '1rem', marginBottom: '14px' }}>{t('ទំនិញក្នុងកញ្ចប់ដឹកជញ្ជូន', 'Items in Package')} ({order.items?.length || 0})</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(order.items || []).map((item, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-light)'
                }}>
                  <img src={item.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100'} alt={item.name} style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{lang === 'km' && item.khmerName ? item.khmerName : item.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {t(`ទំហំ៖ ${item.size || 'Free'}`, `Size: ${item.size || 'Free'}`)} • {t('ពណ៌', 'Color')}: {item.color || 'Standard'} • {t('ចំនួន', 'Qty')}: x{item.quantity || 1}
                    </div>
                  </div>
                  <div style={{ fontWeight: 700 }}>
                    ${((parseFloat(item.price) || 0) * (parseInt(item.quantity) || 1)).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
