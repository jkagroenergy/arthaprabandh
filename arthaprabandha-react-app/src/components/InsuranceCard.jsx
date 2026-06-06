import React from 'react';
import * as Icons from '../assets/icons';

export default function InsuranceCard({ policy, onEdit, onDelete }) {
  const ins = policy;

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const getInsuranceIcon = (type) => {
    switch (type) {
      case 'life': return <Icons.ShieldIcon size={14} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px' }} />;
      case 'health': return <Icons.HeartIcon size={14} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px' }} />;
      case 'motor': return <Icons.CarIcon size={14} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px' }} />;
      case 'property': return <Icons.HomeIcon size={14} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px' }} />;
      default: return <Icons.TaxIcon size={14} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px' }} />;
    }
  };

  const getInsuranceLabel = (type) => {
    switch (type) {
      case 'life': return 'Term / Life';
      case 'health': return 'Family Health';
      case 'motor': return 'Vehicle Assurance';
      case 'property': return 'Property Shield';
      default: return 'Other Policies';
    }
  };

  const getInsuranceBadgeStyle = (type) => {
    let bg = '';
    let color = '';
    let border = '';
    switch (type) {
      case 'life':
        bg = '#eafaf1';
        color = '#1A6B3C';
        border = '1px solid rgba(26, 107, 60, 0.2)';
        break;
      case 'health':
        bg = '#eff6ff';
        color = '#1d4ed8';
        border = '1px solid rgba(29, 78, 216, 0.2)';
        break;
      case 'motor':
        bg = '#fef3c7';
        color = '#b45309';
        border = '1px solid rgba(180, 83, 9, 0.2)';
        break;
      case 'property':
        bg = '#faf5ff';
        color = '#6b21a8';
        border = '1px solid rgba(107, 33, 168, 0.2)';
        break;
      default:
        bg = '#f3f4f6';
        color = '#374151';
        border = '1px solid rgba(55, 65, 81, 0.2)';
    }

    return {
      padding: '4px 10px',
      borderRadius: '12px',
      fontSize: '11px',
      fontWeight: '700',
      background: bg,
      color: color,
      border: border,
      display: 'inline-flex',
      alignItems: 'center',
      whiteSpace: 'nowrap'
    };
  };

  const borderTopColor =
    ins.type === 'life' ? '#1A6B3C' :
    ins.type === 'health' ? '#1d4ed8' :
    ins.type === 'motor' ? '#b45309' :
    ins.type === 'property' ? '#6b21a8' : '#374151';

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
        background: 'var(--surface)',
        borderTop: `4px solid ${borderTopColor}`,
        boxShadow: 'var(--shadow)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        boxSizing: 'border-box'
      }}
    >
      {/* Delete button top right */}
      {onDelete && (
        <button 
          onClick={onDelete}
          title="Delete Policy"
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
        </button>
      )}

      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingRight: onDelete ? '24px' : '0' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {ins.name}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {ins.company || ins.insurer ? `Insurer: ${ins.company || ins.insurer}` : '—'}
          </div>
        </div>
        <div style={{ flexShrink: 0 }}>
          <span style={getInsuranceBadgeStyle(ins.type)}>
            {getInsuranceIcon(ins.type)}
            {getInsuranceLabel(ins.type)}
          </span>
        </div>
      </div>

      {/* Large Value Section */}
      <div>
        <div style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '28px',
          color: borderTopColor,
          fontWeight: 'normal',
          margin: '0px',
          lineHeight: 1.1
        }}>
          {fmtINR(ins.sumAssured)}
        </div>
        <div style={{ fontSize: '11.5px', color: 'var(--text3)', marginTop: '2px' }}>
          Sum Assured Cover
        </div>
      </div>

      {/* Core Details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
        {ins.policyNo && (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text2)' }}>Policy Number</span>
            <span style={{ fontWeight: '600' }}>{ins.policyNo}</span>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Annual Premium</span>
          <span style={{ fontWeight: '600' }}>{fmtINR(ins.premium)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Renewal Date</span>
          <span style={{ fontWeight: '600' }}>{ins.renewalDate || ins.expiry || '—'}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Nominee Details</span>
          <span style={{ fontWeight: '600' }}>{ins.nominee || '—'}</span>
        </div>
        {ins.notes && (
          <div style={{ fontSize: '11px', fontStyle: 'italic', background: 'var(--surface2)', padding: '6px 10px', borderRadius: '6px', color: 'var(--text2)', marginTop: '4px', borderLeft: '2px solid var(--border)' }}>
            {ins.notes}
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
            title="Edit Policy Details"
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
          </button>
        )}
      </div>
    </div>
  );
}
