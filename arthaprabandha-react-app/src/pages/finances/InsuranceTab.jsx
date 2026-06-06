import React, { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import ViewToggler from '../../components/ViewToggler';
import InsuranceCard from '../../components/InsuranceCard';

export default function InsuranceTab({ onOpenAddModal, onOpenGridModal }) {
  const {
    records,
    deleteRecord,
  } = useContext(AppContext);

  const [selectedInsuranceFY, setSelectedInsuranceFY] = useState('FY 2026-27');
  const [insuranceViewMode, setInsuranceViewMode] = useState('list'); // 'card' or 'list'

  const getInsuranceIcon = (type) => {
    switch (type) {
      case 'life': return '🛡️';
      case 'health': return '❤️';
      case 'motor': return '🚗';
      case 'property': return '🏠';
      default: return '📄';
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
      display: 'inline-block',
      whiteSpace: 'nowrap'
    };
  };

  const insuranceList = (records.insurance || []).filter(ins => ins.financialYear === selectedInsuranceFY);
  
  let totalLifeCover = 0;
  let totalHealthCover = 0;
  let totalAnnualPremium = 0;
  let totalHealthPremium = 0;

  insuranceList.forEach(ins => {
    const sumAssured = parseFloat(ins.sumAssured) || 0;
    const premium = parseFloat(ins.premium) || 0;
    const type = ins.type || '';

    if (type === 'life') {
      totalLifeCover += sumAssured;
    } else if (type === 'health') {
      totalHealthCover += sumAssured;
      totalHealthPremium += premium;
    }
    
    totalAnnualPremium += premium;
  });

  const deduction80D = Math.min(25000, totalHealthPremium);

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div className="page-title">Insurance Portfolio</div>
          <div className="page-subtitle">Life, health, vehicle and other policies</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Financial Year</label>
            <select 
              value={selectedInsuranceFY} 
              onChange={e => setSelectedInsuranceFY(e.target.value)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--ink)',
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer',
                outline: 'none',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <option value="FY 2024-25">FY 2024-25</option>
              <option value="FY 2025-26">FY 2025-26</option>
              <option value="FY 2026-27">FY 2026-27</option>
              <option value="FY 2027-28">FY 2027-28</option>
            </select>
          </div>
        </div>
      </div>

      {/* High-density Statistics Row */}
      <div className="stat-row" style={{ marginBottom: '24px' }}>
        <StatCard label="LIFE COVER" value={fmtINR(totalLifeCover)} colorClass="green" borderLeftColor="#1A6B3C" />
        <StatCard label="HEALTH COVER" value={fmtINR(totalHealthCover)} colorClass="green" borderLeftColor="#1d4ed8" />
        <StatCard label="ANNUAL PREMIUMS" value={fmtINR(totalAnnualPremium)} borderLeftColor="#475569" />
        <StatCard label="80D DEDUCTION" value={fmtINR(deduction80D)} borderLeftColor="#84CC16" />
      </div>

      {/* Segmented Toggler and Action Row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        marginTop: '16px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <ViewToggler 
          currentMode={insuranceViewMode}
          onChange={setInsuranceViewMode}
          options={[
            { id: 'card', label: 'Card View', icon: '🎴' },
            { id: 'list', label: 'List View', icon: '📋' },
            { id: 'grid', label: 'Grid View', icon: '🌐' }
          ]}
        />

        <div>
          <button 
            className="btn btn-primary" 
            onClick={() => onOpenAddModal('insurance')}
            style={{
              background: '#1A6B3C',
              borderColor: '#1A6B3C',
              color: '#ffffff',
              fontWeight: '600',
              padding: '8px 18px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            + Add Policy
          </button>
        </div>
      </div>

      {/* LIST VIEW */}
      {insuranceViewMode === 'list' && (
        <div className="table-wrap" style={{ border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)', background: 'var(--surface)' }}>
          <table>
            <thead>
              <tr>
                <th>POLICY NAME</th>
                <th>TYPE</th>
                <th>INSURER</th>
                <th>SUM ASSURED (₹)</th>
                <th>PREMIUM/YR (₹)</th>
                <th>RENEWAL DATE</th>
                <th>NOMINEE</th>
                <th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {insuranceList.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text3)' }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>🛡️</div>
                    No insurance policies added for {selectedInsuranceFY}.
                  </td>
                </tr>
              ) : (
                insuranceList.map(ins => (
                  <tr key={ins.id}>
                    <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>
                      <div>{ins.name}</div>
                      {ins.policyNo && (
                        <div style={{ fontSize: '11px', color: 'var(--text3)', fontWeight: 'normal' }}>
                          No: {ins.policyNo}
                        </div>
                      )}
                    </td>
                    <td>
                      <span style={getInsuranceBadgeStyle(ins.type)}>
                        {getInsuranceLabel(ins.type)}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text2)', fontWeight: '500' }}>{ins.company || ins.insurer || '—'}</td>
                    <td style={{ fontWeight: '600', color: '#1A6B3C' }}>{fmtINR(ins.sumAssured)}</td>
                    <td style={{ fontWeight: '500', color: 'var(--ink)' }}>{fmtINR(ins.premium)}</td>
                    <td style={{ color: 'var(--text2)' }}>{ins.renewalDate || ins.expiry || '—'}</td>
                    <td style={{ color: 'var(--text2)' }}>{ins.nominee || '—'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button 
                          className="icon-btn" 
                          onClick={() => onOpenAddModal('insurance', ins)}
                          style={{
                            border: 'none',
                            background: 'none',
                            cursor: 'pointer',
                            fontSize: '14px',
                            padding: '4px'
                          }}
                          title="Edit Policy"
                        >
                          ✏️
                        </button>
                        <button 
                          className="icon-btn danger" 
                          onClick={() => deleteRecord('insurance', ins.id)}
                          style={{
                            border: 'none',
                            background: 'none',
                            cursor: 'pointer',
                            fontSize: '14px',
                            padding: '4px'
                          }}
                          title="Delete Policy"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* CARD VIEW */}
      {insuranceViewMode === 'card' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', marginTop: '16px' }}>
          {insuranceList.length === 0 ? (
            <div style={{ gridColumn: '1/-1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', gap: '12px' }}>
              <div style={{ fontSize: '48px' }}>🛡️</div>
              <div style={{ color: 'var(--text3)', fontSize: '14px', fontWeight: '500' }}>No insurance policies added for {selectedInsuranceFY}</div>
            </div>
          ) : (
            insuranceList.map(ins => {
              return (
                <InsuranceCard
                  key={ins.id}
                  policy={ins}
                  onEdit={() => onOpenAddModal('insurance', ins)}
                  onDelete={() => deleteRecord('insurance', ins.id)}
                />
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
