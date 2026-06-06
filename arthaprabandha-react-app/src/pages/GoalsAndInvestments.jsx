import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';

export default function GoalsAndInvestments() {
  const { 
    activePage, 
    setActivePage, 
    records, 
    addRecord, 
    deleteRecord,
    updateConfigObject
  } = useContext(AppContext);

  // Modal controls
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'goal', 'investment', 'sip', 'fd'

  // Forms
  const [goalForm, setGoalForm] = useState({ name: '', target: '', horizon: '', priority: 'high', notes: '' });
  const [investForm, setInvestForm] = useState({ name: '', cat: 'equity_mf', value: '', expectedReturn: '12', notes: '' });
  const [sipForm, setSipForm] = useState({ name: '', fundCat: 'equity_mf', monthlyAmt: '', date: '', expectedReturn: '12', notes: '' });
  const [fdForm, setFdForm] = useState({ bank: '', amount: '', rate: '', tenure: '', date: '', payoutFreq: 'cumulative', nominee: '' });

  // Goal mapper local selection
  const [selectedGoalId, setSelectedGoalId] = useState('');

  // EPF / NPS State
  const [epfForm, setEpfForm] = useState({
    uan: records.epf?.uan || '',
    emp: records.epf?.emp || 0,
    employer: records.epf?.employer || 0,
    balance: records.epf?.balance || 0,
    vpf: records.epf?.vpf || 0,
    years: records.epf?.years || 0
  });

  const [npsForm, setNpsForm] = useState({
    pran: records.nps?.pran || '',
    t1: records.nps?.t1 || 0,
    t2: records.nps?.t2 || 0,
    monthly: records.nps?.monthly || 0
  });

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const handleOpenModal = (type) => {
    setModalType(type);
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setModalType('');
  };

  // Submit handlers
  const handleGoalSubmit = (e) => {
    e.preventDefault();
    addRecord('goals', {
      ...goalForm,
      target: parseFloat(goalForm.target) || 0,
      horizon: parseInt(goalForm.horizon) || 0
    });
    setGoalForm({ name: '', target: '', horizon: '', priority: 'high', notes: '' });
    handleCloseModal();
  };

  const handleInvestSubmit = (e) => {
    e.preventDefault();
    addRecord('investments', {
      ...investForm,
      value: parseFloat(investForm.value) || 0,
      expectedReturn: parseFloat(investForm.expectedReturn) || 0
    });
    setInvestForm({ name: '', cat: 'equity_mf', value: '', expectedReturn: '12', notes: '' });
    handleCloseModal();
  };

  const handleSipSubmit = (e) => {
    e.preventDefault();
    addRecord('sip', {
      ...sipForm,
      monthlyAmt: parseFloat(sipForm.monthlyAmt) || 0,
      expectedReturn: parseFloat(sipForm.expectedReturn) || 0
    });
    setSipForm({ name: '', fundCat: 'equity_mf', monthlyAmt: '', date: '', expectedReturn: '12', notes: '' });
    handleCloseModal();
  };

  const handleFdSubmit = (e) => {
    e.preventDefault();
    addRecord('fd', {
      ...fdForm,
      amount: parseFloat(fdForm.amount) || 0,
      rate: parseFloat(fdForm.rate) || 0,
      tenure: parseFloat(fdForm.tenure) || 0
    });
    setFdForm({ bank: '', amount: '', rate: '', tenure: '', date: '', payoutFreq: 'cumulative', nominee: '' });
    handleCloseModal();
  };

  const handleSaveEpf = (e) => {
    e.preventDefault();
    updateConfigObject('epf', {
      uan: epfForm.uan,
      emp: parseFloat(epfForm.emp) || 0,
      employer: parseFloat(epfForm.employer) || 0,
      balance: parseFloat(epfForm.balance) || 0,
      vpf: parseFloat(epfForm.vpf) || 0,
      years: parseInt(epfForm.years) || 0
    });
  };

  const handleSaveNps = (e) => {
    e.preventDefault();
    updateConfigObject('nps', {
      pran: npsForm.pran,
      t1: parseFloat(npsForm.t1) || 0,
      t2: parseFloat(npsForm.t2) || 0,
      monthly: parseFloat(npsForm.monthly) || 0
    });
  };

  // Toggle mapping checkbox
  const handleToggleMapping = (goalId, investId) => {
    const currentMappings = records.goalmappings?.[goalId] || [];
    let updated;
    if (currentMappings.includes(investId)) {
      updated = currentMappings.filter(id => id !== investId);
    } else {
      updated = [...currentMappings, investId];
    }
    updateConfigObject('goalmappings', { [goalId]: updated });
  };

  const tabs = [
    { id: 'goals', label: '🎯 Goals Tracker' },
    { id: 'investments', label: '📈 Asset Holdings' },
    { id: 'sip', label: '🔁 SIP Manager' },
    { id: 'epf', label: '👵 EPF & NPS' },
    { id: 'fd', label: '🏦 FDs & Bonds' },
    { id: 'goalmapping', label: '🗺️ Goal Mapper' }
  ];

  const currentTab = tabs.some(t => t.id === activePage) ? activePage : 'goals';

  // Active goal context for mapper
  const activeGoals = records.goals || [];
  const activeGoal = activeGoals.find(g => g.id === selectedGoalId) || activeGoals[0];

  return (
    <section className="page active">
      {/* Subpage Tabs Bar */}
      <div className="tabs-bar" style={{ marginBottom: '24px' }}>
        {tabs.map(tab => (
          <button 
            key={tab.id} 
            className={`tab-btn ${currentTab === tab.id ? 'active' : ''}`}
            onClick={() => {
              setActivePage(tab.id);
              if (tab.id === 'goalmapping' && activeGoals.length > 0 && !selectedGoalId) {
                setSelectedGoalId(activeGoals[0].id);
              }
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* --- GOALS TRACKER TAB --- */}
      {currentTab === 'goals' && (
        <div>
          <div className="page-header" style={{ marginBottom: '20px' }}>
            <div>
              <h3>Future Financial Goals</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>Define short, medium, and long-term milestones (e.g. Retirement, Education, Vacations).</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => handleOpenModal('goal')}>
              ➕ Add Goal Milestone
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Goal Name</th>
                  <th>Target Corpus</th>
                  <th>Time Horizon</th>
                  <th>Priority</th>
                  <th>Linked Funds Value</th>
                  <th>Progress</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeGoals.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-state">No goals configured. Add your first financial milestone!</td>
                  </tr>
                ) : (
                  activeGoals.map(goal => {
                    const mappedIds = records.goalmappings?.[goal.id] || [];
                    const mapVal = (records.investments || [])
                      .filter(i => mappedIds.includes(i.id))
                      .reduce((s, i) => s + (i.value || 0), 0);
                    const pct = Math.min(100, Math.round((mapVal / goal.target) * 100)) || 0;

                    return (
                      <tr key={goal.id}>
                        <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>{goal.name}</td>
                        <td style={{ fontWeight: '600' }}>{fmtINR(goal.target)}</td>
                        <td>{goal.horizon} years</td>
                        <td>
                          <span className={`badge ${goal.priority === 'high' ? 'badge-red' : goal.priority === 'medium' ? 'badge-amber' : 'badge-blue'}`}>
                            {goal.priority}
                          </span>
                        </td>
                        <td style={{ color: '#10b981', fontWeight: '500' }}>{fmtINR(mapVal)}</td>
                        <td style={{ width: '160px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="progress-bar" style={{ flex: 1, minWidth: '80px' }}>
                              <div className="progress-fill green" style={{ width: `${pct}%` }} />
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: '600' }}>{pct}%</span>
                          </div>
                        </td>
                        <td>{goal.notes || '—'}</td>
                        <td>
                          <button className="icon-btn danger" onClick={() => deleteRecord('goals', goal.id)}>🗑</button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- ASSET HOLDINGS TAB --- */}
      {currentTab === 'investments' && (
        <div>
          <div className="page-header" style={{ marginBottom: '20px' }}>
            <div>
              <h3>Wealth Holdings</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>Mutual funds, stocks, indices, and liquid money assets.</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => handleOpenModal('investment')}>
              ➕ Add Holding
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Holding Name</th>
                  <th>Category</th>
                  <th>Expected Return (% p.a.)</th>
                  <th>Notes</th>
                  <th>Current Value</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(records.investments || []).length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-state">No wealth holdings logged.</td>
                  </tr>
                ) : (
                  (records.investments || []).map(inv => (
                    <tr key={inv.id}>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>{inv.name}</td>
                      <td><span className="badge badge-blue">{inv.cat.replace('_', ' ')}</span></td>
                      <td style={{ fontWeight: '600', color: '#34d399' }}>{inv.expectedReturn}%</td>
                      <td>{inv.notes || '—'}</td>
                      <td style={{ fontWeight: '600', color: '#10b981' }}>{fmtINR(inv.value)}</td>
                      <td>
                        <button className="icon-btn danger" onClick={() => deleteRecord('investments', inv.id)}>🗑</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- SIP MANAGER TAB --- */}
      {currentTab === 'sip' && (
        <div>
          <div className="page-header" style={{ marginBottom: '20px' }}>
            <div>
              <h3>Systematic Investment Plans (SIP)</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>Monthly commitments scheduled in equity mutual funds or direct assets.</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => handleOpenModal('sip')}>
              ➕ Register SIP
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SIP Title</th>
                  <th>Fund Type</th>
                  <th>Payout Date</th>
                  <th>Exp. Interest</th>
                  <th>Description</th>
                  <th>Monthly Payout</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(records.sip || []).length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">No SIP records registered.</td>
                  </tr>
                ) : (
                  (records.sip || []).map(s => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>{s.name}</td>
                      <td><span className="badge badge-green">{s.fundCat.replace('_', ' ')}</span></td>
                      <td>Day {s.date ? s.date.split('-')[2] || s.date : '—'}</td>
                      <td>{s.expectedReturn}%</td>
                      <td>{s.notes || '—'}</td>
                      <td style={{ fontWeight: '600', color: '#10b981' }}>{fmtINR(s.monthlyAmt)} / mo</td>
                      <td>
                        <button className="icon-btn danger" onClick={() => deleteRecord('sip', s.id)}>🗑</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- EPF & NPS RETIREMENT CORPUS --- */}
      {currentTab === 'epf' && (
        <div className="grid-2col">
          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>👵 EPF / VPF Ledger</h3>
            <form onSubmit={handleSaveEpf}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-field">
                  <label>UAN Number</label>
                  <input type="text" value={epfForm.uan} onChange={e => setEpfForm({...epfForm, uan: e.target.value})} placeholder="101137616329" maxLength="12" />
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>Employee Share (Monthly)</label>
                    <input type="number" value={epfForm.emp} onChange={e => setEpfForm({...epfForm, emp: e.target.value})} />
                  </div>
                  <div className="form-field">
                    <label>Employer Share (Monthly)</label>
                    <input type="number" value={epfForm.employer} onChange={e => setEpfForm({...epfForm, employer: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>Voluntary PF (VPF) Monthly</label>
                    <input type="number" value={epfForm.vpf} onChange={e => setEpfForm({...epfForm, vpf: e.target.value})} />
                  </div>
                  <div className="form-field">
                    <label>Years to Retirement</label>
                    <input type="number" value={epfForm.years} onChange={e => setEpfForm({...epfForm, years: e.target.value})} />
                  </div>
                </div>
                <div className="form-field">
                  <label>Current Accumulated EPF Balance (INR)</label>
                  <input type="number" value={epfForm.balance} onChange={e => setEpfForm({...epfForm, balance: e.target.value})} placeholder="e.g. 820000" />
                </div>
                <button type="submit" className="btn btn-primary btn-full">Save EPF Details</button>
              </div>
            </form>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>👴 National Pension System (NPS)</h3>
            <form onSubmit={handleSaveNps}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-field">
                  <label>PRAN Number</label>
                  <input type="text" value={npsForm.pran} onChange={e => setNpsForm({...npsForm, pran: e.target.value})} placeholder="110137616329" maxLength="12" />
                </div>
                <div className="form-row">
                  <div className="form-field">
                    <label>Tier I Corpus Balance</label>
                    <input type="number" value={npsForm.t1} onChange={e => setNpsForm({...npsForm, t1: e.target.value})} />
                  </div>
                  <div className="form-field">
                    <label>Tier II Corpus Balance (Liquid)</label>
                    <input type="number" value={npsForm.t2} onChange={e => setNpsForm({...npsForm, t2: e.target.value})} />
                  </div>
                </div>
                <div className="form-field">
                  <label>Self Monthly Contribution</label>
                  <input type="number" value={npsForm.monthly} onChange={e => setNpsForm({...npsForm, monthly: e.target.value})} />
                </div>
                <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '54px' }}>Save NPS Details</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- FIXED DEPOSITS & BONDS --- */}
      {currentTab === 'fd' && (
        <div>
          <div className="page-header" style={{ marginBottom: '20px' }}>
            <div>
              <h3>Fixed Deposits & Debt Bonds</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>Domestic term deposits, recurring balances, sovereign gold or public bonds.</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => handleOpenModal('fd')}>
              ➕ Register Fixed Deposit
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Bank / Debtor</th>
                  <th>Investment Amount</th>
                  <th>Interest Rate (%)</th>
                  <th>Tenure (Years)</th>
                  <th>Booking Date</th>
                  <th>Payout Mode</th>
                  <th>Registered Nominee</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(records.fd || []).length === 0 ? (
                  <tr>
                    <td colSpan="8" className="empty-state">No Fixed Deposits registered.</td>
                  </tr>
                ) : (
                  (records.fd || []).map(f => (
                    <tr key={f.id}>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>{f.bank}</td>
                      <td style={{ fontWeight: '600', color: '#10b981' }}>{fmtINR(f.amount)}</td>
                      <td>{f.rate}%</td>
                      <td>{f.tenure} years</td>
                      <td>{f.date || '—'}</td>
                      <td style={{ textTransform: 'capitalize' }}>{f.payoutFreq}</td>
                      <td>{f.nominee || '—'}</td>
                      <td>
                        <button className="icon-btn danger" onClick={() => deleteRecord('fd', f.id)}>🗑</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- GOAL MAPPER TAB --- */}
      {currentTab === 'goalmapping' && (
        <div>
          <div className="page-header" style={{ marginBottom: '20px' }}>
            <div>
              <h3>Goal-Holding Allocator</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>Bind specific holdings and mutual funds to secure individual future targets.</p>
            </div>
          </div>

          {activeGoals.length === 0 ? (
            <div className="empty-state card">
              <div className="empty-icon">🎯</div>
              <div className="empty-title">No Goals Available</div>
              <div className="empty-desc">Create a goal in the 'Goals Tracker' tab first to start mapping allocations!</div>
            </div>
          ) : (
            <div className="grid-split-280-left">
              {/* Left Column - Goals list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text3)', textTransform: 'uppercase' }}>Select Target Goal</span>
                {activeGoals.map(goal => {
                  const mappedIds = records.goalmappings?.[goal.id] || [];
                  const sum = (records.investments || [])
                    .filter(i => mappedIds.includes(i.id))
                    .reduce((s, i) => s + (i.value || 0), 0);
                  const pct = Math.min(100, Math.round((sum / goal.target) * 100)) || 0;

                  return (
                    <div 
                      key={goal.id} 
                      className={`card ${selectedGoalId === goal.id ? 'active-profile-card' : ''}`}
                      onClick={() => setSelectedGoalId(goal.id)}
                      style={{ 
                        padding: '16px', 
                        cursor: 'pointer',
                        borderColor: selectedGoalId === goal.id ? 'var(--accent)' : 'var(--border)',
                        background: selectedGoalId === goal.id ? 'rgba(16, 185, 129, 0.04)' : 'rgba(15, 22, 42, 0.4)'
                      }}
                    >
                      <div style={{ fontWeight: '600', color: 'var(--text-bright)', fontSize: '13.5px' }}>{goal.name}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text2)', marginTop: '8px' }}>
                        <span>Target: {fmtINR(goal.target)}</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="progress-bar" style={{ marginTop: '6px' }}>
                        <div className="progress-fill green" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Column - Checklist of investments */}
              <div className="card">
                {activeGoal && (
                  <>
                    <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '14px', marginBottom: '20px' }}>
                      <h4 style={{ fontSize: '16px', fontWeight: '600' }}>Bind Funds for: "{activeGoal.name}"</h4>
                      <p style={{ color: 'var(--text2)', fontSize: '13px', marginTop: '4px' }}>
                        Target: <strong style={{ color: 'var(--text-bright)' }}>{fmtINR(activeGoal.target)}</strong> | Horizon: <strong>{activeGoal.horizon} Years</strong>
                      </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text3)', textTransform: 'uppercase' }}>Select holdings to bind to this goal</span>
                      {((records.investments || []).length === 0) ? (
                        <div className="empty-state" style={{ padding: '20px' }}>
                          <p>No investments holdings configured. Add investments in the holdings tab first.</p>
                        </div>
                      ) : (
                        (records.investments || []).map(inv => {
                          const isMapped = (records.goalmappings?.[activeGoal.id] || []).includes(inv.id);
                          return (
                            <div 
                              key={inv.id} 
                              onClick={() => handleToggleMapping(activeGoal.id, inv.id)}
                              style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'space-between',
                                padding: '12px 16px',
                                border: '1px solid var(--border)',
                                borderRadius: '8px',
                                background: isMapped ? 'var(--accent-light)' : 'rgba(255,255,255,0.01)',
                                cursor: 'pointer',
                                transition: 'all 0.15s'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <input 
                                  type="checkbox" 
                                  checked={isMapped}
                                  onChange={() => {}} // Controlled by outer div click
                                  style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--accent)' }}
                                />
                                <div>
                                  <div style={{ fontWeight: '600', color: 'var(--text-bright)', fontSize: '13.5px' }}>{inv.name}</div>
                                  <span className="badge badge-gray" style={{ fontSize: '10px', padding: '1px 6px', marginTop: '4px' }}>{inv.cat.replace('_', ' ')}</span>
                                </div>
                              </div>
                              <span style={{ fontWeight: '700', color: '#10b981' }}>{fmtINR(inv.value)}</span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- ADD DRAWER MODAL --- */}
      {showAddModal && (
        <div className="modal-overlay open">
          <div className="modal-box">
            <div className="modal-hdr">
              <h3>
                {modalType === 'goal' && 'Log Goal Milestone'}
                {modalType === 'investment' && 'Log Asset Holding'}
                {modalType === 'sip' && 'Log Systematic Investment'}
                {modalType === 'fd' && 'Log Fixed Deposit'}
              </h3>
              <button className="modal-close" onClick={handleCloseModal}>×</button>
            </div>

            {/* Goal Form */}
            {modalType === 'goal' && (
              <form onSubmit={handleGoalSubmit}>
                <div className="modal-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="form-field">
                      <label>Goal Label <span className="req">*</span></label>
                      <input type="text" value={goalForm.name} onChange={e => setGoalForm({...goalForm, name: e.target.value})} placeholder="e.g. Higher Education or Retirement" required />
                    </div>
                    <div className="form-row">
                      <div className="form-field">
                        <label>Target Corpus (INR) <span className="req">*</span></label>
                        <input type="number" value={goalForm.target} onChange={e => setGoalForm({...goalForm, target: e.target.value})} placeholder="e.g. 5000000" required />
                      </div>
                      <div className="form-field">
                        <label>Horizon (Years) <span className="req">*</span></label>
                        <input type="number" value={goalForm.horizon} onChange={e => setGoalForm({...goalForm, horizon: e.target.value})} placeholder="e.g. 10" required />
                      </div>
                    </div>
                    <div className="form-field">
                      <label>Goal Priority <span className="req">*</span></label>
                      <select value={goalForm.priority} onChange={e => setGoalForm({...goalForm, priority: e.target.value})}>
                        <option value="high">High Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="low">Low Priority</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label>Goal Notes</label>
                      <textarea value={goalForm.notes} onChange={e => setGoalForm({...goalForm, notes: e.target.value})} placeholder="Detail inflation context or target specifics..." />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save Goal</button>
                </div>
              </form>
            )}

            {/* Investment Form */}
            {modalType === 'investment' && (
              <form onSubmit={handleInvestSubmit}>
                <div className="modal-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="form-row">
                      <div className="form-field">
                        <label>Holding Name / Title <span className="req">*</span></label>
                        <input type="text" value={investForm.name} onChange={e => setInvestForm({...investForm, name: e.target.value})} placeholder="e.g. UTI Nifty 50 Index Fund" required />
                      </div>
                      <div className="form-field">
                        <label>Investment Category <span className="req">*</span></label>
                        <select value={investForm.cat} onChange={e => setInvestForm({...investForm, cat: e.target.value})}>
                          <option value="equity_mf">Equity Mutual Fund</option>
                          <option value="hybrid_mf">Hybrid Mutual Fund</option>
                          <option value="debt_mf">Debt Mutual Fund</option>
                          <option value="equity">Direct Equity Shares</option>
                          <option value="gold">Gold ETF / Sovereign Gold</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-field">
                        <label>Current Valuation (INR) <span className="req">*</span></label>
                        <input type="number" value={investForm.value} onChange={e => setInvestForm({...investForm, value: e.target.value})} placeholder="e.g. 240000" required />
                      </div>
                      <div className="form-field">
                        <label>Expected Return (% p.a.)</label>
                        <input type="number" value={investForm.expectedReturn} onChange={e => setInvestForm({...investForm, expectedReturn: e.target.value})} placeholder="12" />
                      </div>
                    </div>
                    <div className="form-field">
                      <label>Extra notes</label>
                      <input type="text" value={investForm.notes} onChange={e => setInvestForm({...investForm, notes: e.target.value})} placeholder="Folio number, registrar name..." />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Add Holding</button>
                </div>
              </form>
            )}

            {/* SIP Form */}
            {modalType === 'sip' && (
              <form onSubmit={handleSipSubmit}>
                <div className="modal-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="form-row">
                      <div className="form-field">
                        <label>SIP Name / Fund <span className="req">*</span></label>
                        <input type="text" value={sipForm.name} onChange={e => setSipForm({...sipForm, name: e.target.value})} placeholder="e.g. Parag Parikh Flexi Cap SIP" required />
                      </div>
                      <div className="form-field">
                        <label>Fund Category <span className="req">*</span></label>
                        <select value={sipForm.fundCat} onChange={e => setSipForm({...sipForm, fundCat: e.target.value})}>
                          <option value="equity_mf">Equity Mutual Fund</option>
                          <option value="hybrid_mf">Hybrid Mutual Fund</option>
                          <option value="debt_mf">Debt Mutual Fund</option>
                          <option value="nps">NPS Voluntary SIP</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-row-3">
                      <div className="form-field">
                        <label>Monthly Contribution <span className="req">*</span></label>
                        <input type="number" value={sipForm.monthlyAmt} onChange={e => setSipForm({...sipForm, monthlyAmt: e.target.value})} placeholder="e.g. 15000" required />
                      </div>
                      <div className="form-field">
                        <label>SIP Auto Debit Day</label>
                        <input type="number" min="1" max="31" value={sipForm.date} onChange={e => setSipForm({...sipForm, date: e.target.value})} placeholder="e.g. 10" />
                      </div>
                      <div className="form-field">
                        <label>Expected return (% p.a.)</label>
                        <input type="number" value={sipForm.expectedReturn} onChange={e => setSipForm({...sipForm, expectedReturn: e.target.value})} placeholder="12" />
                      </div>
                    </div>
                    <div className="form-field">
                      <label>Additional Notes</label>
                      <input type="text" value={sipForm.notes} onChange={e => setSipForm({...sipForm, notes: e.target.value})} placeholder="Broker name, Mandate ID..." />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Register SIP</button>
                </div>
              </form>
            )}

            {/* FD Form */}
            {modalType === 'fd' && (
              <form onSubmit={handleFdSubmit}>
                <div className="modal-body">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="form-row">
                      <div className="form-field">
                        <label>Issuer Bank / Entity <span className="req">*</span></label>
                        <input type="text" value={fdForm.bank} onChange={e => setFdForm({...fdForm, bank: e.target.value})} placeholder="e.g. ICICI Bank" required />
                      </div>
                      <div className="form-field">
                        <label>Booking Amount (INR) <span className="req">*</span></label>
                        <input type="number" value={fdForm.amount} onChange={e => setFdForm({...fdForm, amount: e.target.value})} placeholder="e.g. 500000" required />
                      </div>
                    </div>
                    <div className="form-row-3">
                      <div className="form-field">
                        <label>Interest Rate (% p.a.) <span className="req">*</span></label>
                        <input type="number" step="0.01" value={fdForm.rate} onChange={e => setFdForm({...fdForm, rate: e.target.value})} placeholder="7.10" required />
                      </div>
                      <div className="form-field">
                        <label>Tenure (Years) <span className="req">*</span></label>
                        <input type="number" step="0.5" value={fdForm.tenure} onChange={e => setFdForm({...fdForm, tenure: e.target.value})} placeholder="3" required />
                      </div>
                      <div className="form-field">
                        <label>Interest Payout Mode</label>
                        <select value={fdForm.payoutFreq} onChange={e => setFdForm({...fdForm, payoutFreq: e.target.value})}>
                          <option value="cumulative">Cumulative (At maturity)</option>
                          <option value="monthly">Monthly Payout</option>
                          <option value="quarterly">Quarterly Payout</option>
                          <option value="annual">Annual Payout</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-field">
                        <label>Booking Date</label>
                        <input type="date" value={fdForm.date} onChange={e => setFdForm({...fdForm, date: e.target.value})} />
                      </div>
                      <div className="form-field">
                        <label>Registered Nominee</label>
                        <input type="text" value={fdForm.nominee} onChange={e => setFdForm({...fdForm, nominee: e.target.value})} placeholder="Jayshri Kolhe" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save FD Account</button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}
    </section>
  );
}
