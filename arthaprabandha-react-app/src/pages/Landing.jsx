import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';

export default function Landing() {
  const { handleLogin, handleDemo } = useContext(AppContext);

  // Modal states
  const [activeModal, setActiveModal] = useState(null); // 'login', 'signup', 'forgot'
  
  // Login form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Signup form states
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupPurpose, setSignupPurpose] = useState('');
  const [signupSubscription, setSignupSubscription] = useState('trial');
  const [signupDOB, setSignupDOB] = useState('');

  // Handle DOB input formatting to DD/MM/YYYY auto-inserting slashes
  const handleDOBChange = (e) => {
    let value = e.target.value;
    let digits = value.replace(/\D/g, '');
    let formatted = '';
    if (digits.length > 0) {
      formatted += digits.substring(0, 2);
      if (digits.length > 2) {
        formatted += '/' + digits.substring(2, 4);
        if (digits.length > 4) {
          formatted += '/' + digits.substring(4, 8);
        }
      }
    }
    setSignupDOB(formatted);
  };


  // Password strength check
  const getPasswordStrength = (val) => {
    if (!val) return { score: 0, label: '', color: '' };
    const checks = [
      val.length >= 8,
      val.length >= 10,
      /[A-Z]/.test(val) && /[0-9]/.test(val),
      /[^A-Za-z0-9]/.test(val)
    ];
    const score = checks.filter(Boolean).length;
    const labels = ['Too Short', 'Weak', 'Fair', 'Strong', 'Very Strong'];
    const colors = ['var(--danger)', 'var(--danger)', 'var(--accent2)', 'var(--accent)', 'var(--accent)'];
    return { score, label: labels[score], color: colors[score] };
  };

  const suStrength = getPasswordStrength(signupPassword);

  const onLoginSubmit = (e) => {
    e.preventDefault();
    handleLogin(loginEmail, loginPassword);
  };

  const onSignupSubmit = (e) => {
    e.preventDefault();
    // Simulate signup by logging in directly in this offline client prototype
    handleLogin(signupEmail, signupPassword);
  };

  const openSignupWithPlan = (plan) => {
    setSignupSubscription(plan);
    setActiveModal('signup');
  };

  return (
    <div style={{ fontFamily: 'var(--font)', background: 'var(--bg)', color: 'var(--text)', minHeight: '100vh' }}>
      
      {/* NAVIGATION */}
      <nav className="nav">
        <div className="nav-logo">
          <div className="nav-logo-mark">
            <svg viewBox="0 0 100 100">
              <path d="M 22 74 L 35 40 L 48 26 L 48 74" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 28 56 L 48 56" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 38 48 L 38 64" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 54 26 L 54 74" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 54 26 L 76 26 L 82 40 L 76 54 L 54 54" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="nav-logo-text">ArthaPrabandha</span>
        </div>
        <div className="nav-right">
          <button className="nav-btn nav-btn-ghost" onClick={() => setActiveModal('login')}>Login</button>
          <button className="nav-btn nav-btn-cta" onClick={() => setActiveModal('signup')}>Sign Up Free</button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="landing-sec" style={{ background: 'var(--bg)', paddingTop: '100px' }}>
        <div className="hero">
          <div className="hero-left">
            <div className="hero-tag">Built for Indian investors</div>
            <h1 className="hero-headline">
              Your Personal <em>Financial CFO</em>
            </h1>
            <p className="hero-sub">
              Take complete control of your finances — taxes, investments, goals, and net worth — all in one intelligent dashboard designed specifically for India.
            </p>
            <div className="hero-features">
              <div className="hero-feature">New vs Old Tax Regime optimiser with FY 2025–26 slabs</div>
              <div className="hero-feature">EPF, NPS, SGB, FD and Post Office scheme tracking</div>
              <div className="hero-feature">Goal-based investment mapping and SIP projection</div>
              <div className="hero-feature">Form 26AS reconciliation, advance tax, capital gains</div>
              <div className="hero-feature">Multi-entity & family profile management</div>
            </div>
            <div className="hero-ctas">
              <button className="btn-primary-landing" onClick={() => setActiveModal('signup')}>Get Started Free →</button>
              <button className="btn-outline-landing" onClick={handleDemo}>View Dashboard Demo</button>
            </div>
          </div>
          <div className="hero-visual">
            <div className="mockup-shell">
              <div className="mockup-topbar">
                <div className="mockup-dots">
                  <div className="mockup-dot" style={{ background: '#ff5f57' }}></div>
                  <div className="mockup-dot" style={{ background: '#febc2e' }}></div>
                  <div className="mockup-dot" style={{ background: '#28c840' }}></div>
                </div>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,.35)', marginLeft: '8px' }}>ArthaPrabandha · Dashboard</span>
              </div>
              <div className="mockup-body">
                <div className="m-card">
                  <div className="m-label">Net Worth</div>
                  <div className="m-val green">₹90.4L</div>
                  <div className="m-note">Assets − Liabilities</div>
                </div>
                <div className="m-card">
                  <div className="m-label">Monthly Surplus</div>
                  <div className="m-val green">₹2.7L</div>
                  <div className="m-note">Income − Expenses</div>
                </div>
                <div className="m-card">
                  <div className="m-label">Total Assets</div>
                  <div className="m-val">₹1.25Cr</div>
                  <div className="m-note">Across all categories</div>
                </div>
                <div className="m-card">
                  <div className="m-label">Tax Liability</div>
                  <div className="m-val amber">₹8.5L</div>
                  <div className="m-note">FY 2025–26</div>
                </div>
                <div className="m-divider"></div>
                <div className="m-card m-full">
                  <div className="m-label" style={{ marginBottom: '10px' }}>Investment Allocation</div>
                  <div className="m-bar-row">
                    <span style={{ width: '70px' }}>Equity</span>
                    <div className="m-bar"><div className="m-bar-fill" style={{ width: '55%', background: '#4ade80' }}></div></div>
                    <span>55%</span>
                  </div>
                  <div className="m-bar-row">
                    <span style={{ width: '70px' }}>Debt</span>
                    <div className="m-bar"><div className="m-bar-fill" style={{ width: '25%', background: '#60a5fa' }}></div></div>
                    <span>25%</span>
                  </div>
                  <div className="m-bar-row">
                    <span style={{ width: '70px' }}>Real Estate</span>
                    <div className="m-bar"><div className="m-bar-fill" style={{ width: '15%', background: '#fbbf24' }}></div></div>
                    <span>15%</span>
                  </div>
                  <div className="m-bar-row" style={{ marginBottom: '0' }}>
                    <span style={{ width: '70px' }}>Gold</span>
                    <div className="m-bar"><div className="m-bar-fill" style={{ width: '5%', background: '#a78bfa' }}></div></div>
                    <span>5%</span>
                  </div>
                  <div className="m-regime-badge">✓ New Regime saves ₹48,000 this year</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY ARTHAPRABANDHA SECTION */}
      <section className="landing-sec" style={{ background: 'var(--surface)' }}>
        <div className="section-inner">
          <div className="section-head center">
            <div className="section-label">Why ArthaPrabandha</div>
            <h2 className="section-title">Built for the Indian financial reality</h2>
            <p className="section-sub">
              Most finance apps ignore the complexity of Indian taxation, instruments and regulations. ArthaPrabandha doesn't.
            </p>
          </div>
          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon">⚖️</div>
              <div className="feature-title">New vs Old Regime Optimiser <span className="feature-new">New</span></div>
              <div className="feature-desc">Side-by-side FY 2025–26 comparison with all deductions. One click tells you exactly which regime to choose.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🏦</div>
              <div className="feature-title">EPF / NPS / SGB Tracking <span class="feature-new">New</span></div>
              <div className="feature-desc">Track EPF corpus with retirement projection, NPS Tier I & II with annuity calculation, and SGB coupon income.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📄</div>
              <div className="feature-title">Form 26AS Reconciliation <span className="feature-new">New</span></div>
              <div className="feature-desc">Reconcile TDS entries from all deductors before ITR filing. Mismatches flagged automatically.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👨‍👩‍👧</div>
              <div className="feature-title">Multi-Entity Management</div>
              <div className="feature-desc">Switch between Individual, Family, HUF, and Business entities. Each with isolated data.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <div className="feature-title">Goal-Investment Mapping</div>
              <div className="feature-desc">Link SIPs, MFs, and FDs to specific life goals. See exactly how funded each goal is.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <div className="feature-title">Emergency Fund + Estate <span className="feature-new">New</span></div>
              <div className="feature-desc">Track 6-month emergency corpus and manage nominations across all accounts with a will checklist.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📉</div>
              <div className="feature-title">Capital Gains Calculator <span className="feature-new">New</span></div>
              <div className="feature-desc">Auto-classify STCG/LTCG by holding period for equity, debt funds, property, gold and F&O.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💡</div>
              <div className="feature-title">Scenario Simulator</div>
              <div className="feature-desc">Model income changes, market crashes, early retirement, home purchase and education costs.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🏖️</div>
              <div className="feature-title">Retirement Planner <span className="feature-new">New</span></div>
              <div className="feature-desc">Full pre- and post-retirement planning with corpus calculator, up to 3 post-retirement income streams, and corpus health check.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🪣</div>
              <div className="feature-title">Bucket Strategy <span className="feature-new">New</span></div>
              <div className="feature-desc">3-bucket post-retirement asset allocation — liquid, medium, and growth — with optional equity glide path for safety.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🏄</div>
              <div className="feature-title">Coast FIRE Calculator <span className="feature-new">New</span></div>
              <div className="feature-desc">Find out exactly when your corpus is large enough to coast to retirement without investing another rupee.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">✈️</div>
              <div className="feature-title">Recurring Goals <span className="feature-new">New</span></div>
              <div className="feature-desc">Plan for holidays every 2 years, car upgrades every 5 years, appliances and more — with SIP calculation per goal.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <div className="feature-title">Fund Suggestions <span className="feature-new">New</span></div>
              <div className="feature-desc">Goal-aligned product category recommendations based on your risk profile and investment horizon. Like a PlumbLine for your goals.</div>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💸</div>
              <div className="feature-title">Cash Flow Summary <span className="feature-new">New</span></div>
              <div className="feature-desc">Annual investment cash flow in both independent (goal-wise) and unified portfolio models — see exactly what to invest and where.</div>
            </div>
          </div>
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section className="landing-sec" style={{ background: 'var(--bg)' }}>
        <div className="section-inner">
          <div className="section-head center">
            <div className="section-label">Who it's for</div>
            <h2 className="section-title">For anyone serious about their money</h2>
          </div>
          <div className="audience-grid">
            <div className="audience-card">
              <div className="audience-emoji">💼</div>
              <div className="audience-name">Salaried Professionals</div>
              <div className="audience-desc">Optimise salary structure, choose the right tax regime and plan 80C investments.</div>
            </div>
            <div className="audience-card">
              <div className="audience-emoji">🏢</div>
              <div className="audience-name">Business Owners</div>
              <div className="audience-desc">Manage personal and business finances separately with HUF and entity tracking.</div>
            </div>
            <div className="audience-card">
              <div className="audience-emoji">📊</div>
              <div className="audience-name">High-Net-Worth Investors</div>
              <div className="audience-desc">Multiple income sources, capital gains across asset classes and complex tax scenarios.</div>
            </div>
            <div className="audience-card">
              <div className="audience-emoji">👨‍👩‍👧‍👦</div>
              <div className="audience-name">Families Planning Together</div>
              <div className="audience-desc">Multi-member profiles, joint goal planning, nomination tracking and estate readiness.</div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section className="landing-sec" style={{ background: 'var(--surface)' }}>
        <div className="section-inner">
          <div className="section-head center">
            <div className="section-label">Pricing</div>
            <h2 className="section-title">Find your plan</h2>
            <p className="section-sub">Flexible tiers designed for every stage of your financial journey.</p>
          </div>
          <div className="pricing-grid">
            
            {/* TRIAL PLAN */}
            <div className="pricing-card">
              <div>
                <div className="pricing-plan">Trial</div>
                <div className="pricing-price">Free</div>
                <div className="pricing-period">14-day free trial</div>
                <ul className="pricing-features">
                  <li><span className="tick yes">✓</span> Basic net worth tracking</li>
                  <li><span className="tick yes">✓</span> Goal tracking (up to 3)</li>
                  <li><span className="tick yes">✓</span> Income & expense entry</li>
                  <li><span className="tick no">✕</span> Tax forecasting</li>
                  <li><span className="tick no">✕</span> Multi-entity management</li>
                </ul>
              </div>
              <button className="pricing-btn pricing-btn-outline" onClick={() => openSignupWithPlan('trial')}>
                Start Free Trial
              </button>
            </div>

            {/* SILVER PLAN */}
            <div className="pricing-card featured">
              <div className="pricing-popular">Most Popular</div>
              <div>
                <div className="pricing-plan">Silver</div>
                <div className="pricing-price"><sup>₹</sup>499</div>
                <div className="pricing-period">per year · ₹41/month</div>
                <ul className="pricing-features">
                  <li><span className="tick yes">✓</span> Everything in Trial</li>
                  <li><span className="tick yes">✓</span> New vs Old Regime comparator</li>
                  <li><span className="tick yes">✓</span> Tax forecasting & advance tax</li>
                  <li><span className="tick yes">✓</span> SIP, FD & investment tracking</li>
                  <li><span className="tick yes">✓</span> Retirement Planner & Coast FIRE</li>
                  <li><span className="tick no">✕</span> Multi-entity management</li>
                </ul>
              </div>
              <button className="pricing-btn pricing-btn-filled" onClick={() => openSignupWithPlan('silver')}>
                Choose Silver
              </button>
            </div>

            {/* GOLD PLAN */}
            <div className="pricing-card">
              <div>
                <div className="pricing-plan">Gold</div>
                <div className="pricing-price"><sup>₹</sup>1,499</div>
                <div className="pricing-period">per year · ₹125/month</div>
                <ul className="pricing-features">
                  <li><span className="tick yes">✓</span> Everything in Silver</li>
                  <li><span className="tick yes">✓</span> Multi-entity & family profiles</li>
                  <li><span className="tick yes">✓</span> 26AS reconciliation</li>
                  <li><span className="tick yes">✓</span> Capital gains & F&O tracking</li>
                  <li><span className="tick yes">✓</span> Bucket Strategy & Fund Suggestions</li>
                  <li><span className="tick yes">✓</span> Recurring Goals & Cash Flow Summary</li>
                  <li><span className="tick yes">✓</span> Priority support</li>
                </ul>
              </div>
              <button className="pricing-btn pricing-btn-outline" onClick={() => openSignupWithPlan('gold')}>
                Choose Gold
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* SECURITY SECTION */}
      <section className="landing-sec" style={{ background: 'var(--bg)' }}>
        <div className="section-inner">
          <div className="section-head center">
            <div className="section-label">Security & Privacy</div>
            <h2 className="section-title">Your data stays yours</h2>
          </div>
          <div className="security-grid">
            <div className="security-card">
              <div className="security-icon">🔐</div>
              <div className="security-title">AES-256 Encryption</div>
              <div className="security-desc">All data encrypted in transit and at rest with bank-grade standards.</div>
            </div>
            <div className="security-card">
              <div className="security-icon">👀</div>
              <div className="security-title">Read-Only Design</div>
              <div className="security-desc">We analyse your data — we never execute transactions or access bank accounts.</div>
            </div>
            <div className="security-card">
              <div className="security-icon">🚫</div>
              <div className="security-title">No Ads, Ever</div>
              <div className="security-desc">Your financial data is never sold or used for advertising.</div>
            </div>
            <div className="security-card">
              <div className="security-icon">🔒</div>
              <div className="security-title">Data Isolation</div>
              <div className="security-desc">Each profile's data is isolated and encrypted separately.</div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <p>© 2026 ArthaPrabandha — Your Personal Financial CFO. &nbsp;|&nbsp; <a href="#privacy">Privacy</a> &nbsp;·&nbsp; <a href="#terms">Terms</a></p>
      </footer>

      {/* ── MODALS ── */}

      {/* LOGIN MODAL */}
      <div className={`overlay ${activeModal === 'login' ? 'open' : ''}`}>
        <div className="modal-box-landing">
          <div className="modal-header">
            <div className="modal-header-left">
              <h2>Welcome back</h2>
              <p>Sign in to your ArthaPrabandha account</p>
            </div>
            <button className="modal-close-landing" onClick={() => setActiveModal(null)}>×</button>
          </div>
          <div className="modal-body-landing">
            <button className="social-btn" onClick={handleDemo}>
              🔑 Instant Demo Access (No Password)
            </button>
            <div className="divider-landing">or sign in with email</div>
            <form onSubmit={onLoginSubmit}>
              <div className="form-field" style={{ marginBottom: '14px' }}>
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-field" style={{ marginBottom: '14px' }}>
                <label>Password</label>
                <div className="password-wrap">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    placeholder="Your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                  >
                    {showLoginPassword ? '🙈' : '👁'}
                  </button>
                </div>
              </div>
              <div className="forgot-link" onClick={() => setActiveModal('forgot')}>
                Forgot password?
              </div>
              <button className="btn-full btn-full-primary" type="submit" style={{ marginTop: '10px' }}>
                Sign In →
              </button>
            </form>
          </div>
          <div className="modal-footer-landing">
            <div className="modal-switch">
              Don't have an account? <a onClick={() => setActiveModal('signup')}>Sign up free</a>
            </div>
          </div>
        </div>
      </div>

      {/* SIGNUP MODAL */}
      <div className={`overlay ${activeModal === 'signup' ? 'open' : ''}`}>
        <div className="modal-box-landing" style={{ maxHeight: '95vh', overflowY: 'auto' }}>
          <div className="modal-header">
            <div className="modal-header-left">
              <h2>Create your account</h2>
              <p>Free to start — no credit card needed</p>
            </div>
            <button className="modal-close-landing" onClick={() => setActiveModal(null)}>×</button>
          </div>
          <div className="modal-body-landing">
            <form onSubmit={onSignupSubmit}>
              <div className="form-field" style={{ marginBottom: '12px' }}>
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Yogesh Kolhe"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  required
                />
              </div>
              <div className="form-field" style={{ marginBottom: '12px' }}>
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-field" style={{ marginBottom: '12px' }}>
                <label>Mobile Number</label>
                <input
                  type="tel"
                  placeholder="9876543210"
                  value={signupPhone}
                  onChange={(e) => setSignupPhone(e.target.value)}
                  maxLength={10}
                />
              </div>
              <div className="form-field" style={{ marginBottom: '12px' }}>
                <label>Date of Birth *</label>
                <input
                  type="text"
                  placeholder="DD/MM/YYYY"
                  value={signupDOB}
                  onChange={handleDOBChange}
                  maxLength={10}
                  required
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface2)', color: 'var(--text)' }}
                />
              </div>
              <div className="form-field" style={{ marginBottom: '12px' }}>
                <label>Password</label>
                <div className="password-wrap">
                  <input
                    type={showSignupPassword ? 'text' : 'password'}
                    placeholder="Min. 8 characters"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowSignupPassword(!showSignupPassword)}
                  >
                    {showSignupPassword ? '🙈' : '👁'}
                  </button>
                </div>
                {signupPassword && (
                  <div className="pwd-strength">
                    <div className="pwd-bars">
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                           key={idx}
                           className="pwd-bar"
                           style={{
                             backgroundColor: idx <= suStrength.score ? suStrength.color : 'var(--surface2)'
                           }}
                        />
                      ))}
                    </div>
                    <div className="pwd-label" style={{ color: suStrength.color }}>
                      Password Strength: {suStrength.label}
                    </div>
                  </div>
                )}
              </div>
              <div className="form-row" style={{ marginBottom: '12px' }}>
                <div className="form-field">
                  <label>Purpose</label>
                  <select value={signupPurpose} onChange={(e) => setSignupPurpose(e.target.value)}>
                    <option value="">Select purpose</option>
                    <option value="personal">Manage Personal Finances</option>
                    <option value="clients">Manage Client Finances (Advisor)</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Subscription</label>
                  <select value={signupSubscription} onChange={(e) => setSignupSubscription(e.target.value)}>
                    <option value="trial">Trial (14 days free)</option>
                    <option value="silver">Silver — ₹499/year</option>
                    <option value="gold">Gold — ₹1,499/year</option>
                  </select>
                </div>
              </div>
              <button className="btn-full btn-full-primary" type="submit" style={{ marginTop: '10px' }}>
                Create Account →
              </button>
            </form>
          </div>
          <div className="modal-footer-landing">
            <div className="modal-switch">
              Already have an account? <a onClick={() => setActiveModal('login')}>Sign in</a>
            </div>
          </div>
        </div>
      </div>

      {/* FORGOT PASSWORD MODAL */}
      <div className={`overlay ${activeModal === 'forgot' ? 'open' : ''}`}>
        <div className="modal-box-landing">
          <div className="modal-header">
            <div className="modal-header-left">
              <h2>Reset password</h2>
              <p>We'll send a reset link to your email</p>
            </div>
            <button className="modal-close-landing" onClick={() => setActiveModal(null)}>×</button>
          </div>
          <div className="modal-body-landing">
            <p style={{ fontSize: '13.5px', color: 'var(--text2)', marginBottom: '14px', lineHeight: '1.5' }}>
              Enter your email address and we will send you a secure link to reset your account credentials.
            </p>
            <div className="form-field" style={{ marginBottom: '14px' }}>
              <label>Email Address</label>
              <input type="email" placeholder="you@example.com" />
            </div>
          </div>
          <div className="modal-footer-landing">
            <button className="btn-full btn-full-primary" onClick={() => {
              alert('Reset instructions sent to your email!');
              setActiveModal('login');
            }}>
              Send Reset Link
            </button>
            <button className="btn-full btn-full-ghost" onClick={() => setActiveModal('login')}>
              ← Back to Login
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
