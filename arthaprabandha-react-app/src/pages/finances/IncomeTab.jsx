import React, { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import ViewToggler from '../../components/ViewToggler';
import FilterChips from '../../components/FilterChips';
import IncomeCard from '../../components/IncomeCard';

export default function IncomeTab({ onOpenAddModal, onOpenGridModal }) {
  const {
    records,
    deleteRecord,
  } = useContext(AppContext);

  const [selectedFY, setSelectedFY] = useState('FY 2026-27');
  const [incomeFilterType, setIncomeFilterType] = useState('all');
  const [incomeViewMode, setIncomeViewMode] = useState('list'); // 'card' or 'list'

  const incomeRecords = records.income || [];
  const fyRecords = incomeRecords.filter(inc => inc.financialYear === selectedFY);
  
  const totalIncome = fyRecords.reduce((sum, inc) => {
    if (inc.type === 'salary') return sum + (parseFloat(inc.grossSalary) || 0);
    if (inc.type === 'rental') return sum + (parseFloat(inc.grossRental) || 0);
    return sum + (parseFloat(inc.annualIncome) || 0);
  }, 0);

  const salaryIncome = fyRecords.filter(inc => inc.type === 'salary').reduce((sum, inc) => sum + (parseFloat(inc.grossSalary) || 0), 0);
  const rentalIncome = fyRecords.filter(inc => inc.type === 'rental').reduce((sum, inc) => sum + (parseFloat(inc.grossRental) || 0), 0);
  const investmentIncome = fyRecords.filter(inc => ['interest', 'dividend', 'cg', 'capital_gains', 'investment'].includes(inc.type)).reduce((sum, inc) => sum + (parseFloat(inc.annualIncome) || 0), 0);

  const filteredIncomes = fyRecords.filter(inc => {
    if (incomeFilterType === 'all') return true;
    if (incomeFilterType === 'other') {
      return !['salary', 'rental', 'interest', 'dividend', 'secondary'].includes(inc.type);
    }
    return inc.type === incomeFilterType;
  });

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const getIncomeBorderColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'salary':
        return '1px solid var(--accent)';
      case 'rental':
        return '1px solid var(--info)';
      case 'interest':
      case 'dividend':
      case 'cg':
      case 'capital_gains':
        return '1px solid var(--accent2)';
      default:
        return '1px solid var(--border)';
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

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div className="page-title">Income Ledger</div>
          <div className="page-subtitle">Primary salary, rental earnings, dividends, and interests.</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Financial Year</label>
            <select 
              value={selectedFY} 
              onChange={e => setSelectedFY(e.target.value)}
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
        <StatCard label="Total Annual Income" value={fmtINR(totalIncome)} colorClass="green" borderLeftColor="var(--accent)" />
        <StatCard label="Salary Income" value={fmtINR(salaryIncome)} borderLeftColor="var(--info)" />
        <StatCard label="Rental Income" value={fmtINR(rentalIncome)} borderLeftColor="var(--accent2)" />
        <StatCard label="Investment Income" value={fmtINR(investmentIncome)} colorClass="red" borderLeftColor="var(--warning)" />
      </div>

      {/* Interactive Filter Pills */}
      <FilterChips 
        selected={incomeFilterType}
        onChange={setIncomeFilterType}
        options={[
          { id: 'all', label: 'All Income' },
          { id: 'salary', label: 'Salary' },
          { id: 'rental', label: 'Rental' },
          { id: 'interest', label: 'Interest' },
          { id: 'dividend', label: 'Dividends' },
          { id: 'secondary', label: 'Secondary Job' },
          { id: 'other', label: 'Other' }
        ]}
        style={{ marginBottom: '16px' }}
      />

      {/* Segmented View Toggler and Add Income Row */}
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
          currentMode={incomeViewMode}
          onChange={setIncomeViewMode}
          options={[
            { id: 'card', label: 'Card View', icon: '🎴' },
            { id: 'list', label: 'List View', icon: '📋' },
            { id: 'grid', label: 'Grid View', icon: '🌐' }
          ]}
        />

        <button className="btn btn-primary" onClick={() => onOpenAddModal('income')}>
          + Add Income Source
        </button>
      </div>

      {/* --- CARD VIEW RENDERING --- */}
      {incomeViewMode === 'card' && (
        <div className="bank-card-grid" style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {filteredIncomes.length === 0 ? (
            <div className="empty-state" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>
              No income sources logged for {selectedFY} matching current filters.
            </div>
          ) : (
            filteredIncomes.map(inc => {
              return (
                <IncomeCard
                  key={inc.id}
                  income={inc}
                  onEdit={() => onOpenAddModal('income', inc)}
                  onDelete={() => deleteRecord('income', inc.id)}
                />
              );
            })
          )}
        </div>
      )}

      {/* --- LIST VIEW RENDERING --- */}
      {incomeViewMode === 'list' && (
        <div className="table-wrap" style={{ marginTop: '16px', background: 'var(--surface)' }}>
          <table>
            <thead>
              <tr>
                <th>Source / Employer</th>
                <th>Type</th>
                <th>Financial Year</th>
                <th>Frequency</th>
                <th style={{ textAlign: 'right' }}>Gross Annual (₹)</th>
                <th style={{ textAlign: 'right' }}>Monthly Avg (₹)</th>
                <th>Notes</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredIncomes.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)' }}>
                    No income records logged for {selectedFY} matching current filters.
                  </td>
                </tr>
              ) : (
                filteredIncomes.map(inc => {
                  const name = inc.type === 'salary' ? inc.employer : (inc.source || inc.description || 'Income Source');
                  const grossVal = inc.type === 'salary' ? inc.grossSalary : inc.type === 'rental' ? inc.grossRental : inc.annualIncome;
                  return (
                    <tr key={inc.id}>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {getBankLogo(name)}
                          <span>{name}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${inc.type === 'salary' ? 'badge-green' : inc.type === 'rental' ? 'badge-blue' : 'badge-amber'}`} style={{ textTransform: 'capitalize' }}>
                          {inc.type === 'salary' ? 'salary' : inc.type === 'rental' ? 'rental' : inc.type}
                        </span>
                      </td>
                      <td style={{ fontWeight: '500' }}>{inc.financialYear}</td>
                      <td style={{ textTransform: 'capitalize' }}>{inc.freq || 'Annual'}</td>
                      <td style={{ fontWeight: '600', color: 'var(--accent)', textAlign: 'right' }}>{fmtINR(grossVal)}</td>
                      <td style={{ fontWeight: '500', color: 'var(--text2)', textAlign: 'right' }}>{fmtINR(grossVal / 12)}</td>
                      <td style={{ color: 'var(--text3)', fontSize: '12px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={inc.notes}>{inc.notes || '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button
                            onClick={() => onOpenAddModal('income', inc)}
                            title="Edit Income Source"
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              border: '1px solid var(--border)',
                              background: 'var(--surface2)',
                              color: 'var(--text2)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px',
                              transition: 'all 0.12s ease'
                            }}
                            onMouseOver={e => { e.currentTarget.style.background = 'var(--accent-light)'; e.currentTarget.style.color = 'var(--accent)'; }}
                            onMouseOut={e => { e.currentTarget.style.background = 'var(--surface2)'; e.currentTarget.style.color = 'var(--text2)'; }}
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => deleteRecord('income', inc.id)}
                            title="Delete Income Source"
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              border: '1px solid var(--border)',
                              background: 'var(--surface2)',
                              color: 'var(--text2)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px',
                              transition: 'all 0.12s ease'
                            }}
                            onMouseOver={e => { e.currentTarget.style.background = 'var(--danger-light)'; e.currentTarget.style.color = 'var(--danger)'; }}
                            onMouseOut={e => { e.currentTarget.style.background = 'var(--surface2)'; e.currentTarget.style.color = 'var(--text2)'; }}
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
