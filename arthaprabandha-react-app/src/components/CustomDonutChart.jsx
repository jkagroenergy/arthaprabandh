import React, { useState } from 'react';

export default function CustomDonutChart({ data }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <div className="empty-state" style={{ padding: '20px' }}>
        <div className="empty-icon">📊</div>
        <div className="empty-title">No assets found</div>
        <div className="empty-desc">Add assets or investments to view allocation</div>
      </div>
    );
  }

  // Calculate percentages and angles
  let accumulatedPercent = 0;
  const segments = data.map((item, idx) => {
    const percent = (item.value / total) * 100;
    const startPercent = accumulatedPercent;
    accumulatedPercent += percent;

    // SVG dash calculations for r = 15.9155 (circumference = 100)
    const strokeDasharray = `${percent.toFixed(2)} ${(100 - percent).toFixed(2)}`;
    // Dashoffset is based on 25 as starting point at top (12 o'clock)
    const strokeDashoffset = `${(25 - startPercent).toFixed(2)}`;

    return {
      ...item,
      percent,
      strokeDasharray,
      strokeDashoffset,
      idx
    };
  });

  return (
    <div className="donut-wrap" style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', width: '130px', height: '130px', flexShrink: 0 }}>
        <svg width="100%" height="100%" viewBox="0 0 36 36">
          {/* Background circle */}
          <circle 
            cx="18" 
            cy="18" 
            r="15.9155" 
            fill="transparent" 
            stroke="var(--border)" 
            strokeWidth="3.5" 
          />
          {/* Segmented circles */}
          {segments.map((seg) => (
            <circle
              key={seg.name}
              cx="18"
              cy="18"
              r="15.9155"
              fill="transparent"
              stroke={seg.color}
              strokeWidth={hoveredIdx === seg.idx ? "4.5" : "3.5"}
              strokeDasharray={seg.strokeDasharray}
              strokeDashoffset={seg.strokeDashoffset}
              style={{
                transition: 'stroke-width 0.2s ease, filter 0.2s ease',
                cursor: 'pointer',
                filter: hoveredIdx === seg.idx ? 'drop-shadow(0 2px 4px rgba(0,0,0,0.15))' : 'none'
              }}
              onMouseEnter={() => setHoveredIdx(seg.idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          ))}
        </svg>
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none'
        }}>
          <span style={{ fontSize: '11px', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {hoveredIdx !== null ? segments[hoveredIdx].name : 'Total'}
          </span>
          <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text)', marginTop: '2px' }}>
            {hoveredIdx !== null 
              ? `${segments[hoveredIdx].percent.toFixed(1)}%` 
              : `₹${(total / 100000).toFixed(1)}L`
            }
          </span>
        </div>
      </div>

      <div className="donut-legend" style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minWidth: '160px' }}>
        {segments.map((seg) => (
          <div 
            key={seg.name} 
            className="donut-leg-item" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              padding: '6px 8px',
              borderRadius: '6px',
              background: hoveredIdx === seg.idx ? 'var(--surface2)' : 'transparent',
              transition: 'background 0.2s'
            }}
            onMouseEnter={() => setHoveredIdx(seg.idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="donut-leg-dot" style={{ backgroundColor: seg.color }} />
              <span style={{ fontSize: '13px', color: hoveredIdx === seg.idx ? 'var(--text)' : 'var(--text2)' }}>
                {seg.name}
              </span>
            </div>
            <strong style={{ fontSize: '13px', color: 'var(--text)' }}>
              {seg.percent.toFixed(1)}%
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}
