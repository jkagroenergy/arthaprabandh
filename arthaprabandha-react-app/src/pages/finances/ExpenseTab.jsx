import React, { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import ViewToggler from '../../components/ViewToggler';
import FilterChips from '../../components/FilterChips';
import ExpenseCard from '../../components/ExpenseCard';

export default function ExpenseTab({ onOpenAddModal, onOpenGridModal }) {
  const {
    records,
    deleteRecord,
  } = useContext(AppContext);

  const [selectedExpenseFY, setSelectedExpenseFY] = useState('FY 2026-27');
  const [expenseFilterFreq, setExpenseFilterFreq] = useState('all');
  const [expenseViewMode, setExpenseViewMode] = useState('card'); // 'card' or 'list'

  const activeExpenses = (records.expense || []).filter(exp => exp.financialYear === selectedExpenseFY);
  
  const plannedExpenseTotal = activeExpenses.reduce((sum, exp) => sum + (parseFloat(exp.annualAmount) || 0), 0);
  const actualExpenseTotal = activeExpenses.reduce((sum, exp) => sum + (parseFloat(exp.annualActualAmount) || 0), 0);

  const filteredExpenses = activeExpenses.filter(exp => {
    if (expenseFilterFreq === 'all') return true;
    return exp.frequency === expenseFilterFreq;
  });

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const getCategoryIcon = (cat) => {
    const map = {
      'Home Maintenance': '🏠',
      'Utilities': '⚡',
      'Property Tax': '📜',
      'Home Insurance': '🛡️',
      'Servant/Staff': '👥',
      'Household Items': '🧺',
      'School Fees': '🏫',
      'Tuition/Coaching': '📚',
      'School Supplies': '✏️',
      'Extracurricular': '🎨',
      'Kids Medical': '🩺',
      'Allowance': '💵',
      'Groceries': '🛒',
      'Cooking Gas': '🔥',
      'Cleaning Supplies': '🧼',
      'Cooking Oil/Spices': '🌶️',
      'Personal Hygiene': '🧴',
      'Laundry/Dry Cleaning': '👕',
      'Vehicle Maintenance': '🔧',
      'Fuel': '⛽',
      'Insurance (Other)': '📄',
      'Medical/Healthcare': '🏥',
      'Entertainment': '🎬',
      'Other': '💸'
    };
    return map[cat] || '💸';
  };

  return (
    <div>
      {/* Header with financial year dropdown */}
      <div className="page-header" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div className="page-title">Expenses Ledger</div>
          <div className="page-subtitle">Track, budget, and project your personal and family recurring expenditures.</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Financial Year</label>
            <select 
              value={selectedExpenseFY} 
              onChange={e => setSelectedExpenseFY(e.target.value)}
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
        <StatCard label="Planned Expense Total" value={fmtINR(plannedExpenseTotal)} borderLeftColor="var(--accent)" />
        <StatCard label="Actual Expense Total" value={fmtINR(actualExpenseTotal)} borderLeftColor="var(--info)" />
      </div>

      {/* Interactive Frequency Filter Pills */}
      <FilterChips 
        selected={expenseFilterFreq}
        onChange={setExpenseFilterFreq}
        options={[
          { id: 'all', label: 'All Expenses' },
          { id: 'Monthly', label: 'Monthly' },
          { id: 'Quarterly', label: 'Quarterly' },
          { id: 'Half-Yearly', label: 'Half-Yearly' },
          { id: 'Yearly', label: 'Yearly' }
        ]}
        style={{ marginBottom: '16px' }}
      />

      {/* Segmented View Toggler and Add Expense Row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <ViewToggler 
          currentMode={expenseViewMode}
          onChange={setExpenseViewMode}
          options={[
            { id: 'card', label: 'Card View', icon: '🎴' },
            { id: 'list', label: 'List View', icon: '📋' },
            { id: 'grid', label: 'Grid View', icon: '🌐' }
          ]}
        />

        <button className="btn btn-primary" onClick={() => onOpenAddModal('expense')}>
          + Add Expense
        </button>
      </div>

      {/* Empty State */}
      {filteredExpenses.length === 0 ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '64px 32px',
          background: 'var(--surface)',
          borderRadius: '12px',
          border: '1px solid var(--border)',
          boxShadow: 'var(--shadow-sm)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>💸</div>
          <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text2)', marginBottom: '4px' }}>No expenses planned yet</div>
          <div style={{ fontSize: '13px', color: 'var(--text3)', marginBottom: '20px' }}>No expenses planned for {selectedExpenseFY} matching current filters.</div>
          <button className="btn btn-primary" onClick={() => onOpenAddModal('expense')}>
            + Add Expense
          </button>
        </div>
      ) : (
        <>
          {/* --- CARD VIEW RENDERING --- */}
          {expenseViewMode === 'card' && (
            <div className="bank-card-grid" style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {filteredExpenses.map(exp => {
              return (
                <ExpenseCard
                  key={exp.id}
                  expense={exp}
                  onEdit={() => onOpenAddModal('expense', exp)}
                  onDelete={() => deleteRecord('expense', exp.id)}
                />
              );
              })}
            </div>
          )}

          {/* --- LIST VIEW RENDERING --- */}
          {expenseViewMode === 'list' && (
            <div className="table-wrap" style={{ marginTop: '16px', background: 'var(--surface)' }}>
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Frequency</th>
                    <th style={{ textAlign: 'right' }}>Planned (₹)</th>
                    <th style={{ textAlign: 'right' }}>Planned Ann (₹)</th>
                    <th style={{ textAlign: 'right' }}>Actual (₹)</th>
                    <th style={{ textAlign: 'right' }}>Actual Ann (₹)</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map(exp => (
                    <tr key={exp.id}>
                      <td>
                        <span style={{
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontSize: '11px',
                          fontWeight: '600',
                          background: 'var(--accent-light)',
                          color: 'var(--accent)',
                          display: 'inline-block'
                        }}>
                          {exp.category}
                        </span>
                      </td>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>
                        {exp.description}
                        {exp.notes && <div style={{ fontSize: '11.5px', fontWeight: 'normal', color: 'var(--text3)', marginTop: '2px' }}>{exp.notes}</div>}
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>{exp.frequency}</td>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)', textAlign: 'right' }}>
                        {fmtINR(exp.amount)}
                      </td>
                      <td style={{ fontWeight: '600', color: 'var(--accent)', textAlign: 'right' }}>
                        {fmtINR(exp.annualAmount)}
                      </td>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)', textAlign: 'right' }}>
                        {fmtINR(exp.actualAmount || 0)}
                      </td>
                      <td style={{ fontWeight: '600', color: 'var(--info)', textAlign: 'right' }}>
                        {fmtINR(exp.annualActualAmount || 0)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button
                            onClick={() => onOpenAddModal('expense', exp)}
                            title="Edit Expense"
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
                            onClick={() => deleteRecord('expense', exp.id)}
                            title="Delete Expense"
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
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
