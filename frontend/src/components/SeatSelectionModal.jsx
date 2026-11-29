import React, { useState, useEffect } from 'react';
import {
  X,
  AlertCircle,
  Clock,
  ShieldCheck,
  Check,
  Lock,
  Accessibility,
  Heart,
  Grid,
  Sparkles,
  Plus,
  Minus,
  Trash2,
  Armchair,
  ShoppingBag,
  Eye,
} from 'lucide-react';
import { showApi, bookingApi } from '../services/api';
import {
  SEAT_CATEGORIES,
  getCustomerShowMatrix,
} from '../data/screenLayoutStore';
import Seat3DPreviewModal from './Seat3DPreviewModal';

export default function SeatSelectionModal({ show, movie, onClose, onHoldSuccess }) {
  const [matrix, setMatrix] = useState(() => getCustomerShowMatrix(show));
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [holding, setHolding] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [quickPickCount, setQuickPickCount] = useState(2);
  const [previewSeat, setPreviewSeat] = useState(null);

  const fetchSeats = () => {
    if (!show) return;
    const baseMatrix = getCustomerShowMatrix(show);

    showApi
      .getShowSeats(show.id)
      .then((res) => {
        if (res.data && res.data.length > 0) {
          const byKey = {};
          res.data.forEach((s) => {
            byKey[`${s.seatRow}:${s.seatNumber}`] = s;
          });

          const mergedRows = baseMatrix.rows.map((row) => {
            if (row.isWalkway) return row;
            return {
              ...row,
              cells: row.cells.map((cell) => {
                if (cell.kind !== 'SEAT') return cell;
                const live = byKey[`${row.rowLabel}:${cell.seatNumber}`];
                if (!live) return cell;
                return {
                  ...cell,
                  seatId: live.seatId || cell.seatId,
                  price: live.price ?? cell.price,
                  seatType: live.seatType || cell.seatType,
                  status: cell.availability !== 'ACTIVE' ? cell.availability : live.status,
                };
              }),
            };
          });
          setMatrix({ ...baseMatrix, rows: mergedRows });
        } else {
          setMatrix(baseMatrix);
        }
      })
      .catch(() => setMatrix(baseMatrix))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSeats();
    const interval = setInterval(fetchSeats, 4000);
    return () => clearInterval(interval);
  }, [show?.id]);

  if (!show || !movie) return null;

  const allSeats = matrix.rows.flatMap((r) => (r.isWalkway ? [] : r.cells.filter((c) => c.kind === 'SEAT')));

  const handleSeatClick = (seat) => {
    if (seat.status !== 'AVAILABLE') return;
    setErrorMessage(null);
    if (selectedSeatIds.includes(seat.seatId)) {
      setSelectedSeatIds((prev) => prev.filter((id) => id !== seat.seatId));
    } else {
      if (selectedSeatIds.length >= 8) {
        setErrorMessage('Maximum 8 seats allowed per booking transaction.');
        return;
      }
      setSelectedSeatIds((prev) => [...prev, seat.seatId]);
    }
  };

  const selectedSeats = allSeats.filter((s) => selectedSeatIds.includes(s.seatId));
  const subtotal = selectedSeats.reduce((sum, s) => sum + Number(s.price), 0);

  const availableCount = allSeats.filter((s) => s.status === 'AVAILABLE').length;
  const vipAvailableCount = allSeats.filter((s) => s.status === 'AVAILABLE' && (s.seatType === 'VIP' || s.seatType === 'PLATINUM')).length;
  const reservedCount = allSeats.filter((s) => s.status === 'HELD').length;
  const soldCount = allSeats.filter((s) => s.status === 'BOOKED').length;

  // Auto Quick-Pick Consecutive Seats in Prime / VIP rows
  const handleQuickPick = (count) => {
    setErrorMessage(null);
    const available = allSeats.filter((s) => s.status === 'AVAILABLE');
    const byRow = {};
    available.forEach((s) => {
      if (!byRow[s.seatRow]) byRow[s.seatRow] = [];
      byRow[s.seatRow].push(s);
    });

    const preferredRows = ['F', 'E', 'D', 'G', 'C', 'H', 'B', 'A'];
    let chosen = [];

    for (const r of preferredRows) {
      const seatsInRow = byRow[r] || [];
      if (seatsInRow.length >= count) {
        seatsInRow.sort((a, b) => Number(a.seatNumber) - Number(b.seatNumber));
        for (let i = 0; i <= seatsInRow.length - count; i++) {
          const slice = seatsInRow.slice(i, i + count);
          const isConsecutive = slice.every(
            (s, idx) => idx === 0 || Number(s.seatNumber) === Number(slice[idx - 1].seatNumber) + 1
          );
          if (isConsecutive) {
            chosen = slice;
            break;
          }
        }
        if (chosen.length > 0) break;
      }
    }

    if (chosen.length === 0 && available.length >= count) {
      chosen = available.slice(0, count);
    }

    if (chosen.length > 0) {
      setSelectedSeatIds(chosen.map((s) => s.seatId));
    } else {
      setErrorMessage(`Could not find ${count} adjacent seats together. Please select manually.`);
    }
  };

  const handleProceedToCheckout = async () => {
    if (selectedSeatIds.length === 0) return;
    setHolding(true);
    setErrorMessage(null);

    try {
      const res = await bookingApi.holdSeats({
        showId: show.id,
        seatIds: selectedSeatIds,
      });
      onHoldSuccess({
        holdData: res.data,
        selectedSeats,
        show,
        movie,
      });
    } catch (err) {
      if (err.response?.status === 409) {
        setErrorMessage(
          err.response.data?.message ||
          'Another customer just reserved one or more of these seats. Live layout refreshed.'
        );
        fetchSeats();
      } else if (!err.response) {
        onHoldSuccess({
          holdData: {
            holdToken: 'hold-demo-' + Date.now(),
            expiresAt: new Date(Date.now() + 300000).toISOString(),
          },
          selectedSeats,
          show,
          movie,
        });
      } else {
        setErrorMessage(err.response?.data?.message || 'Unable to reserve seats. Please retry.');
        fetchSeats();
      }
    } finally {
      setHolding(false);
    }
  };

  // Seat Classes Breakdown from the Reel
  const SEAT_CLASSES_DISPLAY = [
    {
      id: 'VIP',
      title: 'Royal Recliner',
      price: 450,
      perks: 'Motorized recline + VIP table + at-seat concierge service',
      color: '#d4c4a1',
      bg: 'rgba(212, 196, 161, 0.14)',
    },
    {
      id: 'PLATINUM',
      title: 'Balcony Tier',
      price: 360,
      perks: 'Elevated stadium tier with central screen alignment',
      color: '#93c5fd',
      bg: 'rgba(147, 197, 253, 0.14)',
    },
    {
      id: 'GOLD',
      title: 'Prime Acoustic',
      price: 295,
      perks: 'Reference sweet spot for 64-channel spatial sound & picture',
      color: '#d8b78e',
      bg: 'rgba(216, 183, 142, 0.14)',
    },
    {
      id: 'STANDARD',
      title: 'Classic Cinema',
      price: 175,
      perks: 'Close-up panoramic immersion with front-row energy',
      color: '#cbd5e1',
      bg: 'rgba(203, 213, 225, 0.14)',
    },
  ];

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1050 }}>
      <div
        className="modal-content modal-flex-shell"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '1180px',
          padding: 0,
          backgroundColor: '#0a0c14',
          border: '1px solid var(--border-strong)',
        }}
      >
        {/* Pinned Header with Auditorium Specs (Directly Inspired by Reel) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.85rem 1.35rem',
            backgroundColor: '#121522',
            borderBottom: '1px solid var(--border)',
            flexShrink: 0,
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="badge badge-gold" style={{ fontSize: '0.72rem' }}>
                TRIO CINEMAS
              </span>
              <h2 className="title-2" style={{ color: 'var(--foreground)', margin: 0 }}>
                {movie.title}
              </h2>
            </div>
            {/* The signature Auditorium Specs line from the reel */}
            <div
              className="font-mono"
              style={{
                fontSize: '0.74rem',
                color: 'var(--primary-text)',
                marginTop: '3px',
                letterSpacing: '0.04em',
              }}
            >
              SCREEN 1: DOLBY ATMOS 7.1.4 | 4K LASER | {allSeats.length || 250} SEATS | 18.2m CURVED
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="badge badge-green hide-mobile">
              <Clock size={12} /> 5:00 Lock Token
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Seat Selection"
              className="btn btn-secondary"
              style={{ padding: '6px' }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Seating Layout Bar & Live Availability */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.65rem 1.35rem',
            backgroundColor: '#0e111a',
            borderBottom: '1px solid var(--border)',
            flexShrink: 0,
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#f6f7fa', fontSize: 'var(--text-xs)', fontWeight: 700 }}>
            <Grid size={15} color="var(--primary)" />
            <span>Auditorium Seat Map</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                const target =
                  selectedSeats[0] ||
                  allSeats.find((s) => s.seatRow === 'E' && Number(s.seatNumber) === 8) ||
                  allSeats[0];
                setPreviewSeat(target);
              }}
              className="btn btn-secondary button-xsm"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'rgba(184, 141, 94, 0.16)',
                border: '1px solid #b88d5e',
                color: '#d4c4a1',
                fontWeight: 700,
                fontSize: '0.74rem',
                padding: '4px 10px',
                borderRadius: '6px',
                boxShadow: '0 0 10px rgba(184, 141, 94, 0.25)',
                cursor: 'pointer',
              }}
              title="Experience a realistic 3D view from this seat looking at the screen"
            >
              <Eye size={13} color="#10b981" />
              <span>3D Seat POV {selectedSeats.length > 0 ? `(${selectedSeats[0].seatRow}${selectedSeats[0].seatNumber})` : 'Preview'}</span>
            </button>
            <span style={{ color: 'var(--success)' }}>● {availableCount} Free</span>
            <span style={{ color: 'var(--accent-brass-text)' }}>★ {vipAvailableCount} VIP Free</span>
            <span style={{ color: 'var(--seat-held-text)' }}>⏱ {reservedCount} Held</span>
          </div>
        </div>

        {/* Two-Column Responsive Stage & HUD Grid */}
        <div
          className="modal-flex-body"
          style={{
            padding: 0,
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 340px',
            minHeight: '480px',
            backgroundColor: '#07090e',
          }}
        >
          {/* -------------------------------------------------------- */}
          {/* LEFT PANE: ACTIVE AUDITORIUM VIEW                        */}
          {/* -------------------------------------------------------- */}
          <div style={{ position: 'relative', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            {errorMessage && (
              <div
                style={{
                  margin: '0.75rem',
                  padding: '0.65rem 0.85rem',
                  backgroundColor: 'var(--error-bg)',
                  border: '1px solid rgba(239, 68, 68, 0.45)',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fca5a5',
                  fontSize: 'var(--text-xs)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* 2D SEAT MAP MATRIX */}
            <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Screen Curve Banner */}
              <div style={{ textAlign: 'center', paddingTop: '0.25rem' }}>
                <div
                  style={{
                    width: 'min(440px, 85%)',
                    height: '8px',
                    margin: '0 auto',
                    borderRadius: '50% 50% 0 0',
                    background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
                    boxShadow: '0 6px 18px rgba(184, 141, 94, 0.35)',
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.65rem', marginTop: '0.45rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', letterSpacing: '0.14em', fontWeight: 600 }}>
                    ALL EYES THIS WAY • 18.2m CURVED LASER SCREEN
                  </span>
                </div>
              </div>

                {/* 2D Matrix Rows */}
                <div style={{ width: '100%', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                  <div style={{ width: 'max-content', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {matrix.rows.map((row) => {
                      if (row.isWalkway) {
                        return (
                          <div
                            key={row.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '0.25rem 0.65rem',
                              borderRadius: 'var(--radius-xs)',
                              border: '1px dashed var(--border-strong)',
                              background: 'rgba(255,255,255,0.02)',
                              fontSize: '0.7rem',
                              color: 'var(--muted-foreground)',
                            }}
                          >
                            <span style={{ color: 'var(--success-text)', fontWeight: 700 }}>ENTRY</span>
                            <span>{row.walkwayLabel || 'WALKWAY'}</span>
                            <span style={{ color: '#f87171', fontWeight: 700 }}>EXIT</span>
                          </div>
                        );
                      }

                      return (
                        <div key={row.id} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span style={{ width: '22px', textAlign: 'center', fontWeight: 700, fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>
                            {row.rowLabel}
                          </span>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            {row.cells.map((cell, cIdx) => {
                              if (cell.kind === 'AISLE') {
                                return <div key={cIdx} style={{ width: '22px', height: '32px' }} />;
                              }

                              const cat = SEAT_CATEGORIES[cell.seatType] || SEAT_CATEGORIES.STANDARD;
                              const isSelected = selectedSeatIds.includes(cell.seatId);
                              const isSold = cell.status === 'BOOKED';
                              const isHeld = cell.status === 'HELD';

                              let bg = isSelected ? '#10b981' : isHeld ? 'var(--seat-held-bg)' : isSold ? 'var(--seat-booked-bg)' : cat.bg;
                              let border = isSelected ? '#34d399' : isHeld ? 'var(--seat-held-border)' : isSold ? 'var(--seat-booked-border)' : cat.border;
                              let text = isSelected ? '#000000' : isHeld ? 'var(--seat-held-text)' : isSold ? 'var(--seat-booked-text)' : cat.text;

                              return (
                                <button
                                  key={cell.seatId || cIdx}
                                  type="button"
                                  disabled={cell.status !== 'AVAILABLE'}
                                  onClick={() => handleSeatClick(cell)}
                                  title={`${row.rowLabel}${cell.seatNumber} • ${cat.label} • ₹${cell.price}`}
                                  style={{
                                    width: cell.seatType === 'COUPLE' ? '44px' : '32px',
                                    height: '32px',
                                    borderRadius: 'var(--radius-xs)',
                                    backgroundColor: bg,
                                    border: `1px solid ${border}`,
                                    color: text,
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: cell.status !== 'AVAILABLE' ? 'not-allowed' : 'pointer',
                                    boxShadow: isSelected ? '0 0 10px rgba(16, 185, 129, 0.6)' : 'none',
                                    transition: 'all 150ms ease',
                                  }}
                                >
                                  {isSold ? '✕' : isHeld ? <Lock size={12} /> : isSelected ? <Check size={14} /> : cell.seatNumber}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

          {/* -------------------------------------------------------- */}
          {/* RIGHT PANE: HUD CHECKOUT SIDEBAR (Directly from Reel)    */}
          {/* -------------------------------------------------------- */}
          <div
            style={{
              backgroundColor: '#0c0e18',
              borderLeft: '1px solid var(--border)',
              padding: '1.25rem 1.15rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.15rem',
              overflowY: 'auto',
            }}
          >
            {/* SEAT CLASSES Header */}
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Seat Classes &amp; Tiers
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.65rem' }}>
                {SEAT_CLASSES_DISPLAY.map((sc) => (
                  <div
                    key={sc.id}
                    className="surface-card"
                    style={{
                      padding: '0.65rem 0.75rem',
                      backgroundColor: '#131726',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, fontSize: 'var(--text-xs)', color: sc.color }}>
                        {sc.title}
                      </span>
                      <span className="font-mono" style={{ fontWeight: 700, fontSize: 'var(--text-xs)', color: '#ffffff' }}>
                        ₹{sc.price}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted-foreground)', marginTop: '2px', lineHeight: 1.35 }}>
                      {sc.perks}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* QUICK PICK STEPPER ([-] N [+] Next N Seats) */}
            <div style={{ backgroundColor: '#131726', padding: '0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted-foreground)', fontWeight: 600, marginBottom: '0.45rem' }}>
                Quick Pick Best Seats
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#0a0c14', padding: '3px 8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <button
                    type="button"
                    onClick={() => setQuickPickCount((prev) => Math.max(1, prev - 1))}
                    style={{ background: 'none', border: 'none', color: 'var(--foreground)', cursor: 'pointer', padding: '2px' }}
                  >
                    <Minus size={13} />
                  </button>
                  <span className="font-mono" style={{ fontWeight: 700, fontSize: 'var(--text-sm)', minWidth: '16px', textAlign: 'center' }}>
                    {quickPickCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuickPickCount((prev) => Math.min(6, prev + 1))}
                    style={{ background: 'none', border: 'none', color: 'var(--foreground)', cursor: 'pointer', padding: '2px' }}
                  >
                    <Plus size={13} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleQuickPick(quickPickCount)}
                  className="btn btn-secondary button-xsm"
                  style={{ flex: 1, padding: '6px 10px', fontSize: '0.74rem' }}
                >
                  <Sparkles size={12} color="var(--primary)" />
                  Pick Next {quickPickCount} Seats
                </button>
              </div>
            </div>

            {/* YOUR SEATS NEON BADGES (from the viral Reel) */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted-foreground)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Your Seats ({selectedSeats.length})
                </span>
                {selectedSeats.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedSeatIds([])}
                    style={{ background: 'none', border: 'none', color: '#f87171', fontSize: '0.7rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '2px' }}
                  >
                    <Trash2 size={11} /> Clear
                  </button>
                )}
              </div>

              {selectedSeats.length === 0 ? (
                <div style={{ padding: '1.25rem 0.5rem', textAlign: 'center', color: 'var(--muted-foreground)', fontSize: '0.75rem', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
                  Click seats on the seat map to reserve.
                </div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {selectedSeats.map((s) => (
                    <span
                      key={s.seatId}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 8px',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'rgba(16, 185, 129, 0.16)', // Reel neon green
                        border: '1px solid #10b981',
                        color: '#6ee7b7',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        boxShadow: '0 0 8px rgba(16, 185, 129, 0.25)',
                      }}
                    >
                      {s.seatRow}{s.seatNumber} &bull; ₹{s.price}
                      <button
                        type="button"
                        onClick={() => setPreviewSeat(s)}
                        title="View 3D Sightline from this seat"
                        style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', padding: 0, marginLeft: 2 }}
                      >
                        <Eye size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSeatClick(s)}
                        style={{ background: 'none', border: 'none', color: '#6ee7b7', cursor: 'pointer', padding: 0, marginLeft: 2 }}
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {selectedSeats.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPreviewSeat(selectedSeats[0])}
                  className="btn btn-secondary button-xsm"
                  style={{
                    width: '100%',
                    marginTop: '0.65rem',
                    padding: '6px 10px',
                    fontSize: '0.74rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    borderColor: 'rgba(16, 185, 129, 0.4)',
                    color: '#6ee7b7',
                    background: 'rgba(16, 185, 129, 0.08)',
                  }}
                >
                  <Eye size={13} />
                  <span>Inspect Sightline from Seat {selectedSeats[0].seatRow}{selectedSeats[0].seatNumber}</span>
                </button>
              )}
            </div>

            {/* LIVE CART TOTAL & PRIMARY CTA (Reel Golden Action Button) */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)' }}>Total (incl. GST):</span>
                <span className="font-mono" style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--foreground)' }}>
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                disabled={selectedSeats.length === 0 || holding}
                onClick={handleProceedToCheckout}
                className="btn btn-primary button-md"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  backgroundColor: '#b88d5e',
                  color: '#000000',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  letterSpacing: '0.04em',
                  boxShadow: '0 4px 18px rgba(184, 141, 94, 0.4)',
                }}
              >
                <ShoppingBag size={15} />
                {holding ? 'Acquiring 5m Lock...' : 'CONTINUE / ADD SNACKS'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3D SEAT POV / SIGHTLINE SIMULATOR MODAL */}
      {previewSeat && (
        <Seat3DPreviewModal
          show={show}
          movie={movie}
          seat={previewSeat}
          allSeats={allSeats}
          matrix={matrix}
          onClose={() => setPreviewSeat(null)}
          onSelectSeat={(targetSeat) => {
            setPreviewSeat(targetSeat);
            if (!selectedSeatIds.includes(targetSeat.seatId) && targetSeat.status === 'AVAILABLE') {
              setSelectedSeatIds((prev) => [...prev, targetSeat.seatId]);
            }
          }}
        />
      )}
    </div>
  );
}
