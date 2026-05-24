import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';

export default function Taxation() {
  const { 
    activePage, 
    setActivePage, 
    records, 
    addRecord, 
    deleteRecord 
  } = useContext(AppContext);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'tds', 'cg'

  const [tdsForm, setTdsForm] = useState({ deductor: '', tan: '', incType: 'salary', amt: '', yourAmt: '', ay: '2026-27' });
  const [cgForm, setCgForm] = useState({ asset: '', type: 'equity', buyDate: '', sellDate: '', cost: '', sale: '' });

  // Custom calculator states
  const [calcSalary, setCalcSalary] = useState(() => {
    return (records.income || []).reduce((sum, inc) => {
      const amt = inc.amount || 0;
      if (inc.freq === 'monthly') return sum + amt * 12;
      if (inc.freq === 'quarterly') return sum + amt * 4;
      return sum + amt;
    }, 0);
  });
  
  const [calc80C, setCalc80C] = useState(150000);
  const [calc80D, setCalc80D] = useState(25000);
  const [calcNps, setCalcNps] = useState(50000);
  const [calcHomeLoan, setCalcHomeLoan] = useState(() => {
    return (records.liabilities || [])
      .filter(l => l.type === 'home_loan')
      .reduce((sum, l) => sum + (l.emi * 12 * 0.6), 0); // ~60% of EMI as interest
  });
  const [calcHRA, setCalcHRA] = useState(0);

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  // --- TAX CALCULATION LOGIC ---
  const calculateNewRegime = (salary) => {
    const standardDeduction = 75000;
    const taxable = Math.max(0, salary - standardDeduction);
    
    // In FY 2025-26, under New Regime, if taxable income <= 12,00,000, tax is NIL due to 87A rebate!
    if (taxable <= 1200000) {
      return { taxable, baseTax: 0, rebate: 0, cess: 0, total: 0 };
    }

    let tax = 0;
    let rem = taxable;
    // Slabs:
    // Up to 4L: 0%
    // 4L - 8L: 5%
    // 8L - 12L: 10%
    // 12L - 16L: 15%
    // 16L - 20L: 20%
    // 20L - 24L: 25%
    // Above 24L: 30%
    const slabs = [
      { limit: 400000, rate: 0 },
      { limit: 400000, rate: 0.05 },
      { limit: 400000, rate: 0.10 },
      { limit: 400000, rate: 0.15 },
      { limit: 400000, rate: 0.20 },
      { limit: 400000, rate: 0.25 },
      { limit: Infinity, rate: 0.30 }
    ];

    for (const slab of slabs) {
      if (rem <= 0) break;
      const chunk = Math.min(rem, slab.limit);
      tax += chunk * slab.rate;
      rem -= chunk;
    }

    const cess = Math.round(tax * 0.04);
    const total = tax + cess;
    return { taxable, baseTax: tax, rebate: 0, cess, total };
  };

  const calculateOldRegime = (salary, d80C, d80D, dNps, dHome, dHra) => {
    const standardDeduction = 50000;
    const totalDeductions = standardDeduction + Math.min(150000, d80C) + Math.min(50000, d80D) + Math.min(50000, dNps) + Math.min(200000, dHome) + dHra;
    const taxable = Math.max(0, salary - totalDeductions);

    if (taxable <= 500000) {
      return { taxable, baseTax: 0, rebate: 0, cess: 0, total: 0 };
    }

    let tax = 0;
    // Slabs:
    // Up to 2.5L: 0%
    // 2.5L - 5L: 5%
    // 5L - 10L: 20%
    // Above 10L: 30%
    if (taxable <= 250000) {
      tax = 0;
    } else if (taxable <= 500000) {
      tax = (taxable - 250000) * 0.05;
    } else if (taxable <= 1000000) {
      tax = 12500 + (taxable - 500000) * 0.20;
    } else {
      tax = 112500 + (taxable - 1000000) * 0.30;
    }

    const cess = Math.round(tax * 0.04);
    const total = tax + cess;
    return { taxable, baseTax: tax, rebate: 0, cess, total };
  };

  const newReg = calculateNewRegime(calcSalary);
  const oldReg = calculateOldRegime(calcSalary, calc80C, calc80D, calcNps, calcHomeLoan, calcHRA);

  const winner = newReg.total <= oldReg.total ? 'new' : 'old';

  const handleOpenModal = (type) => {
    setModalType(type);
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setModalType('');
  };

  const handleTdsSubmit = (e) => {
    e.preventDefault();
    addRecord('tds26as', {
      ...tdsForm,
      amt: parseFloat(tdsForm.amt) || 0,
      yourAmt: parseFloat(tdsForm.yourAmt) || 0,
      mismatch: parseFloat(tdsForm.amt) !== parseFloat(tdsForm.yourAmt)
    });
    setTdsForm({ deductor: '', tan: '', incType: 'salary', amt: '', yourAmt: '', ay: '2026-27' });
    handleCloseModal();
  };

  const handleCgSubmit = (e) => {
    e.preventDefault();
    const cost = parseFloat(cgForm.cost) || 0;
    const sale = parseFloat(cgForm.sale) || 0;
    const gain = sale - cost;

    let taxType = 'STCG (Slab Rate)';
    let taxAmt = 0;

    if (cgForm.type === 'equity') {
      const isLtcg = (new Date(cgForm.sellDate) - new Date(cgForm.buyDate)) > (365 * 24 * 60 * 60 * 1000);
      if (isLtcg) {
        taxType = 'LTCG @10%';
        // Simple LTCG over 1.25L threshold
        taxAmt = Math.max(0, gain - 125000) * 0.10;
      } else {
        taxType = 'STCG @20%';
        taxAmt = Math.max(0, gain) * 0.20;
      }
    } else {
      // Debt / Gold
      const isLtcg = (new Date(cgForm.sellDate) - new Date(cgForm.buyDate)) > (3 * 365 * 24 * 60 * 60 * 1000);
      if (isLtcg) {
        taxType = 'LTCG @20% (With Indexation)';
        taxAmt = Math.max(0, gain) * 0.20; // Indexation logic mock
      } else {
        taxType = 'STCG (Slab Rate)';
        taxAmt = Math.max(0, gain) * 0.30; // Slab mockup
      }
    }

    addRecord('cg', {
      ...cgForm,
      cost,
      sale,
      gain,
      taxType,
      taxAmt
    });
    setCgForm({ asset: '', type: 'equity', buyDate: '', sellDate: '', cost: '', sale: '' });
    handleCloseModal();
  };

  const subtabs = [
    { id: 'taxregime', label: '⚖️ Side-by-Side Slabs' },
    { id: 'taxcalc', label: '🎛️ Calculator & Slabs' },
    { id: 'advancetax', label: '📅 Advance Tax Quarters' },
    { id: 'savetax', label: '💡 Save Tax Tips' },
    { id: 'form26as', label: '📂 Form 26AS Matching' },
    { id: 'cg', label: '💰 Capital Gains' }
  ];

  const currentSub = subtabs.some(s => s.id === activePage) ? activePage : 'taxregime';

  return (
    <section className="page active">
      {/* Subpage Tabs Bar */}
      <div className="tabs-bar" style={{ marginBottom: '24px' }}>
        {subtabs.map(tab => (
          <button 
            key={tab.id} 
            className={`tab-btn ${currentSub === tab.id ? 'active' : ''}`}
            onClick={() => setActivePage(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* --- SIDE-BY-SIDE REGIME SELECTOR --- */}
      {currentSub === 'taxregime' && (
        <div>
          <div className="page-header" style={{ marginBottom: '20px' }}>
            <div>
              <h3>Regime Decision Portal (FY 2025-26)</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>Compare tax liabilities across Old and New slab structures with real-time optimization suggestion.</p>
            </div>
          </div>

          <div className="grid-split-340">
            {/* Slabs cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="regime-grid">
                <div className={`regime-card ${winner === 'new' ? 'winner' : ''}`}>
                  <div className="regime-label">
                    <span>Option A</span>
                    {winner === 'new' && <span className="winner-badge">Optimal Choice</span>}
                  </div>
                  <div className="regime-name">New Tax Regime</div>
                  <div className="kv-list">
                    <span className="k">Gross Taxable Salary</span>
                    <span className="v">{fmtINR(calcSalary)}</span>
                    <span className="k">Standard Deduction</span>
                    <span className="v">− {fmtINR(75000)}</span>
                    <span className="k">Section Deductions (80C, etc.)</span>
                    <span className="v">N/A</span>
                    <div className="kv-sep" />
                    <span className="k" style={{ fontWeight: '600' }}>Estimated Tax Liability</span>
                    <span className="v green" style={{ fontSize: '15px', fontWeight: 'bold' }}>{fmtINR(newReg.total)}</span>
                  </div>
                </div>

                <div className={`regime-card ${winner === 'old' ? 'winner' : ''}`}>
                  <div className="regime-label">
                    <span>Option B</span>
                    {winner === 'old' && <span className="winner-badge">Optimal Choice</span>}
                  </div>
                  <div className="regime-name">Old Tax Regime</div>
                  <div className="kv-list">
                    <span className="k">Gross Taxable Salary</span>
                    <span className="v">{fmtINR(calcSalary)}</span>
                    <span className="k">Standard Deduction</span>
                    <span className="v">− {fmtINR(50000)}</span>
                    <span className="k">Applied Section Deductions</span>
                    <span className="v">− {fmtINR(calc80C + calc80D + calcNps + calcHomeLoan + calcHRA)}</span>
                    <div className="kv-sep" />
                    <span className="k" style={{ fontWeight: '600' }}>Estimated Tax Liability</span>
                    <span className="v green" style={{ fontSize: '15px', fontWeight: 'bold' }}>{fmtINR(oldReg.total)}</span>
                  </div>
                </div>
              </div>

              <div className="card">
                <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>📊 AI Optimizer Advice</h4>
                <p style={{ fontSize: '13.5px', lineHeight: '1.6' }}>
                  Based on your current logged annual income of <strong style={{ color: 'var(--text-bright)' }}>{fmtINR(calcSalary)}</strong> and deductions/interest expenses, the 
                  <span className="badge badge-green" style={{ margin: '0 6px', textTransform: 'capitalize' }}>{winner} Regime</span> 
                  will save you approximately <strong style={{ color: '#10b981' }}>{fmtINR(Math.abs(newReg.total - oldReg.total))}</strong> in taxes. 
                  {winner === 'new' ? ' Under the New Regime, standard deduction has been enhanced to ₹75,000, and standard rates have been heavily discounted.' : ' Your significant allocations to home loan interest, HRA, and Section 80C make the Old Regime highly lucrative for your profile.'}
                </p>
              </div>
            </div>

            {/* Quick adjust panel */}
            <div className="card" style={{ height: 'fit-content' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px' }}>⚙️ Quick Slab Adjuster</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-field">
                  <label>Gross Annual Income (Salary/Business)</label>
                  <input type="number" value={calcSalary} onChange={e => setCalcSalary(parseFloat(e.target.value) || 0)} />
                </div>
                <div className="form-field">
                  <label>Section 80C Deduction (EPF/ELSS/PPF)</label>
                  <input type="number" value={calc80C} onChange={e => setCalc80C(parseFloat(e.target.value) || 0)} max="150000" />
                </div>
                <div className="form-field">
                  <label>Section 80D Health Insurance</label>
                  <input type="number" value={calc80D} onChange={e => setCalc80D(parseFloat(e.target.value) || 0)} max="75000" />
                </div>
                <div className="form-field">
                  <label>Section 80CCD(1B) NPS</label>
                  <input type="number" value={calcNps} onChange={e => setCalcNps(parseFloat(e.target.value) || 0)} max="50000" />
                </div>
                <div className="form-field">
                  <label>Section 24 Home Loan Interest</label>
                  <input type="number" value={calcHomeLoan} onChange={e => setCalcHomeLoan(parseFloat(e.target.value) || 0)} max="200000" />
                </div>
                <div className="form-field">
                  <label>House Rent Allowance (HRA) Claim</label>
                  <input type="number" value={calcHRA} onChange={e => setCalcHRA(parseFloat(e.target.value) || 0)} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- DETAILED SLAB CALCULATOR --- */}
      {currentSub === 'taxcalc' && (
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>🎛️ Detailed Income Tax Calculator (FY 2025-26)</h3>
          <div className="table-wrap" style={{ marginTop: '16px' }}>
            <table>
              <thead>
                <tr>
                  <th>Calculation Parameters</th>
                  <th>New Regime Slabs</th>
                  <th>Old Regime Slabs</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Gross Income Ledger</td>
                  <td style={{ fontWeight: '600' }}>{fmtINR(calcSalary)}</td>
                  <td style={{ fontWeight: '600' }}>{fmtINR(calcSalary)}</td>
                </tr>
                <tr>
                  <td>Standard Deduction</td>
                  <td style={{ color: 'var(--danger)' }}>− {fmtINR(75000)}</td>
                  <td style={{ color: 'var(--danger)' }}>− {fmtINR(50000)}</td>
                </tr>
                <tr>
                  <td>80C Deductions</td>
                  <td>N/A</td>
                  <td style={{ color: 'var(--danger)' }}>− {fmtINR(Math.min(150000, calc80C))}</td>
                </tr>
                <tr>
                  <td>80D Health Premium</td>
                  <td>N/A</td>
                  <td style={{ color: 'var(--danger)' }}>− {fmtINR(Math.min(50000, calc80D))}</td>
                </tr>
                <tr>
                  <td>80CCD(1B) NPS Vol</td>
                  <td>N/A</td>
                  <td style={{ color: 'var(--danger)' }}>− {fmtINR(Math.min(50000, calcNps))}</td>
                </tr>
                <tr>
                  <td>Home Loan Int (Sec 24)</td>
                  <td>N/A</td>
                  <td style={{ color: 'var(--danger)' }}>− {fmtINR(Math.min(200000, calcHomeLoan))}</td>
                </tr>
                <tr>
                  <td>HRA Exemption</td>
                  <td>N/A</td>
                  <td style={{ color: 'var(--danger)' }}>− {fmtINR(calcHRA)}</td>
                </tr>
                <tr style={{ background: 'rgba(255,255,255,0.02)', fontWeight: 'bold' }}>
                  <td>Net Taxable Income</td>
                  <td style={{ color: '#10b981' }}>{fmtINR(newReg.taxable)}</td>
                  <td style={{ color: '#10b981' }}>{fmtINR(oldReg.taxable)}</td>
                </tr>
                <tr>
                  <td>Base slab tax</td>
                  <td>{fmtINR(newReg.baseTax)}</td>
                  <td>{fmtINR(oldReg.baseTax)}</td>
                </tr>
                <tr>
                  <td>Education Cess (4%)</td>
                  <td>{fmtINR(newReg.cess)}</td>
                  <td>{fmtINR(oldReg.cess)}</td>
                </tr>
                <tr style={{ background: 'var(--accent-light)', fontWeight: '700', fontSize: '15px' }}>
                  <td>FINAL PAYABLE ESTIMATE</td>
                  <td style={{ color: winner === 'new' ? '#34d399' : 'var(--text-bright)' }}>{fmtINR(newReg.total)}</td>
                  <td style={{ color: winner === 'old' ? '#34d399' : 'var(--text-bright)' }}>{fmtINR(oldReg.total)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- ADVANCE TAX QUARTERS --- */}
      {currentSub === 'advancetax' && (
        <div className="grid-split-320">
          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>📅 Advance Tax Quarters Planner</h3>
            <p style={{ color: 'var(--text2)', fontSize: '13.5px', marginBottom: '20px' }}>
              Under Section 208, if your estimated tax liability exceeds ₹10,000 p.a., you must pay advance tax in four quarters. Failure results in Interest under Sec 234B/234C.
            </p>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Quarter Inst.</th>
                    <th>Due Date</th>
                    <th>Required Cumulative</th>
                    <th>Quarter Share</th>
                    <th>Est. Payout Due</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Quarter 1</td>
                    <td>15 June</td>
                    <td>15% of Net Tax</td>
                    <td>15%</td>
                    <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>{fmtINR((newReg.total || 0) * 0.15)}</td>
                  </tr>
                  <tr>
                    <td>Quarter 2</td>
                    <td>15 September</td>
                    <td>45% of Net Tax</td>
                    <td>30%</td>
                    <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>{fmtINR((newReg.total || 0) * 0.30)}</td>
                  </tr>
                  <tr>
                    <td>Quarter 3</td>
                    <td>15 December</td>
                    <td>75% of Net Tax</td>
                    <td>30%</td>
                    <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>{fmtINR((newReg.total || 0) * 0.30)}</td>
                  </tr>
                  <tr style={{ fontWeight: 'bold' }}>
                    <td>Quarter 4</td>
                    <td>15 March</td>
                    <td>100% of Net Tax</td>
                    <td>25%</td>
                    <td style={{ fontWeight: '600', color: 'var(--danger)' }}>{fmtINR((newReg.total || 0) * 0.25)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>⚠️ Deadlines & Penalties</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div style={{ background: 'var(--danger-light)', borderLeft: '3px solid var(--danger)', padding: '10px', borderRadius: '4px' }}>
                <strong>Q4 Deadline (15 March):</strong> Pay final installment to avoid 1% per month penalty interest under 234C.
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '10px', borderRadius: '4px' }}>
                Your TDS entries matching (₹{((records.tds26as || []).reduce((s, i) => s + (i.amt || 0), 0)).toLocaleString()}) acts as credit. Only the net due tax balance needs to be paid.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- SAVE TAX ADVISORY TIPS --- */}
      {currentSub === 'savetax' && (
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px' }}>💡 Personalized Tax Savings Recommendations</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
              <span className="badge badge-green" style={{ marginBottom: '8px' }}>Section 80C Optimizer</span>
              <p style={{ fontSize: '13.5px', color: 'var(--text-bright)', fontWeight: '500' }}>Save up to ₹1,500,000 under Section 80C (Old Regime Only)</p>
              <p style={{ fontSize: '13px', color: 'var(--text2)', marginTop: '4px' }}>
                You have allocated PPF, EPF, and SIP mutual funds. We recommend ensuring full ₹1.5L allocation via ELSS Equity Tax savers which carry only a 3-year lock-in period.
              </p>
            </div>

            <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
              <span className="badge badge-blue" style={{ marginBottom: '8px' }}>Section 80D Health Cover</span>
              <p style={{ fontSize: '13.5px', color: 'var(--text-bright)', fontWeight: '500' }}>Medical floater premium tax deductions (Up to ₹50,000/year)</p>
              <p style={{ fontSize: '13px', color: 'var(--text2)', marginTop: '4px' }}>
                Claims can cover up to ₹25,000 for self/spouse/children and an additional ₹25,000/₹50,000 for senior citizen parents' healthcare policies.
              </p>
            </div>

            <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
              <span className="badge badge-amber" style={{ marginBottom: '8px' }}>Section 80CCD(1B) NPS</span>
              <p style={{ fontSize: '13.5px', color: 'var(--text-bright)', fontWeight: '500' }}>Voluntary NPS contribution tax shield (Up to ₹50,000/year)</p>
              <p style={{ fontSize: '13px', color: 'var(--text2)', marginTop: '4px' }}>
                This is an over-and-above tax exemption beyond the standard ₹1.5L Section 80C cap. Excellent option for wealth growth and retirement security.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* --- FORM 26AS MATCHING --- */}
      {currentSub === 'form26as' && (
        <div>
          <div className="page-header" style={{ marginBottom: '20px' }}>
            <div>
              <h3>Form 26AS TDS Matcher</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>Cross check your employer & bank TDS credits with actual tax records. System flags discrepancies automatically.</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => handleOpenModal('tds')}>
              ➕ Add TDS Record
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Deductor</th>
                  <th>TAN Number</th>
                  <th>Income Type</th>
                  <th>Amt Credit per 26AS</th>
                  <th>Amt Credit on books</th>
                  <th>Assess Year</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(records.tds26as || []).length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-state">No TDS lines logged.</td>
                  </tr>
                ) : (
                  (records.tds26as || []).map(tds => (
                    <tr key={tds.id}>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>{tds.deductor}</td>
                      <td style={{ fontFamily: 'monospace' }}>{tds.tan}</td>
                      <td style={{ textTransform: 'capitalize' }}>{tds.incType}</td>
                      <td style={{ fontWeight: '600' }}>{fmtINR(tds.amt)}</td>
                      <td style={{ fontWeight: '600', color: '#10b981' }}>{fmtINR(tds.yourAmt)}</td>
                      <td>{tds.ay}</td>
                      <td>
                        {tds.mismatch ? (
                          <span className="badge badge-red">⚠️ Mismatch</span>
                        ) : (
                          <span className="badge badge-green">✓ Matched</span>
                        )}
                      </td>
                      <td>
                        <button className="icon-btn danger" onClick={() => deleteRecord('tds26as', tds.id)}>🗑</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- CAPITAL GAINS CALCULATION --- */}
      {currentSub === 'cg' && (
        <div>
          <div className="page-header" style={{ marginBottom: '20px' }}>
            <div>
              <h3>Capital Gains & Equity Tax</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>Calculate STCG and LTCG taxes on equity shares, mutual funds, real estate and physical gold.</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => handleOpenModal('cg')}>
              ➕ Log Asset Sale
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Asset Traded</th>
                  <th>Asset Class</th>
                  <th>Acquisition Date</th>
                  <th>Sale Date</th>
                  <th>Cost Basis</th>
                  <th>Sale Price</th>
                  <th>Net Gains</th>
                  <th>Tax Slab Type</th>
                  <th>Est. Tax Due</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(records.cg || []).length === 0 ? (
                  <tr>
                    <td colSpan="10" className="empty-state">No capital gains recorded.</td>
                  </tr>
                ) : (
                  (records.cg || []).map(cg => (
                    <tr key={cg.id}>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>{cg.asset}</td>
                      <td style={{ textTransform: 'capitalize' }}>{cg.type}</td>
                      <td>{cg.buyDate}</td>
                      <td>{cg.sellDate}</td>
                      <td>{fmtINR(cg.cost)}</td>
                      <td>{fmtINR(cg.sale)}</td>
                      <td style={{ fontWeight: '600', color: cg.gain >= 0 ? '#10b981' : 'var(--danger)' }}>
                        {fmtINR(cg.gain)}
                      </td>
                      <td>
                        <span className={`badge ${cg.taxType.includes('LTCG') ? 'badge-green' : 'badge-amber'}`}>
                          {cg.taxType}
                        </span>
                      </td>
                      <td style={{ fontWeight: '600', color: cg.taxAmt > 0 ? 'var(--danger)' : 'var(--text2)' }}>
                        {fmtINR(cg.taxAmt)}
                      </td>
                      <td>
                        <button className="icon-btn danger" onClick={() => deleteRecord('cg', cg.id)}>🗑</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAX DRAWER MODALS --- */}
      {showAddModal && (
        <div className="modal-overlay open">
          <div className="modal-box">
            <div className="modal-hdr">
              <h3>
                {modalType === 'tds' && 'Log 26AS TDS Line'}
                {modalType === 'cg' && 'Log Capital Gain Trade'}
              </h3>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>

            {/* TDS Form */}
            {modalType === 'tds' && (
              <form onSubmit={handleTdsSubmit}>
                <div className="modal-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="form-row">
                      <div className="form-field">
                        <label>Deductor Company Name <span className="req">*</span></label>
                        <input type="text" value={tdsForm.deductor} onChange={e => setTdsForm({...tdsForm, deductor: e.target.value})} placeholder="e.g. Capgemini India" required />
                      </div>
                      <div className="form-field">
                        <label>TAN of Deductor <span className="req">*</span></label>
                        <input type="text" value={tdsForm.tan} onChange={e => setTdsForm({...tdsForm, tan: e.target.value.toUpperCase()})} placeholder="e.g. MUMB02934D" maxLength="10" required />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-field">
                        <label>TDS Credit per Form 26AS (INR) <span className="req">*</span></label>
                        <input type="number" value={tdsForm.amt} onChange={e => setTdsForm({...tdsForm, amt: e.target.value})} placeholder="e.g. 560000" required />
                      </div>
                      <div className="form-field">
                        <label>TDS Claimed in your books (INR) <span className="req">*</span></label>
                        <input type="number" value={tdsForm.yourAmt} onChange={e => setTdsForm({...tdsForm, yourAmt: e.target.value})} placeholder="e.g. 560000" required />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-field">
                        <label>Income Type <span className="req">*</span></label>
                        <select value={tdsForm.incType} onChange={e => setTdsForm({...tdsForm, incType: e.target.value})}>
                          <option value="salary">Salary Credit</option>
                          <option value="fd_interest">Fixed Deposit Interest</option>
                          <option value="rental">Real Estate Rental</option>
                          <option value="commission">Business Commission</option>
                        </select>
                      </div>
                      <div className="form-field">
                        <label>Assessment Year</label>
                        <input type="text" value={tdsForm.ay} onChange={e => setTdsForm({...tdsForm, ay: e.target.value})} placeholder="e.g. 2026-27" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Add TDS Credit</button>
                </div>
              </form>
            )}

            {/* Capital Gain Form */}
            {modalType === 'cg' && (
              <form onSubmit={handleCgSubmit}>
                <div className="modal-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="form-row">
                      <div className="form-field">
                        <label>Asset Description <span className="req">*</span></label>
                        <input type="text" value={cgForm.asset} onChange={e => setCgForm({...cgForm, asset: e.target.value})} placeholder="e.g. 100 Shares of Reliance" required />
                      </div>
                      <div className="form-field">
                        <label>Asset Category <span className="req">*</span></label>
                        <select value={cgForm.type} onChange={e => setCgForm({...cgForm, type: e.target.value})}>
                          <option value="equity">Equity Shares / Equity MFs</option>
                          <option value="gold">Physical Gold / Bonds</option>
                          <option value="real_estate">Real Estate Property</option>
                          <option value="debt">Debt Mutual Funds</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-field">
                        <label>Buy/Acquisition Date <span className="req">*</span></label>
                        <input type="date" value={cgForm.buyDate} onChange={e => setCgForm({...cgForm, buyDate: e.target.value})} required />
                      </div>
                      <div className="form-field">
                        <label>Sell/Disposal Date <span className="req">*</span></label>
                        <input type="date" value={cgForm.sellDate} onChange={e => setCgForm({...cgForm, sellDate: e.target.value})} required />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-field">
                        <label>Acquisition Cost (Cost Basis) <span className="req">*</span></label>
                        <input type="number" value={cgForm.cost} onChange={e => setCgForm({...cgForm, cost: e.target.value})} placeholder="e.g. 120000" required />
                      </div>
                      <div className="form-field">
                        <label>Sale Consideration Value <span className="req">*</span></label>
                        <input type="number" value={cgForm.sale} onChange={e => setCgForm({...cgForm, sale: e.target.value})} placeholder="e.g. 155000" required />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Add Trade Ledger</button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}
    </section>
  );
}
