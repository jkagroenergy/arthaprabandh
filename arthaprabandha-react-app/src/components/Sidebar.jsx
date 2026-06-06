import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';

export default function Sidebar() {
  const { 
    activePage, 
    setActivePage, 
    isSidebarCollapsed,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen
  } = useContext(AppContext);

  // Track which submenus are open
  const [openMenus, setOpenMenus] = useState({
    finances: false,
    goals: false,
    taxation: false,
    planning: false,
    risk: false
  });

  const toggleMenu = (menu) => {
    setOpenMenus(prev => ({
      ...prev,
      [menu]: !prev[menu]
    }));
  };

  const handleNav = (page) => {
    setActivePage(page);
    setIsMobileSidebarOpen(false);
  };

  const menuClass = (page) => {
    return activePage === page ? 'nav-child active' : 'nav-child';
  };

  return (
    <>
      <div 
        className={`sidebar-backdrop ${isMobileSidebarOpen ? 'open' : ''}`}
        onClick={() => setIsMobileSidebarOpen(false)}
      />
      <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''} ${isMobileSidebarOpen ? 'mobile-open' : ''}`}>

        <div className="sidebar-inner" style={{ paddingBottom: '32px' }}>
          <div style={{ padding: '8px 8px 4px' }}>
            <div 
              className={`nav-item ${activePage === 'dashboard' ? 'active' : ''}`}
              onClick={() => handleNav('dashboard')}
            >
              <svg className="ni-icon" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
                <rect x="1" y="1" width="7" height="7" rx="1.5"/>
                <rect x="10" y="1" width="7" height="7" rx="1.5"/>
                <rect x="1" y="10" width="7" height="7" rx="1.5"/>
                <rect x="10" y="10" width="7" height="7" rx="1.5"/>
              </svg>
              Dashboard
            </div>
          </div>

          {/* Finances */}
          <div className="nav-section">Finances</div>
          <div 
            className={`nav-parent ${openMenus.finances ? 'open' : ''}`}
            onClick={() => toggleMenu('finances')}
          >
            <svg className="ni-icon" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="9" cy="9" r="7"/>
              <path d="M9 5.5v3.5l2 2"/>
            </svg>
            Financial Details
            <svg className="caret" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 3l4 3-4 3"/>
            </svg>
          </div>
          <div className={`nav-children ${openMenus.finances ? 'open' : ''}`}>
            <div className={menuClass('bank')} onClick={() => handleNav('bank')}>Bank Accounts</div>
            <div className={menuClass('income')} onClick={() => handleNav('income')}>Income Details</div>
            <div className={menuClass('expense')} onClick={() => handleNav('expense')}>Expenses</div>
            <div className={menuClass('assets')} onClick={() => handleNav('assets')}>Asset Details</div>
            <div className={menuClass('liabilities')} onClick={() => handleNav('liabilities')}>Liabilities</div>
            <div className={menuClass('insurance')} onClick={() => handleNav('insurance')}>Insurance</div>
          </div>

          {/* Goals & Investments */}
          <div className="nav-section">Goals & Investments</div>
          <div 
            className={`nav-parent ${openMenus.goals ? 'open' : ''}`}
            onClick={() => toggleMenu('goals')}
          >
            <svg className="ni-icon" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="9" cy="9" r="7"/>
              <circle cx="9" cy="9" r="3.5"/>
              <circle cx="9" cy="9" r="1"/>
            </svg>
            Goals & Investments
            <svg className="caret" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 3l4 3-4 3"/>
            </svg>
          </div>
          <div className={`nav-children ${openMenus.goals ? 'open' : ''}`}>
            <div className={menuClass('goals')} onClick={() => handleNav('goals')}>Goals</div>
            <div className={menuClass('investments')} onClick={() => handleNav('investments')}>Investments</div>
            <div className={menuClass('sip')} onClick={() => handleNav('sip')}>SIP Tracking</div>
            <div className={menuClass('epf')} onClick={() => handleNav('epf')}>EPF / VPF / NPS</div>
            <div className={menuClass('fd')} onClick={() => handleNav('fd')}>FD / RD / Bonds</div>
            <div className={menuClass('goalmapping')} onClick={() => handleNav('goalmapping')}>Goal-Investment Map</div>
          </div>

          {/* Taxation */}
          <div className="nav-section">Taxation</div>
          <div 
            className={`nav-parent ${openMenus.taxation ? 'open' : ''}`}
            onClick={() => toggleMenu('taxation')}
          >
            <svg className="ni-icon" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 14l10-10M5 4h9v9"/>
            </svg>
            Taxation
            <svg className="caret" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 3l4 3-4 3"/>
            </svg>
          </div>
          <div className={`nav-children ${openMenus.taxation ? 'open' : ''}`}>
            <div className={menuClass('taxregime')} onClick={() => handleNav('taxregime')}>New vs Old Regime ⭐</div>
            <div className={menuClass('taxcalc')} onClick={() => handleNav('taxcalc')}>Tax Calculation</div>
            <div className={menuClass('advancetax')} onClick={() => handleNav('advancetax')}>Advance Tax</div>
            <div className={menuClass('savetax')} onClick={() => handleNav('savetax')}>Save Tax</div>
            <div className={menuClass('form26as')} onClick={() => handleNav('form26as')}>Form 26AS / AIS ⭐</div>
            <div className={menuClass('cg')} onClick={() => handleNav('cg')}>Capital Gains ⭐</div>
          </div>

          {/* Planning */}
          <div className="nav-section">Planning Tools</div>
          <div 
            className={`nav-parent ${openMenus.planning ? 'open' : ''}`}
            onClick={() => toggleMenu('planning')}
          >
            <svg className="ni-icon" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="2" y="3" width="14" height="12" rx="2"/>
              <path d="M6 3V1M12 3V1M2 7h14"/>
            </svg>
            Planning
            <svg className="caret" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 3l4 3-4 3"/>
            </svg>
          </div>
          <div className={`nav-children ${openMenus.planning ? 'open' : ''}`}>
            <div className={menuClass('budget')} onClick={() => handleNav('budget')}>Budget Planner ⭐</div>
            <div className={menuClass('emergency')} onClick={() => handleNav('emergency')}>Emergency Fund ⭐</div>
            <div className={menuClass('nomination')} onClick={() => handleNav('nomination')}>Nomination & Estate ⭐</div>
            <div className={menuClass('loanprepay')} onClick={() => handleNav('loanprepay')}>Loan Prepayment ⭐</div>
            <div className={menuClass('scenario')} onClick={() => handleNav('scenario')}>Scenario Simulator</div>
            <div className={menuClass('retirement')} onClick={() => handleNav('retirement')}>Retirement Planner ⭐</div>
            <div className={menuClass('buckets')} onClick={() => handleNav('buckets')}>Bucket Strategy ⭐</div>
            <div className={menuClass('coastfire')} onClick={() => handleNav('coastfire')}>Coast FIRE ⭐</div>
            <div className={menuClass('recurring')} onClick={() => handleNav('recurring')}>Recurring Goals ⭐</div>
            <div className={menuClass('fundsuggestions')} onClick={() => handleNav('fundsuggestions')}>Fund Suggestions ⭐</div>
            <div className={menuClass('cashflow')} onClick={() => handleNav('cashflow')}>Cash Flow Summary ⭐</div>
          </div>

          {/* Risk & Reports */}
          <div className="nav-section">Risk & Reports</div>
          <div 
            className={`nav-parent ${openMenus.risk ? 'open' : ''}`}
            onClick={() => toggleMenu('risk')}
          >
            <svg className="ni-icon" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M9 2L2 15h14L9 2z"/>
              <path d="M9 8v3M9 13v.5"/>
            </svg>
            Risk & Reports
            <svg className="caret" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 3l4 3-4 3"/>
            </svg>
          </div>
          <div className={`nav-children ${openMenus.risk ? 'open' : ''}`}>
            <div className={menuClass('riskprofile')} onClick={() => handleNav('riskprofile')}>Risk Profile</div>
            <div className={menuClass('creditscore')} onClick={() => handleNav('creditscore')}>CIBIL Score ⭐</div>
            <div className={menuClass('reports')} onClick={() => handleNav('reports')}>Financial Reports</div>
            <div className={menuClass('alerts')} onClick={() => handleNav('alerts')}>Alerts</div>
          </div>

          <div style={{ height: '1px', background: 'var(--border)', margin: '14px 16px' }} />

          <div 
            className={`nav-item ${activePage === 'entity' ? 'active' : ''}`}
            onClick={() => handleNav('entity')}
            style={{ margin: '4px 8px' }}
          >
            <svg className="ni-icon" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="9" cy="6" r="3"/>
              <path d="M3 15c0-3.31 2.69-6 6-6s6 2.69 6 6"/>
            </svg>
            Entity & Family
          </div>
        </div>
      </aside>
    </>
  );
}
