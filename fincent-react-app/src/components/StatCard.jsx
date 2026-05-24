import React from 'react';

export default function StatCard({ 
  label, 
  value, 
  colorClass = '', 
  borderLeftColor = '', 
  labelStyle = {}, 
  valStyle = {}, 
  cardStyle = {} 
}) {
  const combinedCardStyle = {
    ...(borderLeftColor ? { borderLeft: `4px solid ${borderLeftColor}`, borderRadius: '8px' } : {}),
    ...cardStyle
  };

  const defaultLabelStyle = {
    fontSize: borderLeftColor ? '11px' : '11.5px',
    fontWeight: borderLeftColor ? '700' : '500',
    color: 'var(--text3)',
    textTransform: 'uppercase',
    letterSpacing: borderLeftColor ? '0.05em' : '0.03em',
    marginBottom: '6px',
    ...labelStyle
  };

  const defaultValStyle = {
    fontFamily: 'var(--font-serif)',
    fontSize: '22px',
    color: 'var(--ink)',
    letterSpacing: '-0.5px',
    ...(borderLeftColor ? { fontWeight: '800' } : {}),
    ...valStyle
  };

  return (
    <div className="stat-card" style={combinedCardStyle}>
      <div className="stat-label" style={defaultLabelStyle}>
        {label}
      </div>
      <div className={`stat-val ${colorClass}`} style={defaultValStyle}>
        {value}
      </div>
    </div>
  );
}
