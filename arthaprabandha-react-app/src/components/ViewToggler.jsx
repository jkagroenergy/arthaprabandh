import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';

export default function ViewToggler({ 
  currentMode, 
  onChange, 
  options = []
}) {
  const { activePage, openGridModal } = useContext(AppContext);

  return (
    <div style={{ 
      display: 'inline-flex', 
      background: 'var(--surface2)', 
      padding: '3px', 
      borderRadius: '24px', 
      border: '1px solid var(--border)',
      alignItems: 'center',
      gap: '4px',
      width: 'fit-content'
    }}>
      {options.map((opt) => {
        const isActive = currentMode === opt.id;
        return (
          <button 
            key={opt.id}
            className={opt.id === 'grid' ? 'view-toggle-btn-grid' : ''}
            onClick={() => {
              if (opt.id === 'grid') {
                // If it is assets/liabilities, map them to assets/liabilities, else use activePage
                openGridModal(activePage);
              } else {
                onChange(opt.id);
              }
            }}
            style={{
              padding: '6px 14px',
              border: 'none',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '600',
              background: isActive ? 'var(--surface)' : 'transparent',
              color: isActive ? 'var(--accent)' : 'var(--text2)',
              boxShadow: isActive ? 'var(--shadow)' : 'none',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>{opt.icon}</span>
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

