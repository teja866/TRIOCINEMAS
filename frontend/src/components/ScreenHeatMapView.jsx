import React, { useState } from 'react';
import { Flame, TrendingUp, IndianRupee, Layers } from 'lucide-react';
import { computeScreenHeatMap } from '../data/screenLayoutStore';

export default function ScreenHeatMapView({ theaterId = 1, screens = [] }) {
  if (!screens || screens.length === 0) {
    return (
      <div className="surface-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted-foreground)' }}>
        <Flame size={32} color="var(--primary)" style={{ marginBottom: '0.5rem', opacity: 0.7 }} />
        <h4 style={{ color: 'var(--foreground)', marginBottom: '0.25rem' }}>No Auditoriums Configured</h4>
        <p style={{ fontSize: '0.82rem' }}>
          Add screens and design seat layouts in Screen Management to activate the live seat thermal demand grid and section revenue metrics.
        </p>
      </div>
    );
  }

  const availableScreens = screens;
  const [selectedScreenId, setSelectedScreenId] = useState(availableScreens[0].id);
  const currentScreen =
    availableScreens.find((s) => Number(s.id) === Number(selectedScreenId)) || availableScreens[0];

  const heatData = computeScreenHeatMap(theaterId, selectedScreenId, currentScreen?.name);
  const topRow = heatData.rowMetrics[0];
  const topSection = heatData.sections[0];

  const getHeatColor = (score) => {
    if (score >= 82) return { bg: 'rgba(239, 68, 68, 0.34)', border: '#ef4444', text: '#fecaca' };
    if (score >= 65) return { bg: 'rgba(184, 141, 94, 0.28)', border: '#b88d5e', text: '#e8dec8' };
    if (score >= 45) return { bg: 'rgba(201, 164, 92, 0.22)', border: 'var(--accent-brass)', text: '#fde68a' };
    return { bg: 'rgba(56, 189, 248, 0.14)', border: 'rgba(56, 189, 248, 0.45)', text: '#bae6fd' };
  };

  return (
    <div className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Flame size={14} /> Auditorium Occupancy Heat Map
          </div>
          <h3 style={{ fontSize: '1.15rem', marginTop: '0.15rem' }}>
            Seat Demand, Most Booked Rows &amp; Section Revenue
          </h3>
        </div>

        <select
          aria-label="Select screen for heat map"
          value={selectedScreenId}
          onChange={(e) => setSelectedScreenId(Number(e.target.value))}
          className="select-field"
          style={{ width: 'auto', minWidth: '210px', padding: '0.45rem 0.7rem', fontSize: '0.82rem' }}
        >
          {availableScreens.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Top Heat Map KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem' }}>
        <div style={{ padding: '0.9rem', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Most Booked Row</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary-text)', marginTop: '0.2rem' }}>
            Row {topRow?.rowLabel || 'E'} ({topRow?.occupancyPercent || 0}%)
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
            {topRow?.bookedSeats || 0}/{topRow?.totalSeats || 0} peak seats sold
          </div>
        </div>

        <div style={{ padding: '0.9rem', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Top Revenue Section</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--accent-brass-text)', marginTop: '0.2rem' }}>
            {topSection?.label || 'VIP'}
          </div>
          <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--success)' }}>
            ₹{(topSection?.revenue || 0).toLocaleString('en-IN')}
          </div>
        </div>

        <div style={{ padding: '0.9rem', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Screen Occupancy %</div>
          <div className="font-mono" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--foreground)', marginTop: '0.2rem' }}>
            {heatData.overallOccupancy}%
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
            {heatData.totalBooked} / {heatData.totalSeats} active seats
          </div>
        </div>

        <div style={{ padding: '0.9rem', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Cumulative Section Revenue</div>
          <div className="font-mono" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--success)', marginTop: '0.2rem' }}>
            ₹{heatData.totalRevenue.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>12-show rolling window</div>
        </div>
      </div>

      {/* Heat Map Matrix + Section Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
        {/* Matrix Heat Map */}
        <div style={{ padding: '1rem', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Seat Thermal Demand Grid</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>
              <span style={{ color: '#bae6fd' }}>■ Cool (&lt;45%)</span>
              <span style={{ color: '#fde68a' }}>■ Warm (45–64%)</span>
              <span style={{ color: '#fecaca' }}>■ Hot (82%+)</span>
            </div>
          </div>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <div style={{ width: 'max-content', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.38rem' }}>
              {heatData.layout.rows.map((row) => {
                if (row.isWalkway) {
                  return (
                    <div key={row.id} style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--muted-foreground)', borderTop: '1px dashed var(--border)', borderBottom: '1px dashed var(--border)', padding: '0.18rem 0' }}>
                      {row.walkwayLabel || 'WALKWAY'}
                    </div>
                  );
                }
                return (
                  <div key={row.id} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ width: '20px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)' }}>{row.rowLabel}</span>
                    <div style={{ display: 'flex', gap: '0.28rem' }}>
                      {row.cells.map((cell, cIdx) => {
                        if (cell.kind !== 'SEAT') {
                          return <div key={cIdx} style={{ width: '26px', height: '26px' }} />;
                        }
                        if (cell.availability !== 'ACTIVE') {
                          return (
                            <div
                              key={cIdx}
                              title={`${row.rowLabel}${cell.seatNumber} (${cell.availability})`}
                              style={{ width: '26px', height: '26px', borderRadius: '3px', background: 'var(--seat-booked-bg)', border: '1px solid var(--seat-booked-border)', fontSize: '0.72rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--seat-booked-text)' }}
                            >
                              —
                            </div>
                          );
                        }
                        const style = getHeatColor(cell.heatScore);
                        return (
                          <div
                            key={cIdx}
                            title={`${row.rowLabel}${cell.seatNumber} • ${cell.heatScore}% fill • ₹${cell.revenue.toLocaleString('en-IN')}`}
                            style={{
                              width: '26px',
                              height: '26px',
                              borderRadius: '3px',
                              background: style.bg,
                              border: `1px solid ${style.border}`,
                              color: style.text,
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {cell.heatScore}
                          </div>
                        );
                      })}
                    </div>
                    <span className="font-mono" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--foreground)', marginLeft: '0.35rem', width: '36px', textAlign: 'right' }}>
                      {row.rowOccupancy}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Revenue & Occupancy per Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ padding: '1rem', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Layers size={14} color="var(--primary)" /> Revenue &amp; Occupancy by Seat Section
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {heatData.sections.map((sec) => (
                <div key={sec.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 2, background: sec.color, display: 'inline-block' }} />
                      {sec.label} ({sec.totalSeats} seats)
                    </span>
                    <span className="font-mono" style={{ fontWeight: 700 }}>
                      ₹{sec.revenue.toLocaleString('en-IN')} &bull; {sec.occupancyPercent}%
                    </span>
                  </div>
                  <div style={{ height: '5px', background: 'var(--muted)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${sec.occupancyPercent}%`, height: '100%', background: sec.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: '1rem', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <TrendingUp size={14} color="var(--success)" /> Row Demand Leaderboard
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {heatData.rowMetrics.slice(0, 4).map((rm, idx) => (
                <div key={rm.rowLabel} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', padding: '0.35rem 0.5rem', background: 'var(--card)', borderRadius: 'var(--radius-xs)' }}>
                  <span style={{ fontWeight: 700 }}>
                    #{idx + 1} Row {rm.rowLabel}
                  </span>
                  <span className="font-mono" style={{ color: 'var(--muted-foreground)' }}>
                    {rm.occupancyPercent}% fill &bull; <strong style={{ color: 'var(--success)' }}>₹{rm.revenue.toLocaleString('en-IN')}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

