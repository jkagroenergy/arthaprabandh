import React from 'react';
import * as Icons from '../assets/icons';

export default function LiabilityCard({ liability, onEdit, onDelete }) {
  const liab = liability;

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const getLiabilityIcon = (subcat) => {
    switch (subcat) {
      case 'Home Loan':
        return <Icons.HomeIcon size={20} style={{ color: 'var(--info)' }} />;
      case 'Credit Card':
        return <Icons.CreditCardIcon size={20} style={{ color: 'var(--accent2)' }} />;
      case 'Auto Loan':
        return <Icons.CarIcon size={20} style={{ color: 'var(--warning)' }} />;
      case 'Education Loan':
        return <Icons.GraduationCapIcon size={20} style={{ color: 'var(--accent)' }} />;
      case 'Business Loan':
        return <Icons.BriefcaseIcon size={20} style={{ color: 'var(--info)' }} />;
      case 'Personal Loan':
      case 'Family Loan':
        return <Icons.UsersIcon size={20} style={{ color: 'var(--info)' }} />;
      case 'Line of Credit':
      case 'Overdraft':
      case 'Short-term Borrowing':
        return <Icons.TrendDownIcon size={20} style={{ color: 'var(--danger)' }} />;
      case 'Vendor Payables':
        return <Icons.TaxIcon size={20} style={{ color: 'var(--text2)' }} />;
      case 'Lease Obligation':
        return <Icons.KeyIcon size={20} style={{ color: 'var(--accent)' }} />;
      default:
        return <Icons.CoinIcon size={20} style={{ color: 'var(--text3)' }} />;
    }
  };

  const principal = parseFloat(liab.principal) || 0;
  let pending = parseFloat(liab.pendingAmount);
  if (isNaN(pending)) {
    const emiItem = parseFloat(liab.emi) || 0;
    const paid = parseInt(liab.paidMonths) || 0;
    pending = Math.max(0, principal - (emiItem * paid * 0.4));
  }
  const emiVal = parseFloat(liab.emi) || 0;
  const rate = parseFloat(liab.rate) || 0;
  const subcat = liab.subcat || 'Home Loan';
  const lender = liab.name || liab.lender || 'Lender';
  const status = liab.status || 'Active';
  const startDate = liab.startDate || '';
  const maturityDate = liab.maturityDate || '';
  const accNo = liab.accNo || '';
  const isClosed = status === 'Closed' || status === 'closed';
  const icon = getLiabilityIcon(subcat);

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
        borderLeft: isClosed ? undefined : '4px solid var(--danger)',
        boxShadow: 'var(--shadow)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        boxSizing: 'border-box'
      }}
    >
      {liab.entityName && (
        <div style={{
          position: 'absolute',
          top: '14px',
          right: onDelete ? '48px' : '14px',
          fontSize: '10px',
          fontWeight: '700',
          padding: '2px 6px',
          borderRadius: '4px',
          background: `${liab.entityColor}15`,
          color: liab.entityColor,
          border: `1px solid ${liab.entityColor}30`,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          zIndex: 5
        }}>
          {liab.entityName}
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
          <span className="tooltip-text">Delete Loan</span>
        </button>
      )}

      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingRight: onDelete ? '24px' : '0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'var(--surface2)', flexShrink: 0 }}>
          {icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {lender}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {accNo ? `${subcat} • A/C: ${accNo}` : subcat}
          </div>
        </div>
        <div style={{ flexShrink: 0 }}>
          <span style={{
            padding: '2px 8px',
            borderRadius: '10px',
            fontSize: '10px',
            fontWeight: '700',
            background: isClosed ? 'var(--surface2)' : 'var(--danger-light)',
            color: isClosed ? 'var(--text3)' : 'var(--danger)',
            border: `1px solid ${isClosed ? 'var(--border)' : 'rgba(192,57,43,.1)'}`
          }}>
            {status}
          </span>
        </div>
      </div>

      {/* Large Value Section */}
      <div>
        <div style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '28px',
          color: 'var(--danger)',
          fontWeight: 'normal',
          margin: '0px',
          lineHeight: 1.1
        }}>
          {fmtINR(pending)}
        </div>
        <div style={{ fontSize: '11.5px', color: 'var(--text3)', marginTop: '2px' }}>
          Outstanding Balance
        </div>
      </div>

      {/* Metrics breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12.5px', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Original Amount</span>
          <span style={{ fontWeight: '600' }}>{fmtINR(principal)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Interest Rate</span>
          <span style={{ fontWeight: '600' }}>{rate.toFixed(2)}%</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Monthly EMI</span>
          <span style={{ fontWeight: '600' }}>{emiVal > 0 ? fmtINR(emiVal) : 'N/A'}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text2)' }}>Term Duration</span>
          <span style={{ fontWeight: '600' }}>
            {startDate ? new Date(startDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' }) : 'N/A'} - {maturityDate ? new Date(maturityDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' }) : 'Present'}
          </span>
        </div>
        {liab.notes && (
          <div style={{ fontSize: '11px', fontStyle: 'italic', background: 'var(--surface2)', padding: '6px 10px', borderRadius: '6px', color: 'var(--text2)', marginTop: '4px', borderLeft: '2px solid var(--border)' }}>
            {liab.notes}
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
            <span className="tooltip-text">Edit Loan Details</span>
          </button>
        )}
      </div>
    </div>
  );
}
