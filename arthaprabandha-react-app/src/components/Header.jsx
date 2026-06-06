import React, { useContext, useState, useRef, useEffect } from 'react';
import { AppContext } from '../context/AppContext';

export default function Header() {
  const { 
    activePage, 
    setActivePage, 
    entities, 
    activeEntityId, 
    switchProfile,
    isMobileSidebarOpen, 
    setIsMobileSidebarOpen,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
    handleLogout,
    showSetupWizard,
    setShowSetupWizard
  } = useContext(AppContext);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const settingsRef = useRef(null);

  const activeEntity = entities.find(e => e.id === activeEntityId) || entities[0];

  // Close dropdown on clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setIsSettingsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getPageTitle = () => {
    switch (activePage) {
      case 'dashboard': return 'Dashboard';
      case 'bank': return 'Bank Accounts';
      case 'income': return 'Income Sources';
      case 'expense': return 'Expenses';
      case 'assets': return 'Assets';
      case 'liabilities': return 'Liabilities';
      case 'insurance': return 'Insurance Contracts';
      case 'goals': return 'Goals';
      case 'investments': return 'Investments';
      case 'sip': return 'SIP Tracker';
      case 'epf': return 'EPF / NPS Retirement Corpus';
      case 'fd': return 'FD & Bonds Portfolio';
      case 'goalmapping': return 'Goal-Investment Mapper';
      case 'taxregime': return 'Regime Selector (FY 2025-26)';
      case 'taxcalc': return 'Income Tax Calculator';
      case 'advancetax': return 'Advance Tax Estimator';
      case 'savetax': return 'Tax Savings Planner';
      case 'form26as': return 'Form 26AS Matching';
      case 'cg': return 'Capital Gains Calculator';
      case 'budget': return '50/30/20 Budgeting';
      case 'emergency': return 'Emergency Fund Planner';
      case 'nomination': return 'Nomination & EstateWill';
      case 'loanprepay': return 'Loan Prepayment Simulator';
      case 'scenario': return 'Scenario Simulator';
      case 'retirement': return 'Pre-Retirement Planner';
      case 'retirement_post': return 'Post-Retirement Planner';
      case 'retirement_health': return 'Corpus Health Check';
      case 'buckets': return 'Bucket Allocation Strategy';
      case 'coastfire': return 'Coast FIRE Planner';
      case 'recurring': return 'Recurring Goals SIP';
      case 'fundsuggestions': return 'Asset Recommendations';
      case 'cashflow': return 'Unified Cash Flow Models';
      case 'riskprofile': return 'Risk Profile Analysis';
      case 'creditscore': return 'Credit Score Estimator';
      case 'reports': return 'Financial Report Generator';
      case 'alerts': return 'Action Center Alerts';
      case 'entity': return 'Entities & Profiles';
      default: return 'ArthaPrabandha';
    }
  };

  return (
    <header className="header" style={{ borderBottom: '1px solid var(--border)' }}>
      <div className="header-left">
        <div className="logo" style={{ cursor: 'pointer' }} onClick={() => setActivePage('dashboard')}>
          <div className="logo-mark">
            <svg viewBox="0 0 100 100">
              <path d="M 22 74 L 35 40 L 48 26 L 48 74" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 28 56 L 48 56" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 38 48 L 38 64" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 54 26 L 54 74" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 54 26 L 76 26 L 82 40 L 76 54 L 54 54" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="logo-text">ArthaPrabandha</span>
        </div>
        <button 
          className="hamburger" 
          onClick={() => {
            if (window.innerWidth <= 1024) {
              setIsMobileSidebarOpen(!isMobileSidebarOpen);
            } else {
              setIsSidebarCollapsed(!isSidebarCollapsed);
            }
          }}
        >
          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M2 4.5h14M2 9h14M2 13.5h14"/>
          </svg>
        </button>
      </div>

      <div className="header-right" style={{ gap: '14px' }}>
        <button 
          className="hdr-btn btn-sm" 
          onClick={() => setActivePage('alerts')}
          style={{ cursor: 'pointer' }}
        >
          🔔 <span className="mobile-hide">Alerts</span>
        </button>
        <button 
          className="hdr-btn btn-sm" 
          onClick={() => setActivePage('reports')}
          style={{ cursor: 'pointer' }}
        >
          📄 <span className="mobile-hide">Reports</span>
        </button>
 
        <div className="settings-container" ref={settingsRef} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <button 
            className="hdr-btn btn-sm" 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            style={{ cursor: 'pointer' }}
          >
            ⚙️ <span className="mobile-hide">Settings</span>
          </button>
          
          {isSettingsOpen && (
            <div className="entity-panel" style={{ display: 'block', top: '44px', right: 0, width: '240px', padding: '16px', zIndex: 999 }}>
              <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '8px', color: 'var(--text)' }}>
                App Preferences
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text2)' }}>Show Setup Wizard</span>
                <label className="switch" style={{ position: 'relative', display: 'inline-block', width: '36px', height: '20px', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={showSetupWizard} 
                    onChange={(e) => setShowSetupWizard(e.target.checked)}
                    style={{ opacity: 0, width: 0, height: 0 }}
                  />
                  <span style={{
                    position: 'absolute',
                    cursor: 'pointer',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: showSetupWizard ? 'var(--accent)' : '#475569',
                    borderRadius: '20px',
                    transition: '0.4s'
                  }}>
                    <span style={{
                      position: 'absolute',
                      content: '""',
                      height: '14px', width: '14px',
                      left: showSetupWizard ? '18px' : '4px',
                      bottom: '3px',
                      backgroundColor: 'white',
                      borderRadius: '50%',
                      transition: '0.4s'
                    }}></span>
                  </span>
                </label>
              </div>
            </div>
          )}
        </div>
 
        <div className="profile-switcher-container" ref={dropdownRef} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div 
            className="avatar" 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            style={{ 
              backgroundColor: activeEntity.color,
              cursor: 'pointer'
            }}
            title="Switch Profile"
          >
            {activeEntity.initials || activeEntity.name[0]}
          </div>
 
          {isDropdownOpen && (
            <div className="entity-panel" style={{ display: 'block', top: '44px', right: 0, zIndex: 999 }}>
              <div className="ep-header">
                <span className="ep-title">Switch profile</span>
                <span className="ep-active-label">Active</span>
              </div>
              <div className="ep-list">
                {entities.map(e => {
                  const isFamilyView = e.type === 'family';
                  const activeIndividualCount = entities.filter(ent => ent.id !== 'e2').length;
                  const isFamilyLocked = isFamilyView && activeIndividualCount < 2;
 
                  return (
                    <div 
                      key={e.id} 
                      className={`ep-item ${e.id === activeEntityId ? 'ep-active' : ''}`}
                      onClick={() => {
                        if (isFamilyLocked) {
                          alert('Family View is locked. Please add 2 or more active sub-entities under your profile scope first.');
                          return;
                        }
                        switchProfile(e.id);
                        setIsDropdownOpen(false);
                      }}
                      style={{
                        opacity: isFamilyLocked ? 0.45 : 1,
                        cursor: isFamilyLocked ? 'not-allowed' : 'pointer'
                      }}
                      title={isFamilyLocked ? 'Requires 2 or more active financial entities registered' : ''}
                    >
                      <div className="ep-avatar" style={{ background: `${e.color}15`, color: e.color }}>
                        {isFamilyLocked ? '🔒' : e.initials}
                      </div>
                      <div className="ep-info">
                        <div className="ep-name">
                          {e.name} {isFamilyLocked && <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginLeft: '4px' }}>🔒</span>}
                        </div>
                        <div className="ep-type" style={{ fontSize: '11px', textTransform: 'capitalize' }}>{e.type}</div>
                      </div>
                      {e.id === activeEntityId && <span className="ep-check">✓</span>}
                    </div>
                  );
                })}
              </div>
              <div className="ep-footer" style={{ borderTop: '1px solid var(--border)', padding: '10px 16px' }}>
                <button 
                  className="ep-manage-btn" 
                  onClick={() => {
                    setActivePage('entity');
                    setIsDropdownOpen(false);
                  }}
                  style={{ width: '100%' }}
                >
                  ⚙️ Manage Entities
                </button>
                <button 
                  className="ep-manage-btn" 
                  onClick={() => {
                    handleLogout();
                    setIsDropdownOpen(false);
                  }}
                  style={{ 
                    width: '100%', 
                    marginTop: '8px', 
                    background: 'rgba(239, 68, 68, 0.08)', 
                    borderColor: 'rgba(239, 68, 68, 0.15)', 
                    color: '#ef4444' 
                  }}
                >
                  🚪 Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
