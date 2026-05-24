import React from 'react';
import * as Icons from '../assets/icons';

export default function AssetCard({ asset, onEdit, onDelete }) {
  const ast = asset;

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const getSubcatIcon = (subcat) => {
    switch (subcat) {
      case 'Residential Property':
      case 'Commercial Property':
      case 'Land':
        return <Icons.HomeIcon size={22} style={{ color: 'var(--info)' }} />;
      case 'Stocks':
      case 'Mutual Funds':
      case 'Bonds':
      case 'Cryptocurrency':
        return <Icons.StocksIcon size={22} style={{ color: 'var(--accent)' }} />;
      case 'Car':
      case 'Motorcycle':
      case 'Scooter':
      case 'Other Vehicle':
        return <Icons.CarIcon size={22} style={{ color: 'var(--warning)' }} />;
      case 'Gold':
      case 'Silver':
      case 'Jewelry':
      case 'Diamonds':
        return <Icons.CoinIcon size={22} style={{ color: 'var(--accent2)' }} />;
      default:
        return <Icons.ComputerIcon size={22} style={{ color: 'var(--text2)' }} />;
    }
  };

  const qty = ast.qty !== undefined ? parseFloat(ast.qty) : 1;
  const purchasePrice = ast.purchasePrice !== undefined ? parseFloat(ast.purchasePrice) : (parseFloat(ast.val) || 0);
  const currentPrice = ast.currentPrice !== undefined ? parseFloat(ast.currentPrice) : (parseFloat(ast.currentVal) || purchasePrice);
  
  const cost = purchasePrice * qty;
  const value = currentPrice * qty;
  const gain = value - cost;
  const pct = cost > 0 ? (gain / cost) * 100 : 0;
  
  const status = ast.status || 'active';
  const holdingYears = ast.buyDate ? ((new Date() - new Date(ast.buyDate)) / (365.25 * 24 * 3600 * 1000)).toFixed(1) : '—';
  const icon = getSubcatIcon(ast.subcat || 'Other');
  const isClosed = status === 'Closed' || status === 'closed' || status === 'Sold' || status === 'sold';
  const borderTopColor = isClosed ? 'var(--danger)' : 'var(--accent)';

  return (
    <div 
      className="card" 
      style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '12px', 
        position: 'relative',
        padding: '14px 18px',
        borderRadius: 'var(--radius-lg)',
        background: isClosed ? 'var(--surface2)' : 'var(--surface)',
        opacity: isClosed ? 0.8 : 1,
        border: isClosed ? '1px dashed var(--border2)' : '1px solid var(--border)',
        borderTop: `4px solid ${borderTopColor}`,
        boxShadow: 'var(--shadow)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        boxSizing: 'border-box'
      }}
    >
      {ast.entityName && (
        <div style={{
          position: 'absolute',
          top: '14px',
          right: onDelete ? '48px' : '14px',
          fontSize: '10px',
          fontWeight: '700',
          padding: '2px 6px',
          borderRadius: '4px',
          background: `${ast.entityColor}15`,
          color: ast.entityColor,
          border: `1px solid ${ast.entityColor}30`,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          zIndex: 5
        }}>
          {ast.entityName}
        </div>
      )}
      {/* Delete button top right */}
      {onDelete && (
        <button 
          onClick={onDelete}
          className="has-tooltip"
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            background: 'var(--surface2)',
            border: '1px solid var(--border)',
            borderRadius: '50%',
            width: '26px',
            height: '26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--text2)',
            transition: 'all 0.15s ease',
            zIndex: 5
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.color = 'var(--danger)';
            e.currentTarget.style.borderColor = 'var(--danger)';
            e.currentTarget.style.background = 'var(--danger-light)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.color = 'var(--text2)';
            e.currentTarget.style.borderColor = 'var(--border)';
            e.currentTarget.style.background = 'var(--surface2)';
          }}
        >
          <Icons.DeleteIcon size={12} />
          <span className="tooltip-text">Delete Asset</span>
        </button>
      )}

      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingRight: onDelete ? '24px' : '0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'var(--surface2)', flexShrink: 0 }}>
          {icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {ast.name || ast.description}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {ast.subcat || 'Other'}
          </div>
        </div>
        <div style={{ flexShrink: 0 }}>
          <span style={{
            padding: '2px 8px',
            borderRadius: '10px',
            fontSize: '10px',
            fontWeight: '700',
            background: isClosed ? 'var(--danger-light)' : 'var(--accent-light)',
            color: isClosed ? 'var(--danger)' : 'var(--accent)',
            border: `1px solid ${isClosed ? 'rgba(192,57,43,.1)' : 'rgba(26,107,60,.1)'}`
          }}>
            {isClosed ? 'Sold' : 'Active'}
          </span>
        </div>
      </div>

      {/* Large Value Section */}
      <div>
        <div style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '28px',
          color: isClosed ? 'var(--text3)' : 'var(--accent)',
          fontWeight: 'normal',
          margin: '0px',
          lineHeight: 1.1
        }}>
          {fmtINR(value)}
        </div>
        <div style={{ fontSize: '11.5px', color: 'var(--text3)', marginTop: '2px' }}>
          Current Valuation
        </div>
      </div>

      {/* Metrics breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Quantity / Unit</span>
          <span style={{ fontWeight: '600' }}>{qty}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Original Investment</span>
          <span style={{ fontWeight: '600' }}>{fmtINR(cost)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Holding Period</span>
          <span style={{ fontWeight: '600' }}>{holdingYears} {holdingYears !== '—' ? 'Years' : ''}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Net Returns</span>
          <span style={{ fontWeight: '700', color: gain >= 0 ? 'var(--accent)' : 'var(--danger)' }}>
            {gain >= 0 ? '+' : ''}{fmtINR(gain)} ({gain >= 0 ? '+' : ''}{pct.toFixed(1)}%)
          </span>
        </div>
        {ast.notes && (
          <div style={{ fontSize: '11px', fontStyle: 'italic', background: 'var(--surface2)', padding: '6px 10px', borderRadius: '6px', color: 'var(--text2)', marginTop: '4px', borderLeft: '2px solid var(--border)' }}>
            {ast.notes}
          </div>
        )}
      </div>

      {/* Edit action button */}
      <div style={{ 
        display: 'flex', 
        gap: '8px', 
        marginTop: 'auto',
        borderTop: '1px dashed var(--border)',
        paddingTop: '8px',
        justifyContent: 'flex-start',
        alignItems: 'center'
      }}>
        {onEdit && (
          <button 
            onClick={onEdit}
            className="has-tooltip"
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              border: '1px solid var(--border)',
              background: 'var(--surface2)',
              color: 'var(--text2)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.12s ease'
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = 'var(--accent-light)'; e.currentTarget.style.color = 'var(--accent)'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'var(--surface2)'; e.currentTarget.style.color = 'var(--text2)'; }}
          >
            <Icons.EditIcon size={14} />
            <span className="tooltip-text">Edit Asset Details</span>
          </button>
        )}
      </div>
    </div>
  );
}
