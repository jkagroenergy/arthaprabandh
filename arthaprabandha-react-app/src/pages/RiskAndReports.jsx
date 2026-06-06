import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';

export default function RiskAndReports() {
  const { 
    activePage, 
    setActivePage, 
    records, 
    updateConfigObject 
  } = useContext(AppContext);

  // Risk Profiler Questionnaire Local State
  const [riskQ1, setRiskQ1] = useState('3'); // Experience
  const [riskQ2, setRiskQ2] = useState('4'); // Reaction
  const [riskQ3, setRiskQ3] = useState('4'); // Goal
  const [riskQ4, setRiskQ4] = useState('3'); // Horizon

  // Credit Score Quiz Local State
  const [csMissedPayments, setCsMissedPayments] = useState('no');
  const [csUtilization, setCsUtilization] = useState('low');
  const [csHistoryLength, setCsHistoryLength] = useState('long');
  const [csCreditMix, setCsCreditMix] = useState('mixed');
  const [csRecentInquiries, setCsRecentInquiries] = useState('no');

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  // --- SUBTABS ---
  const subtabs = [
    { id: 'riskprofile', label: '🛡️ Risk Profiler' },
    { id: 'creditscore', label: '💳 Credit Score Estimator' },
    { id: 'reports', label: '📄 Reports Center' },
    { id: 'alerts', label: '🔔 Action Center Alerts' }
  ];

  const currentTab = subtabs.some(s => s.id === activePage) ? activePage : 'riskprofile';

  // --- EVALUATE RISK SURVEY ---
  const handleEvaluateRisk = (e) => {
    e.preventDefault();
    const score = parseInt(riskQ1) + parseInt(riskQ2) + parseInt(riskQ3) + parseInt(riskQ4);
    let riskClass = 'Moderate';
    let equityPct = 50;
    let debtPct = 50;

    if (score >= 15) {
      riskClass = 'Aggressive';
      equityPct = 80;
      debtPct = 20;
    } else if (score >= 11) {
      riskClass = 'Moderate-Aggressive';
      equityPct = 70;
      debtPct = 30;
    } else if (score >= 7) {
      riskClass = 'Moderate-Conservative';
      equityPct = 40;
      debtPct = 60;
    } else {
      riskClass = 'Conservative';
      equityPct = 20;
      debtPct = 80;
    }

    updateConfigObject('riskprofile', {
      score,
      riskClass,
      equityPct,
      debtPct
    });
  };

  // --- EVALUATE CREDIT SCORE QUIZ ---
  const handleEvaluateCreditScore = (e) => {
    e.preventDefault();
    let score = 750; // Starting base standard

    if (csMissedPayments === 'yes') score -= 120;
    else score += 40;

    if (csUtilization === 'high') score -= 90;
    else if (csUtilization === 'medium') score -= 20;
    else score += 50;

    if (csHistoryLength === 'short') score -= 40;
    else score += 30;

    if (csCreditMix === 'single') score -= 15;
    else score += 20;

    if (csRecentInquiries === 'yes') score -= 50;
    else score += 10;

    // Caps
    score = Math.max(300, Math.min(900, score));

    updateConfigObject('creditscore', {
      score,
      date: new Date().toISOString().split('T')[0],
      provider: 'CIBIL'
    });
  };

  // --- AGGREGATED CALCULATIONS FOR REPORT ---
  const bankBal = (records.bank || []).reduce((s, i) => s + i.balance, 0);
  const fdBal = (records.fd || []).reduce((s, i) => s + i.amount, 0);
  const investBal = (records.investments || []).reduce((s, i) => s + i.value, 0);
  const epfBal = records.epf?.balance || 0;
  const npsBal = (records.nps?.t1 || 0) + (records.nps?.t2 || 0);
  const assetBal = (records.assets || []).reduce((s, a) => s + (a.currentVal || a.val || 0), 0);
  const totalAssets = bankBal + fdBal + investBal + epfBal + npsBal + assetBal;

  const totalLiabilities = (records.liabilities || []).reduce((s, l) => {
    const remaining = Math.max(0, l.principal - (l.emi * l.paidMonths * 0.4));
    return s + remaining;
  }, 0);

  const netWorth = totalAssets - totalLiabilities;

  return (
    <section className="page active">
      {/* Subpage Tabs Bar */}
      <div className="tabs-bar" style={{ marginBottom: '24px' }}>
        {subtabs.map(tab => (
          <button 
            key={tab.id} 
            className={`tab-btn ${currentTab === tab.id ? 'active' : ''}`}
            onClick={() => setActivePage(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* --- RISK PROFILER TAB --- */}
      {currentTab === 'riskprofile' && (
        <div className="grid-split-340">
          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>🛡️ Risk Profile Questionnaire</h3>
            <form onSubmit={handleEvaluateRisk}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
                <div className="form-field">
                  <label>1. What is your prior investment experience in stocks/equity?</label>
                  <select value={riskQ1} onChange={e => setRiskQ1(e.target.value)}>
                    <option value="1">None — I prefer completely secure FDs</option>
                    <option value="2">Limited — Minimal knowledge of stock markets</option>
                    <option value="3">Moderate — Invested in mutual funds for some time</option>
                    <option value="4">Extensive — I actively research and trade equities</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>2. If your mutual fund portfolio drops 20% in a month due to market correction, you will:</label>
                  <select value={riskQ2} onChange={e => setRiskQ2(e.target.value)}>
                    <option value="1">Panic and withdraw all remaining cash immediately</option>
                    <option value="2">Stop future SIP auto-debits and sit in cash reserves</option>
                    <option value="3">Do nothing and wait for long-term recovery</option>
                    <option value="4">Rebalance cash holdings to buy more units at lower cost</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>3. What is the primary focus of your financial goals?</label>
                  <select value={riskQ3} onChange={e => setRiskQ3(e.target.value)}>
                    <option value="1">Capital Preservation (Avoid any depreciation)</option>
                    <option value="2">Conservative Yield (Steady regular income payout)</option>
                    <option value="3">Balanced Growth (Offset inflation with moderate risk)</option>
                    <option value="4">Wealth Maximisation (High growth over long term)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>4. What is the typical horizon for your primary financial targets?</label>
                  <select value={riskQ4} onChange={e => setRiskQ4(e.target.value)}>
                    <option value="1">Short Term (Under 2 years)</option>
                    <option value="2">Medium Term (3 - 7 years)</option>
                    <option value="3">Long Term (8+ years retirement targets)</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary btn-full">Evaluate & Save Risk Profile</button>
              </div>
            </form>
          </div>

          <div className="card">
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px' }}>📊 Evaluated Asset Split</h4>
            <div className="kv-list">
              <span className="k">Calculated Risk Score</span>
              <span className="v">{records.riskprofile?.score || 18}</span>
              <span className="k">Risk Classification</span>
              <span className="v green" style={{ fontWeight: 'bold' }}>{records.riskprofile?.riskClass || 'Moderate-Aggressive'}</span>
            </div>
            
            <div style={{ marginTop: '20px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                <span>Suggested Equity Allocation</span>
                <span className="green" style={{ fontWeight: '600' }}>{records.riskprofile?.equityPct || 70}%</span>
              </div>
              <div className="progress-bar" style={{ marginBottom: '14px' }}>
                <div className="progress-fill green" style={{ width: `${records.riskprofile?.equityPct || 70}%` }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                <span>Suggested Debt & Liquid Allocation</span>
                <span className="blue" style={{ fontWeight: '600' }}>{records.riskprofile?.debtPct || 30}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill blue" style={{ width: `${records.riskprofile?.debtPct || 30}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CREDIT SCORE ESTIMATOR TAB --- */}
      {currentTab === 'creditscore' && (
        <div className="grid-split-340">
          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>💳 Credit Score Quiz</h3>
            <form onSubmit={handleEvaluateCreditScore}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
                <div className="form-field">
                  <label>1. Have you missed any EMI payments or credit cards in the past 2 years?</label>
                  <select value={csMissedPayments} onChange={e => setCsMissedPayments(e.target.value)}>
                    <option value="no">Never — I pay bills in full before the due date</option>
                    <option value="yes">Yes — I had a few delayed/missed payments recently</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>2. What is your typical credit card credit utilisation rate?</label>
                  <select value={csUtilization} onChange={e => setCsUtilization(e.target.value)}>
                    <option value="low">Under 30% of my total limits (Ideal)</option>
                    <option value="medium">Between 30% to 50% utilization</option>
                    <option value="high">Over 50% (Maxing out credit card limits)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>3. How old is your longest active credit card or loan?</label>
                  <select value={csHistoryLength} onChange={e => setCsHistoryLength(e.target.value)}>
                    <option value="long">More than 5 years (Establishes credit age)</option>
                    <option value="medium">Between 2 to 5 years</option>
                    <option value="short">Under 2 years (New credit lines)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>4. What is your current credit account mix?</label>
                  <select value={csCreditMix} onChange={e => setCsCreditMix(e.target.value)}>
                    <option value="mixed">Mixed — I have a Home/Car loan and credit cards (Secure + Unsecure)</option>
                    <option value="single">Single — Only credit cards or single personal loan</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>5. Have you applied for multiple new cards/loans in the past 6 months?</label>
                  <select value={csRecentInquiries} onChange={e => setCsRecentInquiries(e.target.value)}>
                    <option value="no">No — No active inquiries in the recent period</option>
                    <option value="yes">Yes — I filed multiple loan applications recently</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary btn-full">Estimate & Save Credit Score</button>
              </div>
            </form>
          </div>

          <div className="card" style={{ height: 'fit-content', textAlign: 'center', padding: '32px 24px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px' }}>CIBIL Credit Score Rating</h4>
            <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#10b981', margin: '20px 0' }}>
              {records.creditscore?.score || 792}
            </div>
            <span className="badge badge-green" style={{ fontSize: '12px', padding: '6px 14px' }}>
              {(() => {
                const s = records.creditscore?.score || 792;
                if (s >= 750) return 'EXCELLENT';
                if (s >= 700) return 'GOOD';
                if (s >= 650) return 'FAIR';
                return 'POOR';
              })()}
            </span>
            <div style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '20px' }}>
              Calculated on: {records.creditscore?.date || '2026-05-12'} | Provider: CIBIL Mockup
            </div>
          </div>
        </div>
      )}

      {/* --- REPORTS CENTER --- */}
      {currentTab === 'reports' && (
        <div className="card">
          <div className="page-header" style={{ marginBottom: '20px', borderBottom: '1px solid var(--border)', paddingBottom: '14px' }}>
            <div>
              <h3>Unified Financial Statement</h3>
              <p style={{ color: 'var(--text2)', fontSize: '13px' }}>Print-ready aggregated dashboard summary ledger across all entities.</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
              🖨️ Print Financial Statement
            </button>
          </div>

          <div className="grid-2col" style={{ marginTop: '16px' }}>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: 'var(--text-bright)' }}>💳 Asset Holdings Ledger</h4>
              <div className="kv-list">
                <span className="k">Bank Balances</span>
                <span className="v">{fmtINR(bankBal)}</span>
                <span className="k">Fixed Deposits</span>
                <span className="v">{fmtINR(fdBal)}</span>
                <span className="k">Mutual Funds & Wealth Holdings</span>
                <span className="v">{fmtINR(investBal)}</span>
                <span className="k">Retirement EPF Corpus</span>
                <span className="v">{fmtINR(epfBal)}</span>
                <span className="k">Retirement NPS Corpus</span>
                <span className="v">{fmtINR(npsBal)}</span>
                <span className="k">Physical Assets (Real estate, gold)</span>
                <span className="v">{fmtINR(assetBal)}</span>
                <div className="kv-sep" />
                <span className="k" style={{ fontWeight: 'bold' }}>Total Gross Assets</span>
                <span className="v green" style={{ fontWeight: 'bold' }}>{fmtINR(totalAssets)}</span>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px', color: 'var(--text-bright)' }}>📉 Outstanding Liabilities Ledger</h4>
              <div className="kv-list">
                {(records.liabilities || []).length === 0 ? (
                  <span className="k">No outstanding debts</span>
                ) : (
                  (records.liabilities || []).map(l => (
                    <React.Fragment key={l.id}>
                      <span className="k">{l.name}</span>
                      <span className="v red">{fmtINR(Math.max(0, l.principal - (l.emi * l.paidMonths * 0.4)))}</span>
                    </React.Fragment>
                  ))
                )}
                <div className="kv-sep" style={{ marginTop: '54px' }} />
                <span className="k" style={{ fontWeight: 'bold' }}>Total Net Liabilities</span>
                <span className="v red" style={{ fontWeight: 'bold' }}>{fmtINR(totalLiabilities)}</span>
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--accent-light)', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
            <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-bright)' }}>ESTIMATED ACCOUNT NET WORTH</span>
            <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981' }}>{fmtINR(netWorth)}</span>
          </div>
        </div>
      )}

      {/* --- ACTION CENTER ALERTS --- */}
      {currentTab === 'alerts' && (
        <div className="card">
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px' }}>🔔 Critical Alerts & Notifications</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="alert alert-danger" style={{ marginBottom: 0 }}>
              <div style={{ fontSize: '20px' }}>⚠️</div>
              <div>
                <strong>Advance Tax Quarter 4 Payment:</strong> Under Section 208, pay net payable tax by 15 March 2026 to avoid penalty interest.
              </div>
            </div>

            <div className="alert alert-warning" style={{ marginBottom: 0 }}>
              <div style={{ fontSize: '20px' }}>📋</div>
              <div>
                <strong>Form 26AS Reconciliation Alert:</strong> Ensure employer & bank TDS credits are perfectly verified before filing ITR returns.
              </div>
            </div>

            {(records.tds26as || []).some(t => t.mismatch) && (
              <div className="alert alert-danger" style={{ marginBottom: 0 }}>
                <div style={{ fontSize: '20px' }}>🚨</div>
                <div>
                  <strong>Form 26AS mismatch detected:</strong> We found discrepancies between Form 26AS reported TDS and your books. Verify discrepancies to avoid tax query notices.
                </div>
              </div>
            )}

            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              <div style={{ fontSize: '20px' }}>⚖️</div>
              <div>
                <strong>Declaration of tax regime to employer:</strong> Declare optimal regime (suggested: {records.income?.length > 0 ? 'New Regime' : 'New Regime'}) to employer before 1 April.
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
