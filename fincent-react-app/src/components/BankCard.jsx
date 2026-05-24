import React from 'react';
import * as Icons from '../assets/icons';

export default function BankCard({ account, onEdit, onRecordBalance, onViewHistory, onDelete }) {
  const b = account;
  const isClosed = b.status === 'Closed' || b.status === 'closed';

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const getBorderColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'savings':
      case 'salary':
        return 'var(--info)';
      case 'current':
        return 'var(--accent)';
      case 'joint':
        return 'var(--accent2)';
      default:
        return undefined;
    }
  };

  const getBankLogo = (bankName = '') => {
    const norm = bankName.toLowerCase().replace(/\s+/g, '');
    let bg = 'var(--surface2)';
    let border = '1px solid var(--border)';
    let content = null;

    if (norm.includes('hdfc')) {
      bg = '#003366'; // HDFC Navy
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          width: '18px',
          height: '18px',
          background: '#003366',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '2px'
        }}>
          <div style={{ position: 'absolute', width: '4px', height: '4px', background: '#fff', top: 0, left: 0 }} />
          <div style={{ position: 'absolute', width: '4px', height: '4px', background: '#fff', top: 0, right: 0 }} />
          <div style={{ position: 'absolute', width: '4px', height: '4px', background: '#fff', bottom: 0, left: 0 }} />
          <div style={{ position: 'absolute', width: '4px', height: '4px', background: '#fff', bottom: 0, right: 0 }} />
          <div style={{ width: '6px', height: '6px', background: '#dc2626' }} />
        </div>
      );
    } else if (norm.includes('icici')) {
      bg = '#7c2d12'; // ICICI Maroon
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontFamily: 'serif',
          fontWeight: '900',
          fontSize: '18px',
          color: '#f59e0b',
          lineHeight: 1,
          fontStyle: 'italic',
          textShadow: '0 1px 2px rgba(0,0,0,0.2)'
        }}>
          i
        </div>
      );
    } else if (norm.includes('canara')) {
      bg = '#0284c7'; // Canara Blue
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          border: '2px solid #fff',
          borderRightColor: 'transparent',
          transform: 'rotate(-45deg)',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            width: '5px',
            height: '5px',
            background: '#eab308',
            borderRadius: '50%',
            top: '2px',
            right: '-2px'
          }} />
        </div>
      );
    } else if (norm.includes('punjab') || norm.includes('pnb')) {
      bg = '#991b1b'; // PNB Red
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#f59e0b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '800',
          fontSize: '11px',
          color: '#991b1b'
        }}>
          P
        </div>
      );
    } else if (norm.includes('sbi') || norm.includes('statebank')) {
      bg = '#0085a1'; // SBI Cyan/Blue
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#0085a1',
          border: '3px solid #fff',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            position: 'absolute',
            bottom: '-3px',
            width: '3px',
            height: '8px',
            background: '#fff'
          }} />
        </div>
      );
    } else if (norm.includes('axis')) {
      bg = '#861f41'; // Axis Burgundy
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontFamily: 'sans-serif',
          fontSize: '16px',
          color: '#fff',
          fontStyle: 'italic',
          letterSpacing: '-1px'
        }}>
          ▲
        </div>
      );
    } else if (norm.includes('kotak')) {
      bg = '#003366'; // Kotak Navy
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontSize: '16px',
          color: '#ec1c24',
          fontFamily: 'sans-serif'
        }}>
          K
        </div>
      );
    } else if (norm.includes('baroda') || norm.includes('bob')) {
      bg = '#f15a24'; // Orange
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '800',
          fontSize: '12px',
          color: '#fff',
          lineHeight: 1,
          textAlign: 'center'
        }}>
          B
        </div>
      );
    } else if (norm.includes('indus')) {
      bg = '#6f203b'; // IndusInd Red-Maroon
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontSize: '14px',
          color: '#f59e0b',
          fontFamily: 'serif'
        }}>
          I
        </div>
      );
    } else if (norm.includes('union')) {
      bg = '#da251c'; // Union Bank Red
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontSize: '14px',
          color: '#fff',
          display: 'flex',
          gap: '1px'
        }}>
          <span>U</span><span style={{ color: '#003366' }}>B</span>
        </div>
      );
    } else if (norm.includes('idfc')) {
      bg = '#9e1b32'; // IDFC First Maroon
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '800',
          fontSize: '13px',
          color: '#eab308'
        }}>
          1
        </div>
      );
    } else if (norm.includes('yes')) {
      bg = '#0f4c81'; // Yes Bank Royal Blue
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontSize: '14px',
          color: '#f59e0b',
          fontStyle: 'italic'
        }}>
          Y
        </div>
      );
    } else if (norm.includes('federal')) {
      bg = '#003399'; // Federal Bank Blue
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontSize: '14px',
          color: '#ff9900'
        }}>
          F
        </div>
      );
    } else {
      bg = '#475569';
      content = (
        <div style={{
          fontWeight: '800',
          fontSize: '14px',
          color: '#fff',
          textTransform: 'uppercase'
        }}>
          {bankName.charAt(0) || 'B'}
        </div>
      );
    }

    return (
      <div style={{
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        background: bg,
        border: border,
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        zIndex: 2
      }}>
        {content}
      </div>
    );
  };

  const last4 = b.accno ? String(b.accno).slice(-4) : '••••';
  const borderColor = getBorderColor(b.type);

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
        borderLeft: (borderColor && !isClosed) ? `4px solid ${borderColor}` : undefined,
        boxShadow: 'var(--shadow)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        boxSizing: 'border-box'
      }}
    >
      {b.entityName && (
        <div style={{
          position: 'absolute',
          top: '14px',
          right: onDelete ? '48px' : '14px',
          fontSize: '10px',
          fontWeight: '700',
          padding: '2px 6px',
          borderRadius: '4px',
          background: `${b.entityColor}15`,
          color: b.entityColor,
          border: `1px solid ${b.entityColor}30`,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          zIndex: 5
        }}>
          {b.entityName}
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
          <span className="tooltip-text">Delete Account</span>
        </button>
      )}

      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingRight: onDelete ? '24px' : '0' }}>
        {getBankLogo(b.bank)}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {b.bank}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            {b.type} — ••••{last4}
          </div>
        </div>
        {isClosed && (
          <div style={{ flexShrink: 0 }}>
            <span style={{ 
              background: 'var(--danger-light)', 
              color: 'var(--danger)', 
              fontSize: '9px', 
              fontWeight: '700', 
              padding: '1px 6px', 
              borderRadius: '10px'
            }}>
              Closed
            </span>
          </div>
        )}
      </div>

      {/* Value */}
      <div>
        <div style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '28px',
          color: isClosed ? 'var(--text3)' : 'var(--accent)',
          fontWeight: 'normal',
          margin: '0px',
          lineHeight: 1.1
        }}>
          {fmtINR(b.balance)}
        </div>
      </div>

      {/* Children details */}
      <div style={{
        borderTop: '1px solid var(--border)',
        paddingTop: '8px',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
        fontSize: '11px',
        color: 'var(--text3)'
      }}>
        <div>
          <span style={{ color: 'var(--text3)', marginRight: '4px' }}>IFSC:</span>
          <span style={{ fontFamily: 'monospace', fontWeight: '500', color: 'var(--ink)' }}>{b.ifsc}</span>
        </div>
        {b.openDate && (
          <div>
            <span style={{ color: 'var(--text3)', marginRight: '4px' }}>Opened:</span>
            <span style={{ fontWeight: '500', color: 'var(--ink)' }}>{b.openDate}</span>
          </div>
        )}
      </div>

      {/* Actions */}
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
            <span className="tooltip-text">Edit Account Details</span>
          </button>
        )}
        {onRecordBalance && (
          <button 
            onClick={onRecordBalance}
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
            <Icons.BalanceIcon size={14} />
            <span className="tooltip-text">Record Balance Update</span>
          </button>
        )}
        {onViewHistory && (
          <button 
            onClick={onViewHistory}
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
            <Icons.HistoryIcon size={14} />
            <span className="tooltip-text">View Balance History</span>
          </button>
        )}
      </div>
    </div>
  );
}
