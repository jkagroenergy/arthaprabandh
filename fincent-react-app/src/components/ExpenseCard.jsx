import React from 'react';
import * as Icons from '../assets/icons';

export default function ExpenseCard({ expense, onEdit, onDelete }) {
  const exp = expense;

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const getCategoryIcon = (cat) => {
    const map = {
      'Home Maintenance': <Icons.HomeIcon size={24} style={{ color: 'var(--info)' }} />,
      'Utilities': <Icons.LightningIcon size={24} style={{ color: 'var(--accent2)' }} />,
      'Property Tax': <Icons.TaxIcon size={24} style={{ color: 'var(--warning)' }} />,
      'Home Insurance': <Icons.ShieldIcon size={24} style={{ color: 'var(--accent)' }} />,
      'Servant/Staff': <Icons.UsersIcon size={24} style={{ color: 'var(--info)' }} />,
      'Household Items': <Icons.BasketIcon size={24} style={{ color: 'var(--accent2)' }} />,
      'School Fees': <Icons.SchoolIcon size={24} style={{ color: 'var(--accent)' }} />,
      'Tuition/Coaching': <Icons.BookIcon size={24} style={{ color: 'var(--accent2)' }} />,
      'School Supplies': <Icons.BookIcon size={24} style={{ color: 'var(--info)' }} />,
      'Extracurricular': <Icons.ArtIcon size={24} style={{ color: 'var(--accent2)' }} />,
      'Kids Medical': <Icons.HeartIcon size={24} style={{ color: 'var(--danger)' }} />,
      'Allowance': <Icons.WalletIcon size={24} style={{ color: 'var(--accent)' }} />,
      'Groceries': <Icons.CartIcon size={24} style={{ color: 'var(--accent)' }} />,
      'Cooking Gas': <Icons.FlameIcon size={24} style={{ color: 'var(--danger)' }} />,
      'Cleaning Supplies': <Icons.SoapIcon size={24} style={{ color: 'var(--info)' }} />,
      'Cooking Oil/Spices': <Icons.SpiceIcon size={24} style={{ color: 'var(--accent2)' }} />,
      'Personal Hygiene': <Icons.LotionIcon size={24} style={{ color: 'var(--info)' }} />,
      'Laundry/Dry Cleaning': <Icons.ShirtIcon size={24} style={{ color: 'var(--info)' }} />,
      'Vehicle Maintenance': <Icons.WrenchIcon size={24} style={{ color: 'var(--warning)' }} />,
      'Fuel': <Icons.FuelIcon size={24} style={{ color: 'var(--warning)' }} />,
      'Insurance (Other)': <Icons.ShieldIcon size={24} style={{ color: 'var(--accent)' }} />,
      'Medical/Healthcare': <Icons.MedicalIcon size={24} style={{ color: 'var(--danger)' }} />,
      'Entertainment': <Icons.FilmIcon size={24} style={{ color: 'var(--accent2)' }} />,
      'Other': <Icons.CoinIcon size={24} style={{ color: 'var(--text3)' }} />
    };
    return map[cat] || <Icons.CoinIcon size={24} style={{ color: 'var(--text3)' }} />;
  };

  const icon = getCategoryIcon(exp.category);
  const borderColor = exp.priority === 'High' ? '#ef4444' : exp.priority === 'Low' ? '#3b82f6' : '#f59e0b';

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
        borderLeft: `4px solid ${borderColor}`,
        boxShadow: 'var(--shadow)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        boxSizing: 'border-box'
      }}
    >
      {exp.entityName && (
        <div style={{
          position: 'absolute',
          top: '14px',
          right: onDelete ? '48px' : '14px',
          fontSize: '10px',
          fontWeight: '700',
          padding: '2px 6px',
          borderRadius: '4px',
          background: `${exp.entityColor}15`,
          color: exp.entityColor,
          border: `1px solid ${exp.entityColor}30`,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          zIndex: 5
        }}>
          {exp.entityName}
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
          <span className="tooltip-text">Delete Expense</span>
        </button>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingRight: onDelete ? '24px' : '0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'var(--surface2)', flexShrink: 0 }}>
          {icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {exp.description}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {exp.category}
          </div>
        </div>
      </div>

      {/* Middle: Frequency & Amount comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontSize: '10px', color: 'var(--text3)', textTransform: 'uppercase', fontWeight: '600' }}>Planned ({exp.frequency})</span>
          <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--ink)' }}>{fmtINR(exp.amount)}</span>
          <span style={{ fontSize: '11px', color: 'var(--text3)' }}>Ann: {fmtINR(exp.annualAmount)}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'flex-end', textAlign: 'right' }}>
          <span style={{ fontSize: '10px', color: 'var(--text3)', textTransform: 'uppercase', fontWeight: '600' }}>Actual ({exp.frequency})</span>
          <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--info)' }}>{fmtINR(exp.actualAmount || 0)}</span>
          <span style={{ fontSize: '11px', color: 'var(--text3)' }}>Ann: {fmtINR(exp.annualActualAmount || 0)}</span>
        </div>
      </div>

      {/* Bottom: Next Due Date & Priority / Purpose */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '8px', flexWrap: 'wrap', gap: '6px' }}>
        {exp.dueDate ? (
          <span style={{ fontSize: '11px', color: 'var(--text2)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
            📅 Due: {exp.dueDate}
          </span>
        ) : (
          <span style={{ fontSize: '11px', color: 'var(--text3)' }}>No due date</span>
        )}
        <div style={{ display: 'flex', gap: '4px' }}>
          <span style={{
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '9px',
            fontWeight: '700',
            textTransform: 'uppercase',
            background: exp.priority === 'High' ? 'var(--danger-light)' : exp.priority === 'Low' ? 'var(--accent-light)' : 'rgba(245,158,11,0.1)',
            color: exp.priority === 'High' ? 'var(--danger)' : exp.priority === 'Low' ? 'var(--accent)' : '#d97706'
          }}>
            {exp.priority}
          </span>
          {exp.purpose && (
            <span style={{
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '9px',
              fontWeight: '700',
              textTransform: 'uppercase',
              background: 'var(--surface2)',
              color: 'var(--text2)',
              border: '1px solid var(--border)'
            }}>
              {exp.purpose}
            </span>
          )}
        </div>
      </div>

      {exp.notes && (
        <div style={{ fontSize: '11px', color: 'var(--text3)', fontStyle: 'italic', background: 'var(--surface2)', padding: '6px 10px', borderRadius: '6px', marginTop: '2px' }}>
          {exp.notes}
        </div>
      )}

      {/* Edit button action */}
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
            <span className="tooltip-text">Edit Expense Details</span>
          </button>
        )}
      </div>
    </div>
  );
}
