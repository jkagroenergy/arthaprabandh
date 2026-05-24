import React, { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import ViewToggler from '../../components/ViewToggler';
import FilterChips from '../../components/FilterChips';
import LiabilityCard from '../../components/LiabilityCard';

export default function LiabilityTab({ onOpenAddModal, onOpenGridModal }) {
  const {
    records,
    deleteRecord,
  } = useContext(AppContext);

  const [selectedLiabilityFY, setSelectedLiabilityFY] = useState('FY 2026-27');
  const [liabilityFilterStatus, setLiabilityFilterStatus] = useState('all'); // 'all', 'Active', 'Closed'
  const [liabilityViewMode, setLiabilityViewMode] = useState('list'); // 'card' or 'list'

  const isLiabilityInFY = (startDate, closureDate, fy) => {
    const match = fy.match(/FY (\d{4})-\d{2}/);
    if (!match) return true;
    const startYear = parseInt(match[1]);
    const endYear = startYear + 1;
    const startOfFY = new Date(`${startYear}-04-01T00:00:00`);
    const endOfFY = new Date(`${endYear}-03-31T23:59:59`);
    
    if (startDate && new Date(startDate) > endOfFY) {
      return false;
    }
    if (closureDate && new Date(closureDate) < startOfFY) {
      return false;
    }
    return true;
  };

  const calculateLiabilityStats = () => {
    const liabilitiesList = (records.liabilities || []).filter(liab => {
      const startDate = liab.startDate || (liab.buyDate || '');
      const closureDate = liab.closureDate || '';
      return isLiabilityInFY(startDate, closureDate, selectedLiabilityFY);
    });

    let homeLoanTotal = 0;
    let vehicleOtherTotal = 0;
    let creditCardsTotal = 0;
    let totalOutstanding = 0;

    liabilitiesList.forEach(liab => {
      let pending = parseFloat(liab.pendingAmount);
      if (isNaN(pending)) {
        const principal = parseFloat(liab.principal) || 0;
        const emi = parseFloat(liab.emi) || 0;
        const paid = parseInt(liab.paidMonths) || 0;
        pending = Math.max(0, principal - (emi * paid * 0.4));
      }
      
      totalOutstanding += pending;

      const subcat = liab.subcat || '';
      const type = liab.type || '';

      if (subcat === 'Home Loan' || type === 'home_loan') {
        homeLoanTotal += pending;
      } else if (subcat === 'Credit Card' || type === 'credit_card' || subcat === 'Line of Credit' || subcat === 'Overdraft' || subcat === 'Short-term Borrowing') {
        creditCardsTotal += pending;
      } else {
        vehicleOtherTotal += pending;
      }
    });

    return {
      homeLoanTotal,
      vehicleOtherTotal,
      creditCardsTotal,
      totalOutstanding
    };
  };

  const stats = calculateLiabilityStats();

  const filteredLiabilities = (records.liabilities || []).filter(liab => {
    const startDate = liab.startDate || (liab.buyDate || '');
    const closureDate = liab.closureDate || '';
    if (!isLiabilityInFY(startDate, closureDate, selectedLiabilityFY)) return false;

    const status = liab.status || 'Active';
    if (liabilityFilterStatus === 'Active') {
      return status === 'Active' || status === 'active';
    }
    if (liabilityFilterStatus === 'Closed') {
      return status === 'Closed' || status === 'closed';
    }
    return true;
  });

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const getLiabilityIcon = (subcat) => {
    switch (subcat) {
      case 'Home Loan':
        return '🏦';
      case 'Credit Card':
        return '💳';
      case 'Auto Loan':
        return '🚗';
      case 'Education Loan':
        return '🎓';
      case 'Business Loan':
        return '💼';
      case 'Personal Loan':
      case 'Family Loan':
        return '👥';
      case 'Line of Credit':
      case 'Overdraft':
      case 'Short-term Borrowing':
        return '📉';
      case 'Vendor Payables':
        return '📄';
      case 'Lease Obligation':
        return '🔑';
      default:
        return '🪙';
    }
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div className="page-title">Liabilities</div>
          <div className="page-subtitle">Loans, credit cards and obligations</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Financial Year</label>
            <select 
              value={selectedLiabilityFY} 
              onChange={e => setSelectedLiabilityFY(e.target.value)}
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
        <StatCard label="Home Loan" value={fmtINR(stats.homeLoanTotal)} colorClass="red" borderLeftColor="var(--danger)" />
        <StatCard label="Vehicle/Other" value={fmtINR(stats.vehicleOtherTotal)} colorClass="red" borderLeftColor="var(--accent2)" />
        <StatCard label="Credit Cards" value={fmtINR(stats.creditCardsTotal)} colorClass="red" borderLeftColor="var(--info)" />
        <StatCard label="Total Outstanding" value={fmtINR(stats.totalOutstanding)} colorClass="red" borderLeftColor="var(--danger)" />
      </div>

      {/* Segmented Filter Pills */}
      <FilterChips 
        selected={liabilityFilterStatus}
        onChange={setLiabilityFilterStatus}
        options={[
          { id: 'all', label: 'All Liabilities' },
          { id: 'Active', label: 'Active' },
          { id: 'Closed', label: 'Closed' }
        ]}
        style={{ marginBottom: '16px' }}
      />

      {/* Segmented View Toggler and Add Liability Row */}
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
          currentMode={liabilityViewMode}
          onChange={setLiabilityViewMode}
          options={[
            { id: 'card', label: 'Card View', icon: '🎴' },
            { id: 'list', label: 'List View', icon: '📋' },
            { id: 'grid', label: 'Grid View', icon: '🌐' }
          ]}
        />

        <button className="btn btn-primary" onClick={() => onOpenAddModal('liabilities')}>
          + Add Liability
        </button>
      </div>

      {/* LIST VIEW */}
      {liabilityViewMode === 'list' && (
        <div className="table-wrap" style={{ marginTop: '16px', background: 'var(--surface)' }}>
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Lender/Creditor</th>
                <th style={{ textAlign: 'right' }}>Original Amount (₹)</th>
                <th style={{ textAlign: 'right' }}>Pending Amount (₹)</th>
                <th style={{ textAlign: 'right' }}>Interest Rate (%)</th>
                <th style={{ textAlign: 'center' }}>Status</th>
                <th style={{ textAlign: 'center' }}>Forecasted Closure</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredLiabilities.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text3)' }}>
                    <div style={{ fontSize: '40px', marginBottom: '12px' }}>💳</div>
                    No liabilities found
                  </td>
                </tr>
              ) : (
                filteredLiabilities.map(liab => {
                  const principal = parseFloat(liab.principal) || 0;
                  let pending = parseFloat(liab.pendingAmount);
                  if (isNaN(pending)) {
                    const emi = parseFloat(liab.emi) || 0;
                    const paid = parseInt(liab.paidMonths) || 0;
                    pending = Math.max(0, principal - (emi * paid * 0.4));
                  }
                  const rate = parseFloat(liab.rate) || 0;
                  const subcat = liab.subcat || 'Home Loan';
                  const lender = liab.name || liab.lender || 'Lender';
                  const status = liab.status || 'Active';
                  const maturityDate = liab.maturityDate || '';

                  return (
                    <tr key={liab.id}>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>
                        <span style={{ marginRight: '8px' }}>{getLiabilityIcon(subcat)}</span>
                        {subcat}
                      </td>
                      <td>{lender}</td>
                      <td style={{ textAlign: 'right', fontWeight: '500' }}>{fmtINR(principal)}</td>
                      <td style={{ textAlign: 'right', fontWeight: '600', color: 'var(--danger)' }}>{fmtINR(pending)}</td>
                      <td style={{ textAlign: 'right' }}>{rate.toFixed(2)}%</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${status === 'Active' || status === 'active' ? 'badge-green' : 'badge-red'}`} style={{
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '11px',
                          fontWeight: '700',
                          textTransform: 'uppercase'
                        }}>
                          {status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>{maturityDate ? new Date(maturityDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' }) : 'N/A'}</td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button className="icon-btn" onClick={() => onOpenAddModal('liabilities', liab)} style={{ color: 'var(--accent)' }}>✏️</button>
                          <button className="icon-btn danger" onClick={() => deleteRecord('liabilities', liab.id)}>🗑️</button>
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

      {/* CARD VIEW */}
      {liabilityViewMode === 'card' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px', marginTop: '16px' }}>
          {filteredLiabilities.length === 0 ? (
            <div className="empty-state" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 20px', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)', color: 'var(--text3)' }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>💳</div>
              No liabilities found
            </div>
          ) : (
            filteredLiabilities.map(liab => {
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

              return (
                <LiabilityCard
                  key={liab.id}
                  liability={liab}
                  onEdit={() => onOpenAddModal('liabilities', liab)}
                  onDelete={() => deleteRecord('liabilities', liab.id)}
                />
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
