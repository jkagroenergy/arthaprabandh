import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import CustomDonutChart from '../components/CustomDonutChart';

export default function Dashboard() {
  const { records, setActivePage, entities, activeEntityId } = useContext(AppContext);

  const activeEntity = entities.find(e => e.id === activeEntityId) || entities[0];

  // Utility to format numbers in Indian Rupees
  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  // --- Dynamic Calculations ---
  
  // 1. BANK BALANCE
  const bankTotal = (records.bank || []).reduce((sum, item) => sum + (item.balance || 0), 0);

  // 2. FIXED DEPOSITS
  const fdTotal = (records.fd || []).reduce((sum, item) => sum + (item.amount || 0), 0);

  // 3. PHYSICAL ASSETS
  const physicalAssets = (records.assets || []).reduce((sum, item) => sum + (item.currentVal || item.val || 0), 0);

  // 4. INVESTMENTS (Mutual Funds, Stocks, etc.)
  const investmentTotal = (records.investments || []).reduce((sum, item) => sum + (item.value || 0), 0);

  // 5. RETIREMENT CORPUSES (EPF / NPS)
  const epfBal = records.epf?.balance || 0;
  const npsBal = (records.nps?.t1 || 0) + (records.nps?.t2 || 0);
  const retirementTotal = epfBal + npsBal;

  // TOTAL ASSETS
  const totalAssets = bankTotal + fdTotal + physicalAssets + investmentTotal + retirementTotal;

  // 6. TOTAL LIABILITIES (Remaining principal)
  const totalLiabilities = (records.liabilities || []).reduce((sum, loan) => {
    const principal = loan.principal || 0;
    const emi = loan.emi || 0;
    const paid = loan.paidMonths || 0;
    // Calculate remaining principal (simplified amortization)
    const remaining = Math.max(0, principal - (emi * paid * 0.4)); // 40% of EMI goes to principal reduction on average
    return sum + remaining;
  }, 0);

  // NET WORTH
  const netWorth = totalAssets - totalLiabilities;

  // 7. CASH FLOW (Monthly Income & Expense)
  const monthlyIncome = (records.income || []).reduce((sum, inc) => {
    const amt = inc.amount || 0;
    if (inc.freq === 'monthly') return sum + amt;
    if (inc.freq === 'quarterly') return sum + (amt / 3);
    if (inc.freq === 'annual') return sum + (amt / 12);
    return sum;
  }, 0);

  const monthlyExpense = (records.expense || []).reduce((sum, exp) => sum + (exp.amount || 0), 0);
  const monthlySurplus = monthlyIncome - monthlyExpense;

  // --- Donut Chart Asset Allocation Mapping ---
  // Categorize our assets dynamically for the SVG chart
  const equityVal = investmentTotal + (records.assets || []).filter(a => a.cat === 'mutual_funds').reduce((s, a) => s + (a.currentVal || 0), 0);
  const debtVal = bankTotal + fdTotal + retirementTotal;
  const reVal = (records.assets || []).filter(a => a.cat === 'real_estate').reduce((s, a) => s + (a.currentVal || 0), 0);
  const goldVal = (records.assets || []).filter(a => a.cat === 'gold').reduce((s, a) => s + (a.currentVal || 0), 0);

  const chartData = [
    { name: 'Equity', value: equityVal || 1, color: 'var(--accent)' },
    { name: 'Debt & Cash', value: debtVal || 1, color: 'var(--info)' },
    { name: 'Real Estate', value: reVal || 1, color: 'var(--accent2)' },
    { name: 'Gold / SGB', value: goldVal || 1, color: 'var(--border2)' }
  ];

  // 8. TAX ESTIMATES
  // Simplified tax calculation based on FY 2025-26 New Regime default
  const taxableSalary = Math.max(monthlyIncome * 12 - 75000, 0);
  let estTax = 0;
  if (taxableSalary > 1200000) {
    const slabs = [[400000, 0], [400000, 0.05], [400000, 0.10], [400000, 0.15], [400000, 0.20], [400000, 0.25], [Infinity, 0.30]];
    let rem = taxableSalary;
    for (const [lim, rate] of slabs) {
      if (rem <= 0) break;
      const chunk = Math.min(rem, lim);
      estTax += chunk * rate;
      rem -= chunk;
    }
    estTax = Math.round(estTax * 1.04); // Cess
  }
  const taxPaid = (records.tds26as || []).reduce((s, i) => s + (i.amt || 0), 0);
  const taxBalance = estTax - taxPaid;

  // 9. ACTIVE GOALS SUMMARY
  const activeGoals = records.goals || [];

  // 10. EMERGENCY FUND STATUS
  const efTarget = (records.emergency?.expenses || 60000) * (records.emergency?.months || 6);
  const efCurrent = records.emergency?.liquid || bankTotal;
  const efPct = Math.min(100, Math.round((efCurrent / efTarget) * 100)) || 0;

  return (
    <section className="page active" id="page-dashboard">
      <div className="page-header">
        <div>
          <div className="page-title">Welcome back, {activeEntity.name}! 👋</div>
          <div className="page-subtitle">Your isolated financial snapshot — FY 2025–26</div>
        </div>
        <button className="btn btn-secondary" onClick={() => setActivePage('reports')}>
          Full Report
        </button>
      </div>

      {/* Metric Cards Row */}
      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-label">Net Worth</div>
          <div className="stat-val green">{fmtINR(netWorth)}</div>
          <div className="stat-note">Assets − Liabilities</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Assets</div>
          <div className="stat-val">{fmtINR(totalAssets)}</div>
          <div className="stat-note">Across bank, FD & investments</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Liabilities</div>
          <div className="stat-val red">{fmtINR(totalLiabilities)}</div>
          <div className="stat-note">Remaining loan outstanding</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Monthly Surplus</div>
          <div className="stat-val green">{fmtINR(monthlySurplus)}</div>
          <div className="stat-note">Income − Monthly Expenses</div>
        </div>
      </div>

      {/* Interactive Core Widgets */}
      <div className="widget-grid">
        {/* Dynamic Asset Allocation Chart */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Investment Allocation</div>
            <button className="btn btn-sm btn-secondary" onClick={() => setActivePage('investments')}>
              Manage
            </button>
          </div>
          <CustomDonutChart data={chartData} />
        </div>

        {/* Real-time Cash Flow */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Monthly Cash Flow</div>
            <button className="btn btn-sm btn-secondary" onClick={() => setActivePage('income')}>
              Details
            </button>
          </div>
          <div className="kv-list" style={{ marginTop: '12px' }}>
            <span className="k">Total Monthly Income</span>
            <span className="v green">{fmtINR(monthlyIncome)}</span>
            <span className="k">Total Monthly Expenses</span>
            <span className="v red">{fmtINR(monthlyExpense)}</span>
            <div className="kv-sep" />
            <span className="k" style={{ fontWeight: '600' }}>Surplus Available</span>
            <span className={`v ${monthlySurplus >= 0 ? 'green' : 'red'}`} style={{ fontSize: '15px', fontWeight: 'bold' }}>{fmtINR(monthlySurplus)}</span>
          </div>
        </div>

        {/* Dynamic Tax Box */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Tax Overview FY 2025–26</div>
            <button className="btn btn-sm btn-secondary" onClick={() => setActivePage('taxcalc')}>
              Details
            </button>
          </div>
          <div className="kv-list" style={{ marginTop: '12px' }}>
            <span className="k">Recommended Regime</span>
            <span className="v green">New (Default)</span>
            <span className="k">Estimated Tax Liability</span>
            <span className="v red">{fmtINR(estTax)}</span>
            <span className="k">TDS Recovers (26AS)</span>
            <span className="v green">− {fmtINR(taxPaid)}</span>
            <div className="kv-sep" />
            <span className="k" style={{ fontWeight: '600' }}>{taxBalance >= 0 ? 'Balance Due' : 'Refund Claim'}</span>
            <span className={`v ${taxBalance >= 0 ? 'red' : 'green'}`} style={{ fontSize: '15px', fontWeight: 'bold' }}>
              {taxBalance >= 0 ? fmtINR(taxBalance) : fmtINR(Math.abs(taxBalance))}
            </span>
          </div>
        </div>

        {/* Active Goals Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Active Goals</div>
            <button className="btn btn-sm btn-secondary" onClick={() => setActivePage('goals')}>
              View All
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
            {activeGoals.length === 0 ? (
              <div className="empty-state" style={{ padding: '20px' }}>
                <div className="empty-icon">🎯</div>
                <div className="empty-title">No goals yet</div>
              </div>
            ) : (
              activeGoals.slice(0, 3).map(goal => {
                const mapVal = (records.investments || [])
                  .filter(i => (records.goalmappings?.[goal.id] || []).includes(i.id))
                  .reduce((s, i) => s + (i.value || 0), 0);
                const pct = Math.min(100, Math.round((mapVal / goal.target) * 100)) || 0;
                
                const purposeEmoji = {
                  education: '🎓',
                  retirement: '🏖️',
                  travel: '✈️',
                  vacation: '✈️',
                  vehicle: '🚗',
                  home: '🏠',
                  medical: '🏥'
                };
                const emoji = purposeEmoji[goal.priority] || '🎯';
                
                return (
                  <div className="dash-list-item" key={goal.id}>
                    <div className="dli-icon" style={{ background: 'var(--surface2)' }}>{emoji}</div>
                    <div className="dli-body">
                      <div className="dli-title" style={{ color: 'var(--text-bright)' }}>{goal.name}</div>
                      <div className="dli-sub">Target: in {goal.horizon} years</div>
                    </div>
                    <div className="dli-right">
                      <div className="dli-amount" style={{ color: 'var(--text-bright)' }}>{pct}%</div>
                      <div className="dli-note">funded</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Emergency Fund Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Emergency Fund</div>
            <button className="btn btn-sm btn-secondary" onClick={() => setActivePage('emergency')}>
              Review
            </button>
          </div>
          <div style={{ marginTop: '12px' }}>
            <div style={{ marginBottom: '10px', fontSize: '13px', color: 'var(--text2)' }}>
              {fmtINR(efCurrent)} of {fmtINR(efTarget)} needed
            </div>
            <div className="progress-bar">
              <div 
                className={`progress-fill ${efPct < 50 ? 'red' : efPct < 100 ? 'amber' : 'green'}`}
                style={{ width: `${efPct}%` }}
              />
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text3)', marginTop: '8px' }}>
              {(efCurrent / (records.emergency?.expenses || 60000)).toFixed(1)} months covered · {efPct}% funded
            </div>
          </div>
        </div>

        {/* Upcoming Actions Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Upcoming Actions</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
            <div className="dash-list-item">
              <div className="dli-icon" style={{ background: '#fdecea', color: 'var(--danger)' }}>⚠️</div>
              <div className="dli-body">
                <div className="dli-title" style={{ color: 'var(--text-bright)' }}>Advance Tax Q4</div>
                <div className="dli-sub">Due: 15 Mar 2026</div>
              </div>
              <div className="dli-right">
                <span className="badge badge-red">Due</span>
              </div>
            </div>
            <div className="dash-list-item">
              <div className="dli-icon" style={{ background: '#fdf3e3', color: 'var(--amber)' }}>📋</div>
              <div className="dli-body">
                <div className="dli-title" style={{ color: 'var(--text-bright)' }}>ITR Filing FY 2025–26</div>
                <div className="dli-sub">Due: 31 Jul 2026</div>
              </div>
              <div className="dli-right">
                <span className="badge badge-amber">Upcoming</span>
              </div>
            </div>
            <div className="dash-list-item">
              <div className="dli-icon" style={{ background: '#e8f5ee', color: 'var(--accent)' }}>🔄</div>
              <div className="dli-body">
                <div className="dli-title" style={{ color: 'var(--text-bright)' }}>Tax Regime Decision</div>
                <div className="dli-sub">Inform employer by Apr 1</div>
              </div>
              <div className="dli-right">
                <button className="btn btn-sm btn-secondary" onClick={() => setActivePage('taxregime')}>
                  Compare
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Planning Quick Actions Bar */}
      <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.07em', marginTop: '24px', marginBottom: '12px' }}>
        Planning Tools
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        <div className="card" style={{ cursor: 'pointer', textAlign: 'center', padding: '20px 14px' }} onClick={() => setActivePage('retirement')}>
          <div style={{ fontSize: '26px', marginBottom: '8px' }}>🏖️</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-bright)' }}>Retirement Planner</div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '4px' }}>Build & secure retirement corpus</div>
        </div>
        <div className="card" style={{ cursor: 'pointer', textAlign: 'center', padding: '20px 14px' }} onClick={() => setActivePage('buckets')}>
          <div style={{ fontSize: '26px', marginBottom: '8px' }}>🪣</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-bright)' }}>Bucket Strategy</div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '4px' }}>3-bucket asset rebalancing</div>
        </div>
        <div className="card" style={{ cursor: 'pointer', textAlign: 'center', padding: '20px 14px' }} onClick={() => setActivePage('coastfire')}>
          <div style={{ fontSize: '26px', marginBottom: '8px' }}>🏄</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-bright)' }}>Coast FIRE</div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '4px' }}>Find your coasting milestone</div>
        </div>
        <div className="card" style={{ cursor: 'pointer', textAlign: 'center', padding: '20px 14px' }} onClick={() => setActivePage('recurring')}>
          <div style={{ fontSize: '26px', marginBottom: '8px' }}>✈️</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-bright)' }}>Recurring Goals</div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '4px' }}>Car upgrades, vacations, appliances</div>
        </div>
        <div className="card" style={{ cursor: 'pointer', textAlign: 'center', padding: '20px 14px' }} onClick={() => setActivePage('fundsuggestions')}>
          <div style={{ fontSize: '26px', marginBottom: '8px' }}>📈</div>
          <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-bright)' }}>Category Suggests</div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', marginTop: '4px' }}>Goal-aligned category recommendations</div>
        </div>
      </div>
    </section>
  );
}
