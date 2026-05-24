import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

const ENTITIES_KEY = 'fc_entities_v2';
const ACTIVE_KEY = 'fc_active_entity';
const LOGGED_IN_KEY = 'fc_logged_in';

const DEFAULT_ENTITIES = [
  { id: 'e1', name: 'Self', type: 'individual', pan: 'APZPK3684C', notes: 'Personal profile', color: '#10b981', initials: 'S' },
  { id: 'e2', name: 'Family (Joint)', type: 'family', pan: 'FAMJK8832A', notes: 'Joint family portfolio', color: '#3b82f6', initials: 'FJ' },
  { id: 'e3', name: 'Kolhe HUF', type: 'huf', pan: 'HUFKK9923K', notes: 'HUF portfolio', color: '#f59e0b', initials: 'KH' }
];

const DEFAULT_RECORDS = {
  income: [
    {
      id: 'inc_1',
      type: 'salary',
      financialYear: 'FY 2026-27',
      grossSalary: 2400000,
      employer: 'Capgemini India',
      hra: 400000,
      special: 240000,
      pf: 180000,
      nps: 50000,
      vpf: 0,
      medical: 25000,
      tds: 210000,
      otherDeductions: 0,
      notes: 'Senior Consultant annual salary package'
    },
    {
      id: 'inc_2',
      type: 'rental',
      financialYear: 'FY 2026-27',
      grossRental: 420000,
      description: '2BHK Apartment, Banjara Hills',
      maintenance: 24000,
      propertyTax: 8000,
      insurance: 3000,
      repair: 15000,
      depreciation: 0,
      loanInterest: 120000,
      notes: 'Flat 2B tenant payout'
    },
    {
      id: 'inc_3',
      type: 'interest',
      financialYear: 'FY 2026-27',
      annualIncome: 60000,
      source: 'HDFC Bank Fixed Deposit',
      tds: 6000,
      freq: 'monthly',
      notes: 'Monthly FD Interest payout'
    },
    {
      id: 'inc_4',
      type: 'dividend',
      financialYear: 'FY 2026-27',
      annualIncome: 25000,
      source: 'TCS & Infosys Stocks',
      tds: 0,
      freq: 'annual',
      notes: 'Annual equity portfolio dividend'
    }
  ],
  expense: [
    { id: 'exp_1', source: 'Rent - Wakad Penthouse', cat: 'housing', amount: 48000, notes: 'Monthly rent' },
    { id: 'exp_2', source: 'Groceries & Household', cat: 'food', amount: 18000, notes: 'Reliance Smart' },
    { id: 'exp_3', source: 'Car Loan EMI (Brezza)', cat: 'emi', amount: 16500, notes: 'HDFC Bank' },
    { id: 'exp_4', source: 'Dining & Lifestyle', cat: 'entertainment', amount: 12000, notes: 'Weekend spending' },
    { id: 'exp_5', source: 'Broadband, Electricity & Gas', cat: 'utilities', amount: 6500, notes: 'Utilities' }
  ],
  bank: [
    {
      id: 'bnk_1',
      bank: 'ICICI Bank',
      type: 'savings',
      accno: '003501516299',
      ifsc: 'ICIC0001234',
      balance: 20000,
      holder: 'Yogesh Raghunath Kolhe',
      status: 'Active',
      openDate: '2024-01-15',
      history: [
        { date: '2026-03-01', balance: 18000 },
        { date: '2026-04-01', balance: 19000 },
        { date: '2026-05-01', balance: 20000 }
      ]
    },
    {
      id: 'bnk_2',
      bank: 'HDFC Bank',
      type: 'savings',
      accno: '50100531401231',
      ifsc: '23131\'1',
      balance: 27000,
      holder: 'Yogesh Raghunath Kolhe',
      status: 'Active',
      openDate: '2023-08-20',
      history: [
        { date: '2026-03-05', balance: 29000 },
        { date: '2026-04-05', balance: 28000 },
        { date: '2026-05-01', balance: 27000 }
      ]
    }
  ],
  assets: [
    { id: 'ast_1', name: 'Sai Mittal Wakad Flat', cat: 'real_estate', val: 5500000, currentVal: 7200000, buyDate: '2021-06-15', notes: '2 BHK Residential Property' },
    { id: 'ast_2', name: 'Mutual Funds (CAMS/Kfin)', cat: 'mutual_funds', val: 1200000, currentVal: 1680000, buyDate: '2022-04-10', notes: 'Equity & Hybrid Portfolio' },
    { id: 'ast_3', name: 'Sovereign Gold Bonds (SGB)', cat: 'gold', val: 200000, currentVal: 260000, buyDate: '2023-10-12', notes: 'SGB Series VI' }
  ],
  liabilities: [
    { id: 'liab_1', name: 'Home Loan - ICICI', type: 'home_loan', lender: 'ICICI Home Finance', principal: 3500000, rate: 8.65, emi: 31200, tenure: 240, paidMonths: 48, notes: 'Wakad house loan' },
    { id: 'liab_2', name: 'Car Loan - Brezza', type: 'car_loan', lender: 'HDFC Bank', principal: 800000, rate: 9.10, emi: 16500, tenure: 60, paidMonths: 18, notes: 'Maruti Suzuki Brezza' }
  ],
  insurance: [
    { id: 'ins_1', company: 'LIC of India', type: 'life', name: 'LIC Jeevan Anand', sumAssured: 2000000, premium: 32000, freq: 'annual', expiry: '2042-08-15', nominee: 'Jayshri Kolhe', notes: 'Endowment policy' },
    { id: 'ins_2', company: 'Star Health', type: 'health', name: 'Star Family Health Optima', sumAssured: 1000000, premium: 24000, freq: 'annual', expiry: '2027-02-18', nominee: 'Self / Joint', notes: 'Family floater' }
  ],
  goals: [
    { id: 'gol_1', name: 'Early Retirement', target: 50000000, horizon: 15, priority: 'high', notes: 'Coast FIRE target' },
    { id: 'gol_2', name: 'Vaidehi College Education', target: 3000000, horizon: 8, priority: 'high', notes: 'Higher studies fund' },
    { id: 'gol_3', name: 'Europe Family Vacation', target: 600000, horizon: 2, priority: 'medium', notes: '15-day family tour' }
  ],
  investments: [
    { id: 'inv_1', name: 'UTI Nifty 50 Index Fund', cat: 'equity_mf', value: 850000, expectedReturn: 12, notes: 'Core index fund' },
    { id: 'inv_2', name: 'Parag Parikh Flexi Cap Fund', cat: 'equity_mf', value: 530000, expectedReturn: 13, notes: 'Diversified equity' },
    { id: 'inv_3', name: 'SBI Equity Hybrid Fund', cat: 'hybrid_mf', value: 300000, expectedReturn: 10, notes: 'Conservative growth' }
  ],
  sip: [
    { id: 'sip_1', name: 'UTI Nifty 50 SIP', fundCat: 'equity_mf', monthlyAmt: 25000, date: '2026-05-10', expectedReturn: 12, notes: 'Monthly 10th' },
    { id: 'sip_2', name: 'Parag Parikh Flexi SIP', fundCat: 'equity_mf', monthlyAmt: 15000, date: '2026-05-15', expectedReturn: 13, notes: 'Monthly 15th' }
  ],
  fd: [
    { id: 'fd_1', bank: 'HDFC Bank', amount: 500000, rate: 7.25, tenure: 3, date: '2024-03-12', payoutFreq: 'monthly', nominee: 'Jayshri Kolhe' },
    { id: 'fd_2', bank: 'Canara Bank', amount: 300000, rate: 7.15, tenure: 2, date: '2025-01-20', payoutFreq: 'cumulative', nominee: 'Jayshri Kolhe' }
  ],
  tds26as: [
    { id: 'tds_1', deductor: 'Capgemini India Pvt Ltd', tan: 'MUMB02934D', incType: 'salary', amt: 560000, yourAmt: 560000, ay: '2026-27', mismatch: false },
    { id: 'tds_2', deductor: 'HDFC Bank Limited', tan: 'MUMB01234F', incType: 'fd_interest', amt: 36250, yourAmt: 36250, ay: '2026-27', mismatch: false }
  ],
  cg: [
    { id: 'cg_1', asset: '100 Shares of Reliance', type: 'equity', buyDate: '2024-02-10', sellDate: '2026-03-14', cost: 180000, sale: 290000, gain: 110000, taxType: 'LTCG @10%', taxAmt: 0 },
    { id: 'cg_2', asset: 'Gold Coins physical', type: 'gold', buyDate: '2025-05-12', sellDate: '2026-04-18', cost: 120000, sale: 155000, gain: 35000, taxType: 'STCG (Slab Rate)', taxAmt: 0 }
  ],
  nominees: [
    { id: 'nom_1', assetType: 'bank', assetName: 'HDFC Salary Account', nomineeName: 'Jayshri Kolhe', relation: 'Spouse', share: 100, status: 'Completed' },
    { id: 'nom_2', assetType: 'mutual_funds', assetName: 'All CAMS Portfolios', nomineeName: 'Jayshri Kolhe', relation: 'Spouse', share: 100, status: 'Completed' },
    { id: 'nom_3', assetType: 'real_estate', assetName: 'Sai Mittal Wakad Flat', nomineeName: 'Vaidehi Kolhe', relation: 'Daughter', share: 50, status: 'In Progress' }
  ],
  epf: { uan: '101137616329', emp: 15000, employer: 15000, balance: 820000, vpf: 5000, years: 22 },
  nps: { pran: '110137616329', t1: 340000, t2: 45000, monthly: 10000 },
  emergency: { expenses: 80000, liquid: 350000, months: 6 },
  creditscore: { score: 792, date: '2026-05-12', provider: 'CIBIL' },
  riskprofile: { score: 18, riskClass: 'Moderate-Aggressive', equityPct: 70, debtPct: 30 }
};

// Generates a separate large dataset for Family Joint
const FAMILY_RECORDS = {
  ...DEFAULT_RECORDS,
  income: [
    {
      id: 'inc_f1',
      type: 'salary',
      financialYear: 'FY 2026-27',
      grossSalary: 3000000,
      employer: 'Capgemini India Ltd',
      hra: 500000,
      special: 300000,
      pf: 216000,
      nps: 50000,
      vpf: 50000,
      medical: 30000,
      tds: 280000,
      otherDeductions: 0,
      notes: 'Principal Architect annual salary'
    },
    {
      id: 'inc_f2',
      type: 'rental',
      financialYear: 'FY 2026-27',
      grossRental: 504000,
      description: 'Pune Wakad Commercial Shop',
      maintenance: 36000,
      propertyTax: 12000,
      insurance: 5000,
      repair: 20000,
      depreciation: 40000,
      loanInterest: 180000,
      notes: 'Commercial shop lease payout'
    },
    {
      id: 'inc_f3',
      type: 'interest',
      financialYear: 'FY 2026-27',
      annualIncome: 144000,
      source: 'SBI & Canara Bond/FD Interest',
      tds: 14400,
      freq: 'monthly',
      notes: 'FD payouts'
    },
    {
      id: 'inc_f4',
      type: 'secondary',
      financialYear: 'FY 2026-27',
      annualIncome: 1140000,
      source: 'Jayshri Boutique Store',
      tds: 0,
      freq: 'monthly',
      notes: 'Net boutique business profits'
    }
  ],
  expense: [
    { id: 'exp_f1', source: 'Wakad Shop Maintenance', cat: 'housing', amount: 8000, notes: 'Society charges' },
    { id: 'exp_f2', source: 'Home Groceries & Food', cat: 'food', amount: 25000, notes: 'Monthly provision' },
    { id: 'exp_f3', source: 'Home Loan EMI', cat: 'emi', amount: 31200, notes: 'ICICI' },
    { id: 'exp_f4', source: 'Car Loan EMI', cat: 'emi', amount: 16500, notes: 'HDFC' },
    { id: 'exp_f5', source: 'Education & Kids Tuition', cat: 'education', amount: 15000, notes: 'School fee amortised' },
    { id: 'exp_f6', source: 'Family Lifestyle & Travel', cat: 'entertainment', amount: 20000, notes: 'Weekend + outings' }
  ],
  bank: [
    {
      id: 'bnk_f1',
      bank: 'HDFC Bank',
      type: 'salary',
      accno: '50100531405310',
      ifsc: 'HDFC0000104',
      balance: 520000,
      holder: 'Yogesh Kolhe',
      status: 'Active',
      openDate: '2022-04-10',
      history: [
        { date: '2026-03-01', balance: 500000 },
        { date: '2026-04-01', balance: 510000 },
        { date: '2026-05-01', balance: 520000 }
      ]
    },
    {
      id: 'bnk_f2',
      bank: 'Canara Bank',
      type: 'savings',
      accno: '6414101000649',
      ifsc: 'CNRB0006414',
      balance: 410000,
      holder: 'Jayshri Kolhe',
      status: 'Active',
      openDate: '2021-11-15',
      history: [
        { date: '2026-03-01', balance: 395000 },
        { date: '2026-04-01', balance: 405000 },
        { date: '2026-05-01', balance: 410000 }
      ]
    },
    {
      id: 'bnk_f3',
      bank: 'ICICI Bank',
      type: 'savings',
      accno: '003501516299',
      ifsc: 'ICIC0000035',
      balance: 180000,
      holder: 'Yogesh Kolhe',
      status: 'Active',
      openDate: '2023-01-20',
      history: [
        { date: '2026-03-01', balance: 175000 },
        { date: '2026-05-01', balance: 180000 }
      ]
    },
    {
      id: 'bnk_f4',
      bank: 'Punjab National Bank',
      type: 'savings',
      accno: '047700010092',
      ifsc: 'PUNB0047700',
      balance: 130000,
      holder: 'Jayshri Kolhe',
      status: 'Active',
      openDate: '2024-05-18',
      history: [
        { date: '2026-03-01', balance: 125000 },
        { date: '2026-05-01', balance: 130000 }
      ]
    }
  ],
  assets: [
    { id: 'ast_f1', name: 'Sai Mittal Wakad Flat', cat: 'real_estate', val: 5500000, currentVal: 7200000, buyDate: '2021-06-15' },
    { id: 'ast_f2', name: 'Pune Wakad Comm Shop', cat: 'real_estate', val: 4000000, currentVal: 5800000, buyDate: '2022-09-18' },
    { id: 'ast_f3', name: 'Family Mutual Funds', cat: 'mutual_funds', val: 2400000, currentVal: 3450000, buyDate: '2021-03-24' },
    { id: 'ast_f4', name: 'Gold Ornaments Physical', cat: 'gold', val: 600000, currentVal: 850000, buyDate: '2018-05-10' }
  ],
  liabilities: [
    { id: 'liab_f1', name: 'Home Loan - ICICI', type: 'home_loan', lender: 'ICICI Home Finance', principal: 3500000, rate: 8.65, emi: 31200, tenure: 240, paidMonths: 48 },
    { id: 'liab_f2', name: 'Car Loan - Brezza', type: 'car_loan', lender: 'HDFC Bank', principal: 800000, rate: 9.10, emi: 16500, tenure: 60, paidMonths: 18 }
  ],
  goals: [
    { id: 'gol_f1', name: 'Vaidehi Medical College', target: 7500000, horizon: 8, priority: 'high' },
    { id: 'gol_f2', name: 'Family Retirement Corpus', target: 80000000, horizon: 15, priority: 'high' },
    { id: 'gol_f3', name: 'Buy Luxury SUV', target: 2500000, horizon: 3, priority: 'medium' }
  ],
  investments: [
    { id: 'inv_f1', name: 'Index & Flexicaps MF', cat: 'equity_mf', value: 2150000, expectedReturn: 12.5 },
    { id: 'inv_f2', name: 'Direct Equity Stocks', cat: 'equity', value: 800000, expectedReturn: 14 },
    { id: 'inv_f3', name: 'Hybrid & Balanced Funds', cat: 'hybrid_mf', value: 500000, expectedReturn: 10 }
  ],
  sip: [
    { id: 'sip_f1', name: 'Large Cap Index SIP', fundCat: 'equity_mf', monthlyAmt: 45000, date: '2026-05-10', expectedReturn: 12.5 },
    { id: 'sip_f2', name: 'Mid Cap Growth SIP', fundCat: 'equity_mf', monthlyAmt: 25000, date: '2026-05-15', expectedReturn: 13.5 }
  ],
  fd: [
    { id: 'fd_f1', bank: 'PNB FD', amount: 800000, rate: 7.30, tenure: 3, date: '2024-11-10', payoutFreq: 'annual', nominee: 'Yogesh Kolhe' },
    { id: 'fd_f2', bank: 'Canara Bank FD', amount: 500000, rate: 7.20, tenure: 2, date: '2025-03-15', payoutFreq: 'cumulative', nominee: 'Yogesh Kolhe' }
  ],
  epf: { uan: '101137616329', emp: 15000, employer: 15000, balance: 1250000, vpf: 10000, years: 22 },
  nps: { pran: '110137616329', t1: 520000, t2: 80000, monthly: 15000 },
  emergency: { expenses: 130000, liquid: 650000, months: 6 },
  creditscore: { score: 805, date: '2026-05-12', provider: 'CIBIL' }
};

export const AppProvider = ({ children }) => {
  const [activePage, setActivePage] = useState(() => {
    const path = window.location.pathname;
    if (path === '/dashboard') {
      return 'dashboard';
    }
    return 'landing';
  });

  const [loggedIn, setLoggedIn] = useState(() => {
    const path = window.location.pathname;
    if (path === '/dashboard') {
      return true;
    }
    if (path === '/' || path === '/index.html') {
      return false;
    }
    return localStorage.getItem(LOGGED_IN_KEY) === 'true';
  });

  const [onboardingComplete, setOnboardingComplete] = useState(() => {
    return localStorage.getItem('fc_onboarding_complete') === 'true';
  });

  const [showSetupWizard, setShowSetupWizard] = useState(() => {
    return localStorage.getItem('fc_show_setup_wizard') === 'true';
  });

  const [entities, setEntities] = useState(() => {
    try {
      const stored = localStorage.getItem(ENTITIES_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_ENTITIES;
    } catch {
      return DEFAULT_ENTITIES;
    }
  });

  const [activeEntityId, setActiveEntityId] = useState(() => {
    const active = localStorage.getItem(ACTIVE_KEY);
    return active || DEFAULT_ENTITIES[0].id;
  });

  // Dynamic Family Aggregation Helper
  const getAggregatedFamilyRecords = (activeEntities) => {
    const aggregated = {
      income: [],
      expense: [],
      bank: [],
      assets: [],
      liabilities: [],
      insurance: [],
      goals: [],
      investments: [],
      sip: [],
      fd: [],
      tds26as: [],
      cg: [],
      nominees: []
    };

    activeEntities.forEach(ent => {
      if (ent.id === 'e2') return; // Skip Family joint entity itself
      
      let entRecords = null;
      const stored = localStorage.getItem(`fc_${ent.id}_records`);
      if (stored) {
        try {
          entRecords = JSON.parse(stored);
        } catch (e) {
          console.error("Error parsing records for ent", ent.id, e);
        }
      } else if (ent.id === 'e1') {
        // Fallback for self
        entRecords = DEFAULT_RECORDS;
      }
      
      if (entRecords) {
        Object.keys(aggregated).forEach(key => {
          if (Array.isArray(entRecords[key])) {
            const itemsWithEntity = entRecords[key].map(item => ({
              ...item,
              entityId: ent.id,
              entityName: ent.name,
              entityColor: ent.color
            }));
            aggregated[key] = [...aggregated[key], ...itemsWithEntity];
          } else if (entRecords[key] && typeof entRecords[key] === 'object' && !Array.isArray(entRecords[key])) {
            if (ent.id === 'e1' || !aggregated[key]) {
              aggregated[key] = { ...entRecords[key] };
            }
          }
        });
      }
    });
    
    return aggregated;
  };

  const [records, setRecords] = useState(() => {
    try {
      const active = localStorage.getItem(ACTIVE_KEY) || DEFAULT_ENTITIES[0].id;
      if (active === 'e2') {
        // We will initialize below in the useEffect, but for first render return something
        return FAMILY_RECORDS;
      }
      const stored = localStorage.getItem(`fc_${active}_records`);
      if (stored) return JSON.parse(stored);
      return active === 'e3' ? { ...DEFAULT_RECORDS, income: [], bank: [], assets: [], goals: [] } : DEFAULT_RECORDS;
    } catch {
      return DEFAULT_RECORDS;
    }
  });

  // Track profile switcher and toast notifications
  const [toast, setToast] = useState({ show: false, icon: '', message: '' });
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Global Grid Modal States
  const [showGridModal, setShowGridModal] = useState(false);
  const [gridModalType, setGridModalType] = useState('income');
  const [gridModalFY, setGridModalFY] = useState('FY 2026-27');

  const openGridModal = (type, year = 'FY 2026-27') => {
    setGridModalType(type);
    setGridModalFY(year);
    setShowGridModal(true);
  };

  // Sync state to local storage when configurations change
  useEffect(() => {
    localStorage.setItem('fc_onboarding_complete', onboardingComplete);
  }, [onboardingComplete]);

  useEffect(() => {
    localStorage.setItem('fc_show_setup_wizard', showSetupWizard);
  }, [showSetupWizard]);

  useEffect(() => {
    localStorage.setItem(ENTITIES_KEY, JSON.stringify(entities));
  }, [entities]);

  useEffect(() => {
    localStorage.setItem(ACTIVE_KEY, activeEntityId);
    if (activeEntityId === 'e2') {
      const aggregated = getAggregatedFamilyRecords(entities);
      setRecords(aggregated);
    } else {
      const storedRecords = localStorage.getItem(`fc_${activeEntityId}_records`);
      if (storedRecords) {
        setRecords(JSON.parse(storedRecords));
      } else {
        const initial = activeEntityId === 'e3' ? { ...DEFAULT_RECORDS, income: [], bank: [], assets: [], goals: [] } : DEFAULT_RECORDS;
        setRecords(initial);
        localStorage.setItem(`fc_${activeEntityId}_records`, JSON.stringify(initial));
      }
    }
  }, [activeEntityId, entities]);

  useEffect(() => {
    if (activeEntityId !== 'e2') {
      localStorage.setItem(`fc_${activeEntityId}_records`, JSON.stringify(records));
    }
  }, [records, activeEntityId]);

  useEffect(() => {
    localStorage.setItem(LOGGED_IN_KEY, loggedIn);
  }, [loggedIn]);

  // Synchronize on mount and handle Back/Forward browser navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/dashboard') {
        setLoggedIn(true);
        setActivePage('dashboard');
      } else if (path === '/' || path === '/index.html') {
        setLoggedIn(false);
        setActivePage('landing');
      }
    };

    window.addEventListener('popstate', handlePopState);

    // Check initial path on mount
    const initialPath = window.location.pathname;
    if (initialPath === '/' || initialPath === '/index.html') {
      setLoggedIn(false);
      setActivePage('landing');
      localStorage.setItem(LOGGED_IN_KEY, 'false');
    } else if (initialPath === '/dashboard') {
      setLoggedIn(true);
      setActivePage('dashboard');
      localStorage.setItem(LOGGED_IN_KEY, 'true');
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const triggerToast = (icon, message) => {
    setToast({ show: true, icon, message });
    setTimeout(() => {
      setToast({ show: false, icon: '', message: '' });
    }, 2800);
  };

  const handleLogin = (email, password) => {
    setLoggedIn(true);
    setActivePage('dashboard');
    window.history.pushState({}, '', '/dashboard');
    triggerToast('✓', 'Logged in successfully! Opening dashboard...');
  };

  const handleDemo = () => {
    setLoggedIn(true);
    setActivePage('dashboard');
    window.history.pushState({}, '', '/dashboard');
    triggerToast('🚀', 'Viewing live interactive dashboard demo');
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setActivePage('landing');
    window.history.pushState({}, '', '/');
    triggerToast('👋', 'Logged out successfully');
  };

  const switchProfile = (id) => {
    setActiveEntityId(id);
    const profile = entities.find(e => e.id === id);
    triggerToast('✓', `Switched to profile: ${profile?.name}`);
  };

  const addEntity = (name, type, pan, notes) => {
    const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const colors = { individual: '#10b981', family: '#3b82f6', huf: '#f59e0b', business: '#64748b' };
    const color = colors[type] || '#64748b';
    const newEnt = {
      id: 'e_' + Date.now(),
      name,
      type,
      pan,
      notes,
      color,
      initials
    };
    const updated = [...entities, newEnt];
    setEntities(updated);
    switchProfile(newEnt.id);
    triggerToast('🎉', `Entity "${name}" created successfully`);
  };

  const deleteEntity = (id) => {
    if (entities.length <= 1) {
      triggerToast('❌', 'Cannot delete the only remaining profile');
      return;
    }
    const updated = entities.filter(e => e.id !== id);
    setEntities(updated);
    if (activeEntityId === id) {
      switchProfile(updated[0].id);
    }
    // Remove isolated storage
    localStorage.removeItem(`fc_${id}_records`);
    triggerToast('🗑', 'Profile deleted');
  };

  const updateEntity = (id, data) => {
    setEntities(prev => prev.map(ent => {
      if (ent.id === id) {
        const name = data.name !== undefined ? data.name : ent.name;
        const type = data.type !== undefined ? data.type : ent.type;
        const initials = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
        const colors = { individual: '#10b981', family: '#3b82f6', huf: '#f59e0b', business: '#64748b' };
        const color = colors[type] || ent.color;
        return {
          ...ent,
          ...data,
          initials,
          color
        };
      }
      return ent;
    }));
    triggerToast('✓', 'Profile updated successfully');
  };

  // saveOnboardingEntities registers family member scopes and HUF
  const saveOnboardingEntities = (familyMembers, selectedScopes, addHuf, hufEntities = []) => {
    const baseEntities = [
      { id: 'e1', name: 'Self', type: 'individual', pan: 'APZPK3684C', notes: 'Personal profile', color: '#10b981', initials: 'S' },
      { id: 'e2', name: 'Family (Joint)', type: 'family', pan: 'FAMJK8832A', notes: 'Joint family portfolio', color: '#3b82f6', initials: 'FJ' }
    ];
    
    const addedFamily = familyMembers.filter(m => selectedScopes.includes(m.id)).map(m => {
      const initials = m.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
      const relationshipColors = {
        'spouse': '#ec4899',
        'father': '#6366f1',
        'mother': '#8b5cf6',
        'child': '#06b6d4'
      };
      const color = relationshipColors[m.relationship.toLowerCase()] || '#64748b';
      return {
        id: m.id,
        name: m.name,
        type: 'individual',
        pan: m.pan || 'PAN' + Math.random().toString(36).substring(2, 9).toUpperCase(),
        notes: `${m.relationship} profile. DOB: ${m.dob}`,
        color,
        initials,
        relationship: m.relationship
      };
    });

    let updated = [...baseEntities, ...addedFamily];

    if (addHuf) {
      if (hufEntities && hufEntities.length > 0) {
        hufEntities.forEach((huf, index) => {
          const initials = huf.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
          updated.push({
            id: `huf_${Date.now()}_${index}`,
            name: huf.name,
            type: 'huf',
            pan: huf.pan || 'PAN' + Math.random().toString(36).substring(2, 9).toUpperCase(),
            notes: `Karta: ${huf.karta}. Members: ${huf.members ? huf.members.map(mem => mem.name).join(', ') : 'Self'}`,
            color: '#f59e0b',
            initials: initials || 'H',
            karta: huf.karta,
            members: huf.members
          });
        });
      } else {
        // Fallback for default single HUF
        updated.push({
          id: 'e3',
          name: 'Kolhe HUF',
          type: 'huf',
          pan: 'HUFKK9923K',
          notes: 'HUF portfolio. Karta: Yogesh Kolhe',
          color: '#f59e0b',
          initials: 'KH',
          karta: 'Yogesh Kolhe',
          members: []
        });
      }
    }

    setEntities(updated);
    localStorage.setItem(ENTITIES_KEY, JSON.stringify(updated));
    triggerToast('🎉', 'Profile scopes registered successfully');
  };

  // CRUD utilities for sub-records - disabled during consolidated Family View (e2)
  const addRecord = (key, data) => {
    if (activeEntityId === 'e2') {
      triggerToast('⚠️', 'Family View is read-only. Switch profile to edit.');
      return;
    }
    const id = 'rec_' + Date.now();
    const newRecord = { id, ...data };
    setRecords(prev => ({
      ...prev,
      [key]: [...(prev[key] || []), newRecord]
    }));
    triggerToast('✓', 'Record added successfully');
  };

  const updateRecord = (key, id, data) => {
    if (activeEntityId === 'e2') {
      triggerToast('⚠️', 'Family View is read-only. Switch profile to edit.');
      return;
    }
    setRecords(prev => ({
      ...prev,
      [key]: (prev[key] || []).map(r => r.id === id ? { ...r, ...data } : r)
    }));
    triggerToast('✓', 'Record updated successfully');
  };

  const deleteRecord = (key, id) => {
    if (activeEntityId === 'e2') {
      triggerToast('⚠️', 'Family View is read-only. Switch profile to edit.');
      return;
    }
    setRecords(prev => ({
      ...prev,
      [key]: (prev[key] || []).filter(r => r.id !== id)
    }));
    triggerToast('🗑', 'Record removed');
  };

  const updateConfigObject = (key, config) => {
    if (activeEntityId === 'e2') {
      triggerToast('⚠️', 'Family View is read-only. Switch profile to edit.');
      return;
    }
    setRecords(prev => ({
      ...prev,
      [key]: { ...prev[key], ...config }
    }));
    triggerToast('✓', 'Settings updated');
  };

  return (
    <AppContext.Provider value={{
      activePage,
      setActivePage,
      loggedIn,
      setLoggedIn,
      onboardingComplete,
      setOnboardingComplete,
      showSetupWizard,
      setShowSetupWizard,
      entities,
      setEntities,
      activeEntityId,
      records,
      toast,
      triggerToast,
      isSidebarCollapsed,
      setIsSidebarCollapsed,
      isMobileSidebarOpen,
      setIsMobileSidebarOpen,
      handleLogin,
      handleDemo,
      handleLogout,
      switchProfile,
      addEntity,
      deleteEntity,
      updateEntity,
      saveOnboardingEntities,
      addRecord,
      updateRecord,
      deleteRecord,
      updateConfigObject,
      showGridModal,
      setShowGridModal,
      gridModalType,
      setGridModalType,
      gridModalFY,
      setGridModalFY,
      openGridModal
    }}>
      {children}
    </AppContext.Provider>
  );
};
