import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';

export default function Planning() {
  const { 
    activePage, 
    setActivePage, 
    records, 
    addRecord, 
    deleteRecord,
    updateConfigObject 
  } = useContext(AppContext);

  // Forms and Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'nominee'
  const [nomineeForm, setNomineeForm] = useState({ assetType: 'bank', assetName: '', nomineeName: '', relation: 'Spouse', share: '100', status: 'Completed' });

  // Custom states for Simulators
  // 1. Emergency Fund Adjuster
  const [emExpenses, setEmExpenses] = useState(records.emergency?.expenses || 60000);
  const [emMonths, setEmMonths] = useState(records.emergency?.months || 6);
  const [emLiquid, setEmLiquid] = useState(records.emergency?.liquid || 350000);

  // 2. Loan Prepayment
  const [prepaySelectedLoan, setPrepaySelectedLoan] = useState('');
  const [prepayLump, setPrepayLump] = useState(100000);
  const [prepayMonthlyExtra, setPrepayMonthlyExtra] = useState(5000);

  // 3. Scenario Simulator
  const [scenPrincipal, setScenPrincipal] = useState(1000000);
  const [scenSIP, setScenSIP] = useState(15000);
  const [scenRate, setScenRate] = useState(12);
  const [scenHorizon, setScenHorizon] = useState(15);

  // 4. Retirement Planner (Dual Phase)
  const [retCurrentAge, setRetCurrentAge] = useState(30);
  const [retAge, setRetAge] = useState(55);
  const [retLife, setRetLife] = useState(85);
  const [retMonthlyExp, setRetMonthlyExp] = useState(70000);
  const [retInflation, setRetInflation] = useState(6);
  const [retPreReturn, setRetPreReturn] = useState(12);
  const [retPostReturn, setRetPostReturn] = useState(8);

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  // --- SAVE EMER PROCEDURES ---
  const handleSaveEmergency = (e) => {
    e.preventDefault();
    updateConfigObject('emergency', {
      expenses: parseFloat(emExpenses),
      months: parseInt(emMonths),
      liquid: parseFloat(emLiquid)
    });
  };

  const handleNomineeSubmit = (e) => {
    e.preventDefault();
    addRecord('nominees', {
      ...nomineeForm,
      share: parseInt(nomineeForm.share) || 100
    });
    setNomineeForm({ assetType: 'bank', assetName: '', nomineeName: '', relation: 'Spouse', share: '100', status: 'Completed' });
    handleCloseModal();
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setModalType('');
  };

  // --- DUAL-PHASE RETIREMENT CALCULATOR ---
  const calculateRetirement = () => {
    const yearsToRetire = retAge - retCurrentAge;
    const yearsInRetirement = retLife - retAge;
    
    if (yearsToRetire <= 0 || yearsInRetirement <= 0) {
      return { infExpenses: 0, requiredCorpus: 0, requiredSIP: 0 };
    }

    // Future expenses at retirement age
    const infExpenses = retMonthlyExp * Math.pow(1 + retInflation / 100, yearsToRetire);
    const annualWithdrawal = infExpenses * 12;

    // Capital preservation / inflation-adjusted withdrawal calculation
    const realPostRate = (1 + retPostReturn / 100) / (1 + retInflation / 100) - 1;
    
    // Present value of annuity due (withdrawal in advance)
    let requiredCorpus = 0;
    for (let i = 0; i < yearsInRetirement; i++) {
      requiredCorpus += annualWithdrawal * Math.pow(1 + retInflation / 100, i) / Math.pow(1 + retPostReturn / 100, i);
    }

    // Pre-retirement SIP required to accumulate requiredCorpus
    const r = retPreReturn / 100 / 12;
    const n = yearsToRetire * 12;
    const requiredSIP = requiredCorpus / (((Math.pow(1 + r, n) - 1) / r) * (1 + r));

    return { infExpenses, requiredCorpus, requiredSIP };
  };

  const retData = calculateRetirement();

  // --- BUCKET STRATEGY CALCULATION ---
  // Bucket 1: Liquid cash cover for 3 years of retirement
  // Bucket 2: Medium debt cover for 7 years adjusted for inflation
  // Bucket 3: Equity growth for remainder
  const bucket1 = retData.infExpenses * 12 * 3;
  const bucket2 = retData.infExpenses * 12 * 7 * Math.pow(1 + retInflation/100, 3);
  const bucket3 = Math.max(0, retData.requiredCorpus - (bucket1 + bucket2));

  // --- COAST FIRE CALCULATION ---
  const coastFIRECorpus = retData.requiredCorpus;
  const yearsToRetire = retAge - retCurrentAge;
  const expectedReturn = retPreReturn / 100;
  const coastFIRENumber = coastFIRECorpus / Math.pow(1 + expectedReturn, Math.max(0, yearsToRetire));

  // --- LOAN PREPAYMENT SIMULATION ---
  const selectedLoan = (records.liabilities || []).find(l => l.id === prepaySelectedLoan) || records.liabilities?.[0];
  const simulateLoanPrepay = () => {
    if (!selectedLoan) return null;
    const P = selectedLoan.principal || 0;
    const emi = selectedLoan.emi || 0;
    const r = (selectedLoan.rate || 8) / 100 / 12;
    const paidMonths = selectedLoan.paidMonths || 0;
    
    // Remaining balance
    const currentBal = Math.max(0, P - (emi * paidMonths * 0.4));
    
    // standard tenure remaining
    let standardBal = currentBal;
    let standardMonths = 0;
    while (standardBal > 0 && standardMonths < 360) {
      const interest = standardBal * r;
      const principalPaid = emi - interest;
      if (principalPaid <= 0) break;
      standardBal = Math.max(0, standardBal - principalPaid);
      standardMonths++;
    }

    // prepaid tenure remaining
    let prepaidBal = currentBal - prepayLump;
    let prepaidMonths = 0;
    while (prepaidBal > 0 && prepaidMonths < 360) {
      const interest = prepaidBal * r;
      const principalPaid = (emi + parseFloat(prepayMonthlyExtra)) - interest;
      if (principalPaid <= 0) break;
      prepaidBal = Math.max(0, prepaidBal - principalPaid);
      prepaidMonths++;
    }

    const monthsSaved = Math.max(0, standardMonths - prepaidMonths);
    const totalPaymentsStandard = emi * standardMonths;
    const totalPaymentsPrepaid = emi * prepaidMonths + parseFloat(prepayLump) + (parseFloat(prepayMonthlyExtra) * prepaidMonths);
    const totalSavings = Math.max(0, totalPaymentsStandard - totalPaymentsPrepaid);

    return { standardMonths, prepaidMonths, monthsSaved, totalSavings };
  };

  const prepayResults = simulateLoanPrepay();

  // --- 50/30/20 BUDGET CALCS ---
  const totalIncome = (records.income || []).reduce((sum, inc) => {
    const amt = inc.amount || 0;
    if (inc.freq === 'monthly') return sum + amt;
    if (inc.freq === 'quarterly') return sum + amt / 3;
    return sum + amt / 12;
  }, 0);

  const needsBudget = totalIncome * 0.5;
  const wantsBudget = totalIncome * 0.3;
  const savingsBudget = totalIncome * 0.2;

  const actualNeeds = (records.expense || []).filter(e => ['housing', 'utilities', 'emi', 'insurance'].includes(e.cat)).reduce((s, e) => s + e.amount, 0);
  const actualWants = (records.expense || []).filter(e => ['food', 'entertainment'].includes(e.cat)).reduce((s, e) => s + e.amount, 0);
  const actualSavings = (records.sip || []).reduce((s, e) => s + e.monthlyAmt, 0) + (records.income || []).reduce((s, e) => e.type === 'epf' ? s + e.amount : s, 0);

  const subtabs = [
    { id: 'budget', label: '📊 50/30/20 Budget' },
    { id: 'emergency', label: '🚨 Emergency Fund' },
    { id: 'nomination', label: '📝 Nomination & Will' },
    { id: 'loanprepay', label: '💸 Loan Prepayment' },
    { id: 'scenario', label: '🎛️ Scenario Simulator' },
    { id: 'retirement', label: '🏖️ Retirement Planner' },
    { id: 'buckets', label: '🪣 Bucket Strategy' },
    { id: 'coastfire', label: '🏄 Coast FIRE' },
    { id: 'recurring', label: '✈️ Recurring Goals' },
    { id: 'fundsuggestions', label: '📈 Asset Recs' },
    { id: 'cashflow', label: '💵 Unified Cash Flow' }
  ];

  const currentTab = subtabs.some(s => s.id === activePage) ? activePage : 'budget';

  return (
    <section className="page active">
      {/* Subpage Tabs Bar */}
      <div className="tabs-bar" style={{ marginBottom: '24px' }}>
        {subtabs.map(tab => (
          <button 
            key={tab.id} 
            className={`tab-btn ${currentTab === tab.id ? 'active' : ''}`}
            onClick={() => {
              setActivePage(tab.id);
              if (tab.id === 'loanprepay' && (records.liabilities || []).length > 0 && !prepaySelectedLoan) {
                setPrepaySelectedLoan(records.liabilities[0].id);
              }
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* --- 50/30/20 BUDGET TAB --- */}
      {currentTab === 'budget' && (
        <div className="grid-split-360">
          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>📊 50/30/20 Budgeting Rule</h3>
            <p style={{ color: 'var(--text2)', fontSize: '13px', marginBottom: '20px' }}>
              Allocate 50% of your earnings to <strong>Needs</strong> (rent, loans, utilities), 30% to <strong>Wants</strong> (lifestyle, luxury, dining), and 20% to <strong>Savings/SIPs</strong>.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', marginBottom: '6px' }}>
                  <span>Needs (Rent, Housing, EMI, Utilities)</span>
                  <span>{fmtINR(actualNeeds)} of {fmtINR(needsBudget)} ({Math.min(100, Math.round(actualNeeds/needsBudget*100)) || 0}%)</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill blue" style={{ width: `${Math.min(100, (actualNeeds/needsBudget*100))}%` }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', marginBottom: '6px' }}>
                  <span>Wants (Dining, Shopping, Movies)</span>
                  <span>{fmtINR(actualWants)} of {fmtINR(wantsBudget)} ({Math.min(100, Math.round(actualWants/wantsBudget*100)) || 0}%)</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill amber" style={{ width: `${Math.min(100, (actualWants/wantsBudget*100))}%` }} />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', marginBottom: '6px' }}>
                  <span>Savings & Investments (SIP, EPF)</span>
                  <span>{fmtINR(actualSavings)} of {fmtINR(savingsBudget)} ({Math.min(100, Math.round(actualSavings/savingsBudget*100)) || 0}%)</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill green" style={{ width: `${Math.min(100, (actualSavings/savingsBudget*100))}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>💡 Budget Optimization</h4>
            <div className="kv-list">
              <span className="k">Total Income Base</span>
              <span className="v green">{fmtINR(totalIncome)}</span>
              <span className="k">Surplus Remaining</span>
              <span className="v green">{fmtINR(totalIncome - actualNeeds - actualWants)}</span>
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text2)', marginTop: '16px', lineHeight: '1.5' }}>
              {actualNeeds > needsBudget 
                ? '⚠️ Your fixed needs exceed the recommended 50% limit. Consider evaluating premium housing rentals or debt EMIs.'
                : '✓ Excellent! Your essential expenses are well below 50% of your total earnings, freeing up surplus for compounding assets.'}
            </p>
          </div>
        </div>
      )}

      {/* --- EMERGENCY FUND TAB --- */}
      {currentTab === 'emergency' && (
        <div className="grid-split-340">
          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>🚨 Emergency Fund Planner</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
              <div className="kv-list">
                <span className="k">Monthly Essential Expense</span>
                <span className="v">{fmtINR(emExpenses)}</span>
                <span className="k">Cover Duration Target</span>
                <span className="v">{emMonths} Months</span>
                <span className="k">Total Target Buffer</span>
                <span className="v" style={{ fontWeight: 'bold' }}>{fmtINR(emExpenses * emMonths)}</span>
                <span className="k">Liquid Cash Available</span>
                <span className="v green" style={{ fontWeight: 'bold' }}>{fmtINR(emLiquid)}</span>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text3)', marginBottom: '4px' }}>
                  <span>Progress Target</span>
                  <span>{Math.min(100, Math.round(emLiquid / (emExpenses * emMonths) * 100))}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill green" 
                    style={{ width: `${Math.min(100, emLiquid / (emExpenses * emMonths) * 100)}%` }} 
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>⚙️ Adjust Emergency Target</h4>
            <form onSubmit={handleSaveEmergency}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="form-field">
                  <label>Monthly Expenses Now</label>
                  <input type="number" value={emExpenses} onChange={e => setEmExpenses(parseFloat(e.target.value) || 0)} />
                </div>
                <div className="form-field">
                  <label>Buffer Coverage Months</label>
                  <select value={emMonths} onChange={e => setEmMonths(parseInt(e.target.value) || 6)}>
                    <option value="3">3 Months (Aggressive)</option>
                    <option value="6">6 Months (Standard)</option>
                    <option value="12">12 Months (Conservative)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Liquid Cash Allocated</label>
                  <input type="number" value={emLiquid} onChange={e => setEmLiquid(parseFloat(e.target.value) || 0)} />
                </div>
                <button type="submit" className="btn btn-primary btn-full btn-sm">Update emergency limits</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- NOMINATION & ESTATEWILL --- */}
      {currentTab === 'nomination' && (
        <div>
          <div className="page-header" style={{ marginBottom: '20px' }}>
            <div>
              <h3>Nomination Register & Will Checklist</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>Define succession nominees and shares across bank accounts, mutual funds, flat deeds and physical assets.</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => handleOpenModal('nominee')}>
              ➕ Register Nominee
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Asset Category</th>
                  <th>Asset Label</th>
                  <th>Nominee Name</th>
                  <th>Relationship</th>
                  <th>Share Percent (%)</th>
                  <th>Nomination Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(records.nominees || []).length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">No nominees logged.</td>
                  </tr>
                ) : (
                  (records.nominees || []).map(nom => (
                    <tr key={nom.id}>
                      <td><span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>{nom.assetType}</span></td>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>{nom.assetName}</td>
                      <td>{nom.nomineeName}</td>
                      <td>{nom.relation}</td>
                      <td style={{ fontWeight: '700' }}>{nom.share}%</td>
                      <td>
                        <span className={`badge ${nom.status === 'Completed' ? 'badge-green' : 'badge-amber'}`}>
                          {nom.status}
                        </span>
                      </td>
                      <td>
                        <button className="icon-btn danger" onClick={() => deleteRecord('nominees', nom.id)}>🗑</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- LOAN PREPAYMENT SIMULATOR --- */}
      {currentTab === 'loanprepay' && (
        <div className="grid-split-340">
          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>💸 Loan Prepayment Optimizer</h3>
            {!selectedLoan ? (
              <div className="empty-state">
                <p>No active liability or home loan recorded. Configure liabilities in Financial Details first.</p>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '14px', marginBottom: '14px' }}>
                    <div style={{ fontSize: '16px', fontWeight: '600', color: 'var(--text-bright)' }}>{selectedLoan.name}</div>
                    <span style={{ fontSize: '12px', color: 'var(--text2)' }}>Lender: {selectedLoan.lender} | Principal: {fmtINR(selectedLoan.principal)} | Rate: {selectedLoan.rate}%</span>
                  </div>

                  {prepayResults && (
                    <div className="grid-2col" style={{ gap: '16px' }}>
                      <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
                        <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text3)' }}>Tenure Saved</div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981', marginTop: '6px' }}>{prepayResults.monthsSaved} Months</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text2)', marginTop: '4px' }}>(~ {(prepayResults.monthsSaved/12).toFixed(1)} years reduced)</div>
                      </div>

                      <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
                        <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text3)' }}>Interest Cost Saved</div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981', marginTop: '6px' }}>{fmtINR(prepayResults.totalSavings)}</div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text2)', marginTop: '4px' }}>Net saving on total payouts</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px' }}>🔧 Prepayment Parameters</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-field">
                <label>Select Loan Account</label>
                <select value={prepaySelectedLoan} onChange={e => setPrepaySelectedLoan(e.target.value)}>
                  {(records.liabilities || []).map(l => (
                    <option key={l.id} value={l.id}>{l.name} ({l.lender})</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>One-time Lump Sum Prepay (INR)</label>
                <input type="number" value={prepayLump} onChange={e => setPrepayLump(parseFloat(e.target.value) || 0)} />
              </div>

              <div className="form-field">
                <label>Additional Monthly Payout (Extra EMI)</label>
                <input type="number" value={prepayMonthlyExtra} onChange={e => setPrepayMonthlyExtra(parseFloat(e.target.value) || 0)} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- SCENARIO INVESTMENT SIMULATOR --- */}
      {currentTab === 'scenario' && (
        <div className="grid-split-340">
          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>🎛️ Scenario SIP/Lump Compounder</h3>
            
            <div className="kv-list" style={{ marginTop: '20px', marginBottom: '24px' }}>
              <span className="k">Lump sum principal</span>
              <span className="v">{fmtINR(scenPrincipal)}</span>
              <span className="k">Monthly systematic SIP</span>
              <span className="v">{fmtINR(scenSIP)} / mo</span>
              <span className="k">Assumed Return Rate</span>
              <span className="v">{scenRate}% p.a.</span>
              <span className="k">Time Duration</span>
              <span className="v">{scenHorizon} Years</span>
              <div className="kv-sep" />
              <span className="k" style={{ fontWeight: 'bold' }}>Future Accumulated Corpus</span>
              <span className="v green" style={{ fontSize: '18px', fontWeight: 'bold' }}>
                {(() => {
                  const P = parseFloat(scenPrincipal) || 0;
                  const PMT = parseFloat(scenSIP) || 0;
                  const r = parseFloat(scenRate) / 100 / 12;
                  const n = parseFloat(scenHorizon) * 12;
                  
                  const lumpFuture = P * Math.pow(1 + r * 12, parseFloat(scenHorizon)); // approx standard compound
                  const sipFuture = r > 0 
                    ? PMT * ((Math.pow(1 + r, n) - 1) / r) * (1 + r)
                    : PMT * n;
                  
                  return fmtINR(lumpFuture + sipFuture);
                })()}
              </span>
            </div>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px' }}>🔧 Simulation Sliders</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-field">
                <label>Lump Sum Investment (INR)</label>
                <input type="number" step="50000" value={scenPrincipal} onChange={e => setScenPrincipal(parseFloat(e.target.value) || 0)} />
              </div>

              <div className="form-field">
                <label>Monthly Contribution SIP</label>
                <input type="number" step="5000" value={scenSIP} onChange={e => setScenSIP(parseFloat(e.target.value) || 0)} />
              </div>

              <div className="form-field">
                <label>Expected Annual Return (%)</label>
                <input type="range" min="4" max="24" step="0.5" value={scenRate} onChange={e => setScenRate(parseFloat(e.target.value) || 12)} style={{ accentColor: 'var(--accent)' }} />
                <div style={{ textAlign: 'right', fontSize: '11px', fontWeight: '600' }}>{scenRate}%</div>
              </div>

              <div className="form-field">
                <label>Horizon Duration (Years)</label>
                <input type="range" min="1" max="40" value={scenHorizon} onChange={e => setScenHorizon(parseInt(e.target.value) || 10)} style={{ accentColor: 'var(--accent)' }} />
                <div style={{ textAlign: 'right', fontSize: '11px', fontWeight: '600' }}>{scenHorizon} years</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- DUAL-PHASE RETIREMENT PLANNER --- */}
      {currentTab === 'retirement' && (
        <div className="grid-split-340">
          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>🏖️ Dual-Phase Retirement Planner</h3>
            <div className="kv-list" style={{ marginTop: '20px' }}>
              <span className="k">Phase 1: Accumulation Horizon</span>
              <span className="v">{retAge - retCurrentAge} Years</span>
              <span className="k">Phase 2: Retirement Duration</span>
              <span className="v">{retLife - retAge} Years</span>
              <span className="k">Monthly Expense (Inflation adjusted)</span>
              <span className="v red" style={{ fontWeight: '600' }}>{fmtINR(retData.infExpenses)} / mo</span>
              <div className="kv-sep" />
              <span className="k" style={{ fontWeight: 'bold' }}>Target Corpus Required</span>
              <span className="v green" style={{ fontSize: '16px', fontWeight: 'bold' }}>{fmtINR(retData.requiredCorpus)}</span>
              <span className="k">Recommended Monthly SIP</span>
              <span className="v green" style={{ fontSize: '16px', fontWeight: 'bold' }}>{fmtINR(retData.requiredSIP)} / mo</span>
            </div>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px' }}>🔧 Retirement Parameters</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div className="form-row">
                <div className="form-field">
                  <label>Current Age</label>
                  <input type="number" value={retCurrentAge} onChange={e => setRetCurrentAge(parseInt(e.target.value) || 30)} />
                </div>
                <div className="form-field">
                  <label>Retire Age</label>
                  <input type="number" value={retAge} onChange={e => setRetAge(parseInt(e.target.value) || 55)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-field">
                  <label>Life Expectancy</label>
                  <input type="number" value={retLife} onChange={e => setRetLife(parseInt(e.target.value) || 85)} />
                </div>
                <div className="form-field">
                  <label>Current Expenses</label>
                  <input type="number" value={retMonthlyExp} onChange={e => setRetMonthlyExp(parseFloat(e.target.value) || 60000)} />
                </div>
              </div>
              <div className="form-row-3">
                <div className="form-field">
                  <label>Inflation (%)</label>
                  <input type="number" value={retInflation} onChange={e => setRetInflation(parseFloat(e.target.value) || 6)} />
                </div>
                <div className="form-field">
                  <label>Pre-Ret Return</label>
                  <input type="number" value={retPreReturn} onChange={e => setRetPreReturn(parseFloat(e.target.value) || 12)} />
                </div>
                <div className="form-field">
                  <label>Post-Ret Return</label>
                  <input type="number" value={retPostReturn} onChange={e => setRetPostReturn(parseFloat(e.target.value) || 8)} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- BUCKET STRATEGY TAB --- */}
      {currentTab === 'buckets' && (
        <div>
          <div className="page-header" style={{ marginBottom: '20px' }}>
            <div>
              <h3>3-Bucket Allocation Strategy</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>A post-retirement framework ensuring liquid cover, mid-term debt returns, and growth equities compounding.</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div className="card" style={{ borderLeft: '4px solid #3b82f6' }}>
              <span className="badge badge-blue" style={{ marginBottom: '12px' }}>Bucket 1: Liquid Cash</span>
              <h4 style={{ fontSize: '15px', fontWeight: '600' }}>3-Year Cash Buffer</h4>
              <p style={{ fontSize: '12.5px', color: 'var(--text2)', margin: '8px 0 16px' }}>Kept in Savings, FDs, and ultra-short liquid debt funds. Completely secure from market dynamics.</p>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--text-bright)' }}>{fmtINR(bucket1)}</div>
            </div>

            <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
              <span className="badge badge-amber" style={{ marginBottom: '12px' }}>Bucket 2: Medium Debt</span>
              <h4 style={{ fontSize: '15px', fontWeight: '600' }}>7-Year Income Flow</h4>
              <p style={{ fontSize: '12.5px', color: 'var(--text2)', margin: '8px 0 16px' }}>Locked in Corporate Bonds, NPS Tier II, Sovereign Gold, and hybrid models. Offsets medium term inflation.</p>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--text-bright)' }}>{fmtINR(bucket2)}</div>
            </div>

            <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
              <span className="badge badge-green" style={{ marginBottom: '12px' }}>Bucket 3: Growth Equity</span>
              <h4 style={{ fontSize: '15px', fontWeight: '600' }}>Growth & Compounding</h4>
              <p style={{ fontSize: '12.5px', color: 'var(--text2)', margin: '8px 0 16px' }}>Aggressive equity mutual funds and blue-chip stocks. Sustains retirement corpus over 10+ years timeline.</p>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--text-bright)' }}>{fmtINR(bucket3)}</div>
            </div>
          </div>
        </div>
      )}

      {/* --- COAST FIRE TAB --- */}
      {currentTab === 'coastfire' && (
        <div className="grid-split-340">
          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>🏄 Coast FIRE Calculator</h3>
            <p style={{ color: 'var(--text2)', fontSize: '13px', marginBottom: '20px' }}>
              Coast FIRE means your active accumulated investments are already large enough that, without adding any extra penny, they will compound to reach your retirement corpus by retirement age.
            </p>

            <div className="kv-list">
              <span className="k">Target Retirement Corpus</span>
              <span className="v">{fmtINR(coastFIRECorpus)}</span>
              <span className="k">Years left to compound</span>
              <span className="v">{yearsToRetire} years</span>
              <span className="k">Expected Return Rate</span>
              <span className="v">{retPreReturn}%</span>
              <div className="kv-sep" />
              <span className="k" style={{ fontWeight: 'bold' }}>Coast FIRE Milestone Number</span>
              <span className="v green" style={{ fontSize: '18px', fontWeight: 'bold' }}>{fmtINR(coastFIRENumber)}</span>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '8px', marginTop: '20px', fontSize: '13px', lineHeight: '1.5' }}>
              <strong>Current Wealth Holdings:</strong> {(records.investments || []).reduce((s,i) => s+i.value, 0) >= coastFIRENumber 
                ? '🎉 Congratulations! Your active holding exceeds your Coast FIRE number. You are technically Coast FIRE and only need to earn enough to pay active living costs!'
                : ' Keep compounding! You need another ' + fmtINR(Math.max(0, coastFIRENumber - (records.investments || []).reduce((s,i) => s+i.value, 0))) + ' in wealth assets to achieve your Coast FIRE milestone.'}
            </div>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>💡 Coast FIRE Strategy</h4>
            <p style={{ fontSize: '12.5px', color: 'var(--text2)', lineHeight: '1.6' }}>
              Once you hit your Coast FIRE number, you can literally choose to switch careers, work part-time, or stop actively investing further savings, as your core nest egg compounds completely on autopilot.
            </p>
          </div>
        </div>
      )}

      {/* --- RECURRING GOALS --- */}
      {currentTab === 'recurring' && (
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>✈️ Short-Term Recurring Goals</h3>
          <p style={{ color: 'var(--text2)', fontSize: '13px', marginBottom: '20px' }}>Plan for recurrent family luxury upgrades (e.g. Annual Family Vacations, SUV upgrade every 5 years, Gadgets refresh).</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-bright)' }}>✈️ Annual Family Vacation</h4>
              <p style={{ fontSize: '12.5px', color: 'var(--text2)', margin: '6px 0 12px' }}>Target: <strong>₹5,00,000 every 12 months</strong></p>
              <div className="kv-list" style={{ fontSize: '12px' }}>
                <span className="k">Target SIP</span>
                <span className="v green">₹40,000 / mo</span>
              </div>
            </div>

            <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-bright)' }}>🚗 Luxury SUV Upgrade</h4>
              <p style={{ fontSize: '12.5px', color: 'var(--text2)', margin: '6px 0 12px' }}>Target: <strong>₹25,00,000 every 5 years</strong></p>
              <div className="kv-list" style={{ fontSize: '12px' }}>
                <span className="k">Target SIP</span>
                <span className="v green">₹30,000 / mo</span>
              </div>
            </div>

            <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
              <h4 style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-bright)' }}>💻 Tech / Gadgets Refresh</h4>
              <p style={{ fontSize: '12.5px', color: 'var(--text2)', margin: '6px 0 12px' }}>Target: <strong>₹1,50,000 every 2 years</strong></p>
              <div className="kv-list" style={{ fontSize: '12px' }}>
                <span className="k">Target SIP</span>
                <span className="v green">₹6,000 / mo</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ASSET RECOMMENDATIONS --- */}
      {currentTab === 'fundsuggestions' && (
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px' }}>📈 Asset Category Recommendations</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
              <span className="badge badge-green" style={{ marginBottom: '8px' }}>Aggressive Long-Term (10+ Years)</span>
              <p style={{ fontSize: '13.5px', color: 'var(--text-bright)', fontWeight: '500' }}>Large Cap, Mid Cap & Flexi Cap Equity Mutual Funds</p>
              <p style={{ fontSize: '12.5px', color: 'var(--text2)', marginTop: '4px' }}>
                Highly recommended for retirement targets. Focus on broad-market Nifty 50 Index funds and low-expense actively managed Flexi caps.
              </p>
            </div>

            <div style={{ border: '1px solid var(--border)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
              <span className="badge badge-blue" style={{ marginBottom: '8px' }}>Conservative Mid-Term (3-7 Years)</span>
              <p style={{ fontSize: '13.5px', color: 'var(--text-bright)', fontWeight: '500' }}>Arbitrage Funds, Sovereign Gold Bonds & Multi-Asset Allocators</p>
              <p style={{ fontSize: '12.5px', color: 'var(--text2)', marginTop: '4px' }}>
                Perfect for recurring intermediate targets like child education, vacation budgets, and home renovations. Secures capital while beating inflation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* --- UNIFIED CASH FLOW --- */}
      {currentTab === 'cashflow' && (
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>💵 Monthly Cash Flow Model</h3>
          <p style={{ color: 'var(--text2)', fontSize: '13.5px', marginBottom: '20px' }}>Unified income inflows, systematic SIPs, essential needs outlays, and leisure expenditures.</p>
          
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount Inflow</th>
                  <th>Amount Outflow</th>
                </tr>
              </thead>
              <tbody>
                {(records.income || []).map(inc => (
                  <tr key={inc.id}>
                    <td style={{ color: '#10b981', fontWeight: '500' }}>INFLOW</td>
                    <td style={{ fontWeight: '600' }}>{inc.source} ({inc.freq})</td>
                    <td style={{ color: '#10b981', fontWeight: '600' }}>{fmtINR(inc.freq === 'monthly' ? inc.amount : inc.freq === 'quarterly' ? inc.amount/3 : inc.amount/12)}</td>
                    <td>—</td>
                  </tr>
                ))}
                {(records.expense || []).map(exp => (
                  <tr key={exp.id}>
                    <td style={{ color: 'var(--danger)', fontWeight: '500' }}>OUTFLOW (Expense)</td>
                    <td>{exp.source}</td>
                    <td>—</td>
                    <td style={{ color: 'var(--danger)', fontWeight: '600' }}>{fmtINR(exp.amount)}</td>
                  </tr>
                ))}
                {(records.sip || []).map(sip => (
                  <tr key={sip.id}>
                    <td style={{ color: 'var(--danger)', fontWeight: '500' }}>OUTFLOW (Investment)</td>
                    <td>{sip.name}</td>
                    <td>—</td>
                    <td style={{ color: 'var(--danger)', fontWeight: '600' }}>{fmtINR(sip.monthlyAmt)}</td>
                  </tr>
                ))}
                <tr style={{ background: 'var(--accent-light)', fontWeight: 'bold', fontSize: '14px' }}>
                  <td>NET MONTHLY SURPLUS</td>
                  <td>Unallocated Cash Reserves</td>
                  <td style={{ color: '#34d399' }} colSpan="2">
                    {fmtINR(
                      (records.income || []).reduce((s,i) => s + (i.freq==='monthly' ? i.amount : i.freq==='quarterly'?i.amount/3 : i.amount/12), 0) -
                      (records.expense || []).reduce((s,e) => s + e.amount, 0) -
                      (records.sip || []).reduce((s,sip) => s + sip.monthlyAmt, 0)
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- ADD DRAWER MODALS --- */}
      {showAddModal && (
        <div className="modal-overlay open">
          <div className="modal-box">
            <div className="modal-hdr">
              <h3>Register Nominee Record</h3>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>
            <form onSubmit={handleNomineeSubmit}>
              <div className="modal-body">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="form-row">
                    <div className="form-field">
                      <label>Asset Category <span className="req">*</span></label>
                      <select value={nomineeForm.assetType} onChange={e => setNomineeForm({...nomineeForm, assetType: e.target.value})}>
                        <option value="bank">Bank Account</option>
                        <option value="mutual_funds">Mutual Funds</option>
                        <option value="real_estate">Real Estate Property</option>
                        <option value="gold">Gold / SGB</option>
                        <option value="insurance">Insurance Policy</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Asset Title/Detail <span className="req">*</span></label>
                      <input type="text" value={nomineeForm.assetName} onChange={e => setNomineeForm({...nomineeForm, assetName: e.target.value})} placeholder="e.g. HDFC Salary Account" required />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-field">
                      <label>Nominee Name <span className="req">*</span></label>
                      <input type="text" value={nomineeForm.nomineeName} onChange={e => setNomineeForm({...nomineeForm, nomineeName: e.target.value})} placeholder="e.g. Jayshri Kolhe" required />
                    </div>
                    <div className="form-field">
                      <label>Relationship <span className="req">*</span></label>
                      <select value={nomineeForm.relation} onChange={e => setNomineeForm({...nomineeForm, relation: e.target.value})}>
                        <option value="Spouse">Spouse</option>
                        <option value="Daughter">Daughter</option>
                        <option value="Son">Son</option>
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-field">
                      <label>Nominee Share (%) <span className="req">*</span></label>
                      <input type="number" value={nomineeForm.share} onChange={e => setNomineeForm({...nomineeForm, share: e.target.value})} placeholder="e.g. 100" max="100" min="1" required />
                    </div>
                    <div className="form-field">
                      <label>Status <span className="req">*</span></label>
                      <select value={nomineeForm.status} onChange={e => setNomineeForm({...nomineeForm, status: e.target.value})}>
                        <option value="Completed">Completed & Signed</option>
                        <option value="In Progress">In Progress (Pending bank)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Nominee</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
