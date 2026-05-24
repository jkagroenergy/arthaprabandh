import React from 'react';

export default function FilterChips({ 
  selected, 
  onChange, 
  options = [], 
  style = {} 
}) {
  return (
    <div className="filter-chips" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', ...style }}>
      {options.map((opt) => {
        const isActive = selected === opt.id;
        return (
          <button 
            key={opt.id}
            className={`chip ${isActive ? 'active' : ''}`}
            onClick={() => onChange(opt.id)}
            style={{
              padding: '6px 14px',
              border: isActive ? '1px solid var(--accent)' : '1px solid var(--border2)',
              borderRadius: '20px',
              fontSize: '12.5px',
              fontWeight: '500',
              background: isActive ? 'var(--accent)' : 'var(--surface)',
              color: isActive ? '#ffffff' : 'var(--text2)',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
