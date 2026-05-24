import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../../context/AppContext';

const EXPENSE_GROUPS = [
  {
    title: 'House Maintenance & Running Expenses',
    icon: '🏠',
    categories: [
      'Home Maintenance', 'Utilities', 'Property Tax',
      'Home Insurance', 'Servant/Staff', 'Household Items'
    ]
  },
  {
    title: 'Kids & Schooling Expenses',
    icon: '👥',
    categories: [
      'School Fees', 'Tuition/Coaching', 'School Supplies',
      'Extracurricular', 'Kids Medical', 'Allowance'
    ]
  },
  {
    title: 'Regular Household Running Expenses',
    icon: '💰',
    categories: [
      'Groceries', 'Cooking Gas', 'Cleaning Supplies',
      'Cooking Oil/Spices', 'Personal Hygiene', 'Laundry/Dry Cleaning'
    ]
  },
  {
    title: 'Transportation & Other',
    icon: '🚗',
    categories: [
      'Vehicle Maintenance', 'Fuel', 'Insurance (Other)',
      'Medical/Healthcare', 'Entertainment', 'Other'
    ]
  }
];

const getAnnualMultiplier = (freq) => {
  switch (freq) {
    case 'Monthly': return 12;
    case 'Quarterly': return 4;
    case 'Half-Yearly': return 2;
    case 'Yearly': return 1;
    default: return 0;
  }
};

const fmtINR = (val) => {
  if (val === undefined || val === null || isNaN(val)) return '₹0';
  return '₹' + Math.round(val).toLocaleString('en-IN');
};

export default function CommonAddModal({ 
  isOpen, 
  modalType, 
  editingRecord, 
  onClose 
}) {
  const {
    addRecord,
    updateRecord,
    triggerToast
  } = useContext(AppContext);

  // Form states
  const [bankForm, setBankForm] = useState({
    bank: '',
    type: 'savings',
    accno: '',
    ifsc: '',
    isJoint: 'No (Single Account)',
    balance: '',
    branch: '',
    isPrimary: 'No',
    holder: '',
    notes: '',
    status: 'Active',
    openDate: new Date().toISOString().split('T')[0]
  });

  // Income Ledger form states
  const [incomeType, setIncomeType] = useState('salary');
  const [salaryForm, setSalaryForm] = useState({
    employer: '',
    grossSalary: '',
    hra: '',
    special: '',
    pf: '',
    nps: '',
    vpf: '',
    medical: '',
    tds: '',
    otherDeductions: '',
    financialYear: 'FY 2026-27',
    notes: ''
  });

  const [rentalForm, setRentalForm] = useState({
    grossRental: '',
    description: '',
    maintenance: '',
    propertyTax: '',
    insurance: '',
    repair: '',
    depreciation: '',
    loanInterest: '',
    financialYear: 'FY 2026-27',
    notes: ''
  });

  const [otherIncomeForm, setOtherIncomeForm] = useState({
    annualIncome: '',
    source: '',
    tds: '',
    freq: 'annual',
    financialYear: 'FY 2026-27',
    notes: ''
  });

  // Expense form states
  const [expenseCategory, setExpenseCategory] = useState('Home Maintenance');
  const [expenseForm, setExpenseForm] = useState({
    description: '',
    amount: '',
    actualAmount: '',
    frequency: '',
    dueDate: '',
    priority: 'Medium',
    purpose: 'regular',
    notes: ''
  });

  // Asset form states
  const [assetForm, setAssetForm] = useState({
    name: '',
    cat: 'real_estate',
    subcat: 'Residential Property',
    qty: 1,
    purchasePrice: '',
    currentPrice: '',
    buyDate: '',
    status: 'active',
    notes: ''
  });

  // Liability form states
  const [liabilityForm, setLiabilityForm] = useState({
    id: '',
    name: '',
    accNo: '',
    principal: '',
    pendingAmount: '',
    rate: '',
    emi: '',
    startDate: '',
    maturityDate: '',
    status: 'Active',
    closureDate: '',
    notes: '',
    cat: 'loans',
    subcat: 'Home Loan'
  });

  // Insurance form states
  const [insuranceForm, setInsuranceForm] = useState({
    company: '',
    type: 'life',
    name: '',
    sumAssured: '',
    premium: '',
    freq: 'annual',
    expiry: '',
    renewalDate: '',
    nominee: '',
    policyNo: '',
    notes: ''
  });

  // Prefill hook
  useEffect(() => {
    if (!isOpen) return;

    if (editingRecord) {
      if (modalType === 'bank') {
        setBankForm({
          bank: editingRecord.bank || '',
          type: editingRecord.type || 'savings',
          accno: editingRecord.accno || '',
          ifsc: editingRecord.ifsc || '',
          isJoint: editingRecord.isJoint || 'No (Single Account)',
          balance: editingRecord.balance !== undefined ? String(editingRecord.balance) : '',
          branch: editingRecord.branch || '',
          isPrimary: editingRecord.isPrimary || 'No',
          holder: editingRecord.holder || '',
          notes: editingRecord.notes || '',
          status: editingRecord.status || 'Active',
          openDate: editingRecord.openDate || new Date().toISOString().split('T')[0]
        });
      } else if (modalType === 'income') {
        setIncomeType(editingRecord.type || 'salary');
        if (editingRecord.type === 'salary') {
          setSalaryForm({
            employer: editingRecord.employer || '',
            grossSalary: editingRecord.grossSalary !== undefined ? String(editingRecord.grossSalary) : '',
            hra: editingRecord.hra !== undefined ? String(editingRecord.hra) : '',
            special: editingRecord.special !== undefined ? String(editingRecord.special) : '',
            pf: editingRecord.pf !== undefined ? String(editingRecord.pf) : '',
            nps: editingRecord.nps !== undefined ? String(editingRecord.nps) : '',
            vpf: editingRecord.vpf !== undefined ? String(editingRecord.vpf) : '',
            medical: editingRecord.medical !== undefined ? String(editingRecord.medical) : '',
            tds: editingRecord.tds !== undefined ? String(editingRecord.tds) : '',
            otherDeductions: editingRecord.otherDeductions !== undefined ? String(editingRecord.otherDeductions) : '',
            financialYear: editingRecord.financialYear || 'FY 2026-27',
            notes: editingRecord.notes || ''
          });
        } else if (editingRecord.type === 'rental') {
          setRentalForm({
            grossRental: editingRecord.grossRental !== undefined ? String(editingRecord.grossRental) : '',
            description: editingRecord.description || '',
            maintenance: editingRecord.maintenance !== undefined ? String(editingRecord.maintenance) : '',
            propertyTax: editingRecord.propertyTax !== undefined ? String(editingRecord.propertyTax) : '',
            insurance: editingRecord.insurance !== undefined ? String(editingRecord.insurance) : '',
            repair: editingRecord.repair !== undefined ? String(editingRecord.repair) : '',
            depreciation: editingRecord.depreciation !== undefined ? String(editingRecord.depreciation) : '',
            loanInterest: editingRecord.loanInterest !== undefined ? String(editingRecord.loanInterest) : '',
            financialYear: editingRecord.financialYear || 'FY 2026-27',
            notes: editingRecord.notes || ''
          });
        } else {
          setOtherIncomeForm({
            annualIncome: editingRecord.annualIncome !== undefined ? String(editingRecord.annualIncome) : '',
            source: editingRecord.source || '',
            tds: editingRecord.tds !== undefined ? String(editingRecord.tds) : '',
            freq: editingRecord.freq || 'annual',
            financialYear: editingRecord.financialYear || 'FY 2026-27',
            notes: editingRecord.notes || ''
          });
        }
      } else if (modalType === 'expense') {
        setExpenseCategory(editingRecord.category || 'Home Maintenance');
        setExpenseForm({
          description: editingRecord.description || '',
          amount: editingRecord.amount !== undefined ? String(editingRecord.amount) : '',
          actualAmount: editingRecord.actualAmount !== undefined ? String(editingRecord.actualAmount) : '',
          frequency: editingRecord.frequency || '',
          dueDate: editingRecord.dueDate || '',
          priority: editingRecord.priority || 'Medium',
          purpose: editingRecord.purpose || 'regular',
          notes: editingRecord.notes || ''
        });
      } else if (modalType === 'assets') {
        setAssetForm({
          name: editingRecord.name || editingRecord.description || '',
          cat: editingRecord.cat || 'real_estate',
          subcat: editingRecord.subcat || 'Residential Property',
          qty: editingRecord.qty !== undefined ? editingRecord.qty : 1,
          purchasePrice: editingRecord.purchasePrice !== undefined ? String(editingRecord.purchasePrice) : (editingRecord.val !== undefined ? String(editingRecord.val) : ''),
          currentPrice: editingRecord.currentPrice !== undefined ? String(editingRecord.currentPrice) : (editingRecord.currentVal !== undefined ? String(editingRecord.currentVal) : ''),
          buyDate: editingRecord.buyDate || '',
          status: editingRecord.status || 'active',
          notes: editingRecord.notes || ''
        });
      } else if (modalType === 'liabilities') {
        setLiabilityForm({
          id: editingRecord.id || '',
          name: editingRecord.name || editingRecord.lender || '',
          accNo: editingRecord.accNo || '',
          principal: editingRecord.principal !== undefined ? String(editingRecord.principal) : '',
          pendingAmount: editingRecord.pendingAmount !== undefined ? String(editingRecord.pendingAmount) : '',
          rate: editingRecord.rate !== undefined ? String(editingRecord.rate) : '',
          emi: editingRecord.emi !== undefined ? String(editingRecord.emi) : '',
          startDate: editingRecord.startDate || editingRecord.buyDate || '',
          maturityDate: editingRecord.maturityDate || '',
          status: editingRecord.status || 'Active',
          closureDate: editingRecord.closureDate || '',
          notes: editingRecord.notes || '',
          cat: editingRecord.cat || 'loans',
          subcat: editingRecord.subcat || 'Home Loan'
        });
      } else if (modalType === 'insurance') {
        setInsuranceForm({
          company: editingRecord.company || editingRecord.insurer || '',
          type: editingRecord.type || 'life',
          name: editingRecord.name || '',
          sumAssured: editingRecord.sumAssured !== undefined ? String(editingRecord.sumAssured) : '',
          premium: editingRecord.premium !== undefined ? String(editingRecord.premium) : '',
          freq: editingRecord.freq || 'annual',
          expiry: editingRecord.expiry || editingRecord.renewalDate || '',
          renewalDate: editingRecord.renewalDate || editingRecord.expiry || '',
          nominee: editingRecord.nominee || '',
          policyNo: editingRecord.policyNo || '',
          notes: editingRecord.notes || ''
        });
      }
    } else {
      // Default initial states when adding new record
      setBankForm({
        bank: '',
        type: 'savings',
        accno: '',
        ifsc: '',
        isJoint: 'No (Single Account)',
        balance: '',
        branch: '',
        isPrimary: 'No',
        holder: '',
        notes: '',
        status: 'Active',
        openDate: new Date().toISOString().split('T')[0]
      });
      setIncomeType('salary');
      setSalaryForm({ employer: '', grossSalary: '', hra: '', special: '', pf: '', nps: '', vpf: '', medical: '', tds: '', otherDeductions: '', financialYear: 'FY 2026-27', notes: '' });
      setRentalForm({ grossRental: '', description: '', maintenance: '', propertyTax: '', insurance: '', repair: '', depreciation: '', loanInterest: '', financialYear: 'FY 2026-27', notes: '' });
      setOtherIncomeForm({ annualIncome: '', source: '', tds: '', freq: 'annual', financialYear: 'FY 2026-27', notes: '' });
      
      setExpenseCategory('Home Maintenance');
      setExpenseForm({
        description: '',
        amount: '',
        actualAmount: '',
        frequency: '',
        dueDate: '',
        priority: 'Medium',
        purpose: 'regular',
        notes: ''
      });
      setAssetForm({
        name: '',
        cat: 'real_estate',
        subcat: 'Residential Property',
        qty: 1,
        purchasePrice: '',
        currentPrice: '',
        buyDate: '',
        status: 'active',
        notes: ''
      });
      setLiabilityForm({
        id: '',
        name: '',
        accNo: '',
        principal: '',
        pendingAmount: '',
        rate: '',
        emi: '',
        startDate: '',
        maturityDate: '',
        status: 'Active',
        closureDate: '',
        notes: '',
        cat: 'loans',
        subcat: 'Home Loan'
      });
      setInsuranceForm({
        company: '',
        type: 'life',
        name: '',
        sumAssured: '',
        premium: '',
        freq: 'annual',
        expiry: '',
        renewalDate: '',
        nominee: '',
        policyNo: '',
        notes: ''
      });
    }
  }, [isOpen, modalType, editingRecord]);

  if (!isOpen) return null;

  // Form Submits
  const handleBankSubmit = (e) => {
    e.preventDefault();
    const balanceVal = parseFloat(bankForm.balance) || 0;
    const dateVal = bankForm.openDate || new Date().toISOString().split('T')[0];

    const payload = {
      ...bankForm,
      balance: balanceVal,
      status: bankForm.status || 'Active',
      openDate: dateVal
    };

    if (editingRecord) {
      let updatedHistory = [...(editingRecord.history || [])];
      const balanceChanged = balanceVal !== editingRecord.balance;
      if (balanceChanged) {
        const today = new Date().toISOString().split('T')[0];
        const existingIdx = updatedHistory.findIndex(h => h.date === today);
        if (existingIdx > -1) {
          updatedHistory[existingIdx].balance = balanceVal;
        } else {
          updatedHistory.push({ date: today, balance: balanceVal });
        }
        updatedHistory.sort((a, b) => new Date(a.date) - new Date(b.date));
      }
      payload.history = updatedHistory;
      updateRecord('bank', editingRecord.id, payload);
    } else {
      payload.history = [{ date: dateVal, balance: balanceVal }];
      addRecord('bank', payload);
    }
    onClose();
  };

  const handleIncomeSubmit = (e) => {
    e.preventDefault();
    let payload = {
      type: incomeType
    };

    if (incomeType === 'salary') {
      payload = {
        ...payload,
        employer: salaryForm.employer,
        grossSalary: parseFloat(salaryForm.grossSalary) || 0,
        hra: parseFloat(salaryForm.hra) || 0,
        special: parseFloat(salaryForm.special) || 0,
        pf: parseFloat(salaryForm.pf) || 0,
        nps: parseFloat(salaryForm.nps) || 0,
        vpf: parseFloat(salaryForm.vpf) || 0,
        medical: parseFloat(salaryForm.medical) || 0,
        tds: parseFloat(salaryForm.tds) || 0,
        otherDeductions: parseFloat(salaryForm.otherDeductions) || 0,
        financialYear: salaryForm.financialYear,
        notes: salaryForm.notes
      };
    } else if (incomeType === 'rental') {
      payload = {
        ...payload,
        grossRental: parseFloat(rentalForm.grossRental) || 0,
        description: rentalForm.description,
        maintenance: parseFloat(rentalForm.maintenance) || 0,
        propertyTax: parseFloat(rentalForm.propertyTax) || 0,
        insurance: parseFloat(rentalForm.insurance) || 0,
        repair: parseFloat(rentalForm.repair) || 0,
        depreciation: parseFloat(rentalForm.depreciation) || 0,
        loanInterest: parseFloat(rentalForm.loanInterest) || 0,
        financialYear: rentalForm.financialYear,
        notes: rentalForm.notes
      };
    } else {
      payload = {
        ...payload,
        annualIncome: parseFloat(otherIncomeForm.annualIncome) || 0,
        source: otherIncomeForm.source,
        tds: parseFloat(otherIncomeForm.tds) || 0,
        freq: otherIncomeForm.freq,
        financialYear: otherIncomeForm.financialYear,
        notes: otherIncomeForm.notes
      };
    }

    if (editingRecord) {
      updateRecord('income', editingRecord.id, payload);
    } else {
      addRecord('income', payload);
    }
    onClose();
  };

  const handleExpenseSubmit = (e) => {
    e.preventDefault();
    const amountVal = parseFloat(expenseForm.amount) || 0;
    const actualAmountVal = parseFloat(expenseForm.actualAmount) || 0;
    const multiplier = getAnnualMultiplier(expenseForm.frequency);
    const annualAmountVal = amountVal * multiplier;
    const annualActualAmountVal = actualAmountVal * multiplier;

    const payload = {
      category: expenseCategory,
      description: expenseForm.description,
      frequency: expenseForm.frequency,
      amount: amountVal,
      actualAmount: actualAmountVal,
      annualAmount: annualAmountVal,
      annualActualAmount: annualActualAmountVal,
      dueDate: expenseForm.dueDate,
      priority: expenseForm.priority,
      purpose: expenseForm.purpose,
      notes: expenseForm.notes,
      financialYear: editingRecord ? editingRecord.financialYear : 'FY 2026-27'
    };

    if (editingRecord) {
      updateRecord('expense', editingRecord.id, payload);
    } else {
      addRecord('expense', payload);
    }
    onClose();
  };

  const handleAssetSubmit = (e) => {
    e.preventDefault();
    const qty = parseFloat(assetForm.qty) || 1;
    const purchasePrice = parseFloat(assetForm.purchasePrice) || 0;
    const currentPrice = parseFloat(assetForm.currentPrice !== '' ? assetForm.currentPrice : assetForm.purchasePrice) || 0;
    
    const baseCat = (() => {
      switch (assetForm.subcat) {
        case 'Residential Property':
        case 'Commercial Property':
        case 'Land':
          return 'real_estate';
        case 'Stocks':
        case 'Mutual Funds':
        case 'Bonds':
        case 'Cryptocurrency':
          return 'mutual_funds';
        case 'Gold':
        case 'Silver':
        case 'Jewelry':
        case 'Diamonds':
          return 'gold';
        default:
          return 'other';
      }
    })();

    const payload = {
      name: assetForm.name,
      description: assetForm.name,
      cat: baseCat,
      subcat: assetForm.subcat || 'Residential Property',
      qty,
      purchasePrice,
      currentPrice,
      val: purchasePrice * qty,
      currentVal: currentPrice * qty,
      buyDate: assetForm.buyDate || '',
      status: assetForm.status || 'active',
      notes: assetForm.notes || ''
    };

    if (editingRecord) {
      updateRecord('assets', editingRecord.id, payload);
    } else {
      addRecord('assets', payload);
    }
    onClose();
  };

  const handleLiabilitySubmit = (e) => {
    e.preventDefault();
    const principal = parseFloat(liabilityForm.principal) || 0;
    const pendingAmount = parseFloat(liabilityForm.pendingAmount) || 0;
    const rate = parseFloat(liabilityForm.rate) || 0;
    const emi = parseFloat(liabilityForm.emi) || 0;

    const payload = {
      ...liabilityForm,
      name: liabilityForm.name,
      lender: liabilityForm.name,
      principal,
      pendingAmount,
      rate,
      emi
    };

    if (editingRecord) {
      updateRecord('liabilities', editingRecord.id, payload);
    } else {
      addRecord('liabilities', payload);
    }
    onClose();
  };

  const handleInsuranceSubmit = (e) => {
    e.preventDefault();
    const sumVal = parseFloat(insuranceForm.sumAssured) || 0;
    const premVal = parseFloat(insuranceForm.premium) || 0;
    const expiryDate = insuranceForm.renewalDate || insuranceForm.expiry || '';
    
    const payload = {
      ...insuranceForm,
      sumAssured: sumVal,
      premium: premVal,
      expiry: expiryDate,
      renewalDate: expiryDate,
      insurer: insuranceForm.company || insuranceForm.insurer || '',
      company: insuranceForm.company || insuranceForm.insurer || '',
      financialYear: editingRecord ? editingRecord.financialYear : 'FY 2026-27'
    };

    if (editingRecord) {
      updateRecord('insurance', editingRecord.id, payload);
    } else {
      addRecord('insurance', payload);
    }
    onClose();
  };

  const isAssetsOrLiabilities = modalType === 'assets' || modalType === 'liabilities';
  const isInsurance = modalType === 'insurance';
  const isWide = modalType === 'bank' || modalType === 'expense' || isAssetsOrLiabilities || isInsurance;

  const getModalBoxStyles = () => {
    if (isAssetsOrLiabilities) {
      return { maxWidth: '1000px', height: '90vh' };
    }
    if (isInsurance) {
      return { maxWidth: '800px', height: 'auto', maxHeight: '90vh' };
    }
    return {};
  };

  return (
    <div className="modal-overlay open">
      <div className={`modal-box ${isWide ? 'wide' : ''}`} style={getModalBoxStyles()}>
        <div className="modal-hdr">
          <h3 style={{ color: (modalType === 'bank' || modalType === 'expense') ? 'var(--accent)' : 'inherit', fontSize: '20px', fontWeight: '700' }}>
            {modalType === 'bank' && (editingRecord ? 'Edit Bank Account' : 'Add Bank Account')}
            {modalType === 'income' && (editingRecord ? 'Update Income Source' : 'Log Income Source')}
            {modalType === 'expense' && (editingRecord ? 'Update Expense' : 'Add Expense')}
            {modalType === 'assets' && (editingRecord ? 'Update Asset Holding' : 'Register Asset Holding')}
            {modalType === 'liabilities' && (editingRecord ? 'Update Liability / Loan' : 'Register Liability / Loan')}
            {modalType === 'insurance' && (editingRecord ? 'Update Insurance Policy' : 'Add Insurance Policy')}
          </h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Bank Form */}
        {modalType === 'bank' && (
          <form onSubmit={handleBankSubmit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1 }}>
            <div className="modal-body" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Bank Name *</label>
                    <input 
                      type="text" 
                      value={bankForm.bank} 
                      onChange={e => setBankForm({...bankForm, bank: e.target.value})} 
                      placeholder="e.g., State Bank of India" 
                      required 
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Account Type *</label>
                    <select 
                      value={bankForm.type} 
                      onChange={e => setBankForm({...bankForm, type: e.target.value})} 
                      required
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    >
                      <option value="" disabled>-- Select --</option>
                      <option value="savings">Savings</option>
                      <option value="current">Current</option>
                      <option value="salary">Salary Account</option>
                      <option value="joint">Joint Account</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Account Number *</label>
                    <input 
                      type="text" 
                      value={bankForm.accno} 
                      onChange={e => setBankForm({...bankForm, accno: e.target.value})} 
                      placeholder="Enter account number" 
                      required 
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>IFSC Code *</label>
                    <input 
                      type="text" 
                      value={bankForm.ifsc} 
                      onChange={e => setBankForm({...bankForm, ifsc: e.target.value.toUpperCase()})} 
                      placeholder="e.g., SBIN0001234" 
                      maxLength="11" 
                      required 
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Is Joint Account?</label>
                    <select 
                      value={bankForm.isJoint} 
                      onChange={e => setBankForm({...bankForm, isJoint: e.target.value})}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    >
                      <option value="No (Single Account)">No (Single Account)</option>
                      <option value="Yes (Joint Account)">Yes (Joint Account)</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Current Balance (₹) *</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={bankForm.balance} 
                      onChange={e => setBankForm({...bankForm, balance: e.target.value})} 
                      placeholder="0.00" 
                      required 
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Account Open Date *</label>
                    <input 
                      type="date" 
                      value={bankForm.openDate} 
                      onChange={e => setBankForm({...bankForm, openDate: e.target.value})} 
                      required
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Account Status *</label>
                    <select 
                      value={bankForm.status} 
                      onChange={e => setBankForm({...bankForm, status: e.target.value})}
                      required
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    >
                      <option value="Active">Active</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Name on Account *</label>
                  <input 
                    type="text" 
                    value={bankForm.holder} 
                    onChange={e => setBankForm({...bankForm, holder: e.target.value})} 
                    placeholder="Account holder name" 
                    required 
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                  />
                </div>

                <div className="form-field">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Notes</label>
                  <textarea 
                    value={bankForm.notes} 
                    onChange={e => setBankForm({...bankForm, notes: e.target.value})} 
                    placeholder="Add any additional notes about this account" 
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', minHeight: '80px', resize: 'vertical' }}
                  />
                </div>

              </div>
            </div>

            <div className="modal-footer" style={{ padding: '16px 24px', background: 'var(--surface2)', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ background: 'var(--accent)', border: 'none' }}>
                {editingRecord ? 'Update Account' : 'Save Account'}
              </button>
            </div>
          </form>
        )}

        {/* Income Form */}
        {modalType === 'income' && (
          <form onSubmit={handleIncomeSubmit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1 }}>
            <div className="modal-body" style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Income Type *</label>
                    <select 
                      value={incomeType} 
                      onChange={e => setIncomeType(e.target.value)} 
                      required
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    >
                      <option value="salary">Salary / Wages</option>
                      <option value="rental">Rental Income</option>
                      <option value="interest">Interest Income</option>
                      <option value="dividend">Dividend Income</option>
                      <option value="secondary">Secondary Job Income</option>
                      <option value="cg">Capital Gains</option>
                      <option value="other">Other Income</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Financial Year *</label>
                    <select 
                      value={incomeType === 'salary' ? salaryForm.financialYear : incomeType === 'rental' ? rentalForm.financialYear : otherIncomeForm.financialYear} 
                      onChange={e => {
                        const val = e.target.value;
                        if (incomeType === 'salary') setSalaryForm({...salaryForm, financialYear: val});
                        else if (incomeType === 'rental') setRentalForm({...rentalForm, financialYear: val});
                        else setOtherIncomeForm({...otherIncomeForm, financialYear: val});
                      }} 
                      required
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    >
                      <option value="FY 2024-25">FY 2024-25</option>
                      <option value="FY 2025-26">FY 2025-26</option>
                      <option value="FY 2026-27">FY 2026-27</option>
                      <option value="FY 2027-28">FY 2027-28</option>
                    </select>
                  </div>
                </div>

                {/* Conditional Forms */}
                {incomeType === 'salary' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div className="form-field">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Gross Salary (Annual ₹) *</label>
                        <input 
                          type="number" 
                          value={salaryForm.grossSalary} 
                          onChange={e => setSalaryForm({...salaryForm, grossSalary: e.target.value})} 
                          placeholder="0" 
                          required 
                          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                      <div className="form-field">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Employer Name *</label>
                        <input 
                          type="text" 
                          value={salaryForm.employer} 
                          onChange={e => setSalaryForm({...salaryForm, employer: e.target.value})} 
                          placeholder="Employer name" 
                          required 
                          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                    </div>

                    <div style={{
                      background: 'var(--accent-light)',
                      border: '1px solid var(--accent)',
                      borderRadius: '8px',
                      padding: '16px',
                      marginTop: '8px'
                    }}>
                      <h4 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: '700', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Deductions & Income Tax (Annual)
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>HRA / Allowances (₹)</label>
                          <input type="number" value={salaryForm.hra} onChange={e => setSalaryForm({...salaryForm, hra: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Special Allowance / DA (₹)</label>
                          <input type="number" value={salaryForm.special} onChange={e => setSalaryForm({...salaryForm, special: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>PF Contribution (₹)</label>
                          <input type="number" value={salaryForm.pf} onChange={e => setSalaryForm({...salaryForm, pf: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>NPS Contribution (₹)</label>
                          <input type="number" value={salaryForm.nps} onChange={e => setSalaryForm({...salaryForm, nps: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Voluntary PF (₹)</label>
                          <input type="number" value={salaryForm.vpf} onChange={e => setSalaryForm({...salaryForm, vpf: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Medical / Insurance (₹)</label>
                          <input type="number" value={salaryForm.medical} onChange={e => setSalaryForm({...salaryForm, medical: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Income Tax TDS (₹)</label>
                          <input type="number" value={salaryForm.tds} onChange={e => setSalaryForm({...salaryForm, tds: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Other Deductions (₹)</label>
                          <input type="number" value={salaryForm.otherDeductions} onChange={e => setSalaryForm({...salaryForm, otherDeductions: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {incomeType === 'rental' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div className="form-field">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Gross Rental Income (Annual ₹) *</label>
                        <input 
                          type="number" 
                          value={rentalForm.grossRental} 
                          onChange={e => setRentalForm({...rentalForm, grossRental: e.target.value})} 
                          placeholder="0" 
                          required 
                          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                      <div className="form-field">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Property Description *</label>
                        <input 
                          type="text" 
                          value={rentalForm.description} 
                          onChange={e => setRentalForm({...rentalForm, description: e.target.value})} 
                          placeholder="Property address/description" 
                          required 
                          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                    </div>

                    <div style={{
                      background: 'var(--accent-light)',
                      border: '1px solid var(--accent)',
                      borderRadius: '8px',
                      padding: '16px',
                      marginTop: '8px'
                    }}>
                      <h4 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: '700', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Rental Deductions & Expenses (Annual)
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Maintenance Charges (₹)</label>
                          <input type="number" value={rentalForm.maintenance} onChange={e => setRentalForm({...rentalForm, maintenance: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Property Tax (₹)</label>
                          <input type="number" value={rentalForm.propertyTax} onChange={e => setRentalForm({...rentalForm, propertyTax: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Insurance Premium (₹)</label>
                          <input type="number" value={rentalForm.insurance} onChange={e => setRentalForm({...rentalForm, insurance: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Repair & Maintenance (₹)</label>
                          <input type="number" value={rentalForm.repair} onChange={e => setRentalForm({...rentalForm, repair: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Depreciation Claimed (₹)</label>
                          <input type="number" value={rentalForm.depreciation} onChange={e => setRentalForm({...rentalForm, depreciation: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                        <div className="form-field">
                          <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>Loan Interest (₹)</label>
                          <input type="number" value={rentalForm.loanInterest} onChange={e => setRentalForm({...rentalForm, loanInterest: e.target.value})} placeholder="0" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {incomeType !== 'salary' && incomeType !== 'rental' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div className="form-field">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Annual Income (₹) *</label>
                        <input 
                          type="number" 
                          value={otherIncomeForm.annualIncome} 
                          onChange={e => setOtherIncomeForm({...otherIncomeForm, annualIncome: e.target.value})} 
                          placeholder="0" 
                          required 
                          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                      <div className="form-field">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Source / Bank / Company *</label>
                        <input 
                          type="text" 
                          value={otherIncomeForm.source} 
                          onChange={e => setOtherIncomeForm({...otherIncomeForm, source: e.target.value})} 
                          placeholder="e.g., HDFC Fixed Deposit" 
                          required 
                          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div className="form-field">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>TDS Deducted (₹)</label>
                        <input 
                          type="number" 
                          value={otherIncomeForm.tds} 
                          onChange={e => setOtherIncomeForm({...otherIncomeForm, tds: e.target.value})} 
                          placeholder="0" 
                          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        />
                      </div>
                      <div className="form-field">
                        <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Payment Frequency *</label>
                        <select 
                          value={otherIncomeForm.freq} 
                          onChange={e => setOtherIncomeForm({...otherIncomeForm, freq: e.target.value})} 
                          required
                          style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                        >
                          <option value="annual">Annual</option>
                          <option value="semi-annual">Semi-Annual</option>
                          <option value="quarterly">Quarterly</option>
                          <option value="monthly">Monthly</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="form-field">
                  <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Additional Notes</label>
                  <textarea 
                    value={incomeType === 'salary' ? salaryForm.notes : incomeType === 'rental' ? rentalForm.notes : otherIncomeForm.notes} 
                    onChange={e => {
                      const val = e.target.value;
                      if (incomeType === 'salary') setSalaryForm({...salaryForm, notes: val});
                      else if (incomeType === 'rental') setRentalForm({...rentalForm, notes: val});
                      else setOtherIncomeForm({...otherIncomeForm, notes: val});
                    }} 
                    placeholder="Add any additional notes about this income source" 
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', minHeight: '80px', resize: 'vertical' }}
                  />
                </div>

              </div>
            </div>
            
            <div className="modal-footer" style={{ padding: '24px', background: 'var(--surface2)', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ background: 'var(--accent)', border: 'none' }}>
                {editingRecord ? 'Update Income Source' : 'Save Income Source'}
              </button>
            </div>
          </form>
        )}

        {/* Expense Form */}
        {modalType === 'expense' && (() => {
          const projectedAmountVal = parseFloat(expenseForm.amount) ? (parseFloat(expenseForm.amount) * getAnnualMultiplier(expenseForm.frequency)) : 0;
          const actualAnnualAmountVal = parseFloat(expenseForm.actualAmount) ? (parseFloat(expenseForm.actualAmount) * getAnnualMultiplier(expenseForm.frequency)) : 0;

          return (
            <form onSubmit={handleExpenseSubmit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1 }}>
              <div style={{ display: 'flex', flex: 1, overflow: 'hidden', minHeight: '480px', borderBottom: '1px solid var(--border)' }}>
                
                {/* Left Pane (Category Sidebar) */}
                <div style={{
                  width: '260px',
                  background: 'var(--bg)',
                  borderRight: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflowY: 'auto',
                  padding: '16px',
                  gap: '16px',
                  flexShrink: 0
                }}>
                  {EXPENSE_GROUPS.map((group, gIdx) => (
                    <div key={gIdx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{
                        fontSize: '11px',
                        fontWeight: '700',
                        color: 'var(--accent)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        padding: '4px 8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        <span>{group.icon}</span>
                        <span>{group.title}</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {group.categories.map((cat, cIdx) => {
                          const isSelected = expenseCategory === cat;
                          return (
                            <button
                              key={cIdx}
                              type="button"
                              onClick={() => setExpenseCategory(cat)}
                              style={{
                                textAlign: 'left',
                                padding: '8px 12px',
                                borderRadius: '6px',
                                fontSize: '12.5px',
                                fontWeight: '600',
                                background: isSelected ? 'var(--accent-light)' : 'var(--surface)',
                                color: isSelected ? 'var(--accent)' : 'var(--text2)',
                                border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                                transition: 'all 0.15s ease',
                                display: 'block',
                                width: '100%',
                                cursor: 'pointer',
                                marginBottom: '2px',
                                boxShadow: isSelected ? 'none' : 'var(--shadow-sm)'
                              }}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Right Pane (Form Inputs) */}
                <div style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  overflowY: 'auto',
                  padding: '24px',
                  gap: '16px'
                }}>
                  <div style={{
                    padding: '10px 14px',
                    background: 'var(--accent-light)',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: '600',
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    border: '1px solid rgba(26, 107, 60, 0.1)'
                  }}>
                    📌 Selected Category: <strong>{expenseCategory}</strong>
                  </div>

                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Description *</label>
                    <input 
                      type="text" 
                      value={expenseForm.description} 
                      onChange={e => setExpenseForm({...expenseForm, description: e.target.value})} 
                      placeholder="e.g., Monthly electricity bill" 
                      required 
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', outline: 'none' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Planned Amount (₹) *</label>
                      <input 
                        type="number" 
                        step="any"
                        value={expenseForm.amount} 
                        onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} 
                        placeholder="0.00" 
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', outline: 'none' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Actual Amount (₹)</label>
                      <input 
                        type="number" 
                        step="any"
                        value={expenseForm.actualAmount} 
                        onChange={e => setExpenseForm({...expenseForm, actualAmount: e.target.value})} 
                        placeholder="0.00" 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', outline: 'none' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Frequency *</label>
                      <select 
                        value={expenseForm.frequency} 
                        onChange={e => setExpenseForm({...expenseForm, frequency: e.target.value})} 
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', outline: 'none', cursor: 'pointer' }}
                      >
                        <option value="">-- Select Frequency --</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Quarterly">Quarterly</option>
                        <option value="Half-Yearly">Half-Yearly</option>
                        <option value="Yearly">Yearly</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Priority</label>
                      <select 
                        value={expenseForm.priority} 
                        onChange={e => setExpenseForm({...expenseForm, priority: e.target.value})} 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', outline: 'none', cursor: 'pointer' }}
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>

                  <div style={{
                    background: 'var(--surface2)',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '16px',
                    marginBottom: '16px'
                  }}>
                    <div>
                      <div style={{ fontSize: '10px', fontWeight: '700', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Planned Annual Amount</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--accent)', marginTop: '2px' }}>
                        {projectedAmountVal ? fmtINR(projectedAmountVal) : 'Auto-calculated'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10px', fontWeight: '700', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actual Annual Amount</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--info)', marginTop: '2px' }}>
                        {actualAnnualAmountVal ? fmtINR(actualAnnualAmountVal) : 'Auto-calculated'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Next Due Date</label>
                      <input 
                        type="date" 
                        value={expenseForm.dueDate} 
                        onChange={e => setExpenseForm({...expenseForm, dueDate: e.target.value})} 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', outline: 'none' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Purpose *</label>
                      <select 
                        value={expenseForm.purpose} 
                        onChange={e => setExpenseForm({...expenseForm, purpose: e.target.value})} 
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', outline: 'none', cursor: 'pointer' }}
                      >
                        <option value="regular">Regular</option>
                        <option value="investment">Investment</option>
                        <option value="loan payment">Loan Payment</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Notes</label>
                    <textarea 
                      value={expenseForm.notes} 
                      onChange={e => setExpenseForm({...expenseForm, notes: e.target.value})} 
                      placeholder="Add any relevant notes" 
                      rows="3"
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', fontFamily: 'inherit', resize: 'vertical', outline: 'none' }}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer" style={{ padding: '16px 24px', background: 'var(--surface)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={onClose} style={{ padding: '10px 20px', borderRadius: '8px', fontWeight: '600' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px', borderRadius: '8px', fontWeight: '600' }}>
                  {editingRecord ? 'Save Expense' : 'Save Expense'}
                </button>
              </div>
            </form>
          );
        })()}

        {/* Asset Form */}
        {modalType === 'assets' && (() => {
          const qty = parseFloat(assetForm.qty) || 1;
          const purchasePrice = parseFloat(assetForm.purchasePrice) || 0;
          const currentPrice = parseFloat(assetForm.currentPrice !== '' ? assetForm.currentPrice : assetForm.purchasePrice) || 0;
          const gain = (currentPrice - purchasePrice) * qty;

          const holdingYears = (() => {
            if (!assetForm.buyDate) return 'Auto-calculated';
            const diffTime = Math.abs(new Date() - new Date(assetForm.buyDate));
            const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
            return diffYears.toFixed(1) + ' Years';
          })();

          const handleSubcatSelect = (subcat) => {
            let defaultDesc = '';
            switch (subcat) {
              case 'Residential Property': defaultDesc = 'Residential Apartment / Flat'; break;
              case 'Commercial Property': defaultDesc = 'Wakad Commercial Shop Lease'; break;
              case 'Land': defaultDesc = 'Physical Plot of Land'; break;
              case 'Stocks': defaultDesc = 'Direct Equity shares'; break;
              case 'Mutual Funds': defaultDesc = 'Mutual Fund units'; break;
              case 'Bonds': defaultDesc = 'Sovereign Gold Bonds'; break;
              case 'Cryptocurrency': defaultDesc = 'Crypto assets'; break;
              case 'Car': defaultDesc = 'Personal car'; break;
              case 'Motorcycle': defaultDesc = 'Motorcycle'; break;
              case 'Scooter': defaultDesc = 'Scooter'; break;
              case 'Gold': defaultDesc = 'Physical Gold / Coins'; break;
              case 'Silver': defaultDesc = 'Physical Silver / Ornaments'; break;
              case 'Jewelry': defaultDesc = 'Precious jewelry'; break;
              case 'Diamonds': defaultDesc = 'Precious diamonds'; break;
              case 'Electronics': defaultDesc = 'Laptops & Devices'; break;
              case 'Furniture': defaultDesc = 'Home furniture'; break;
              case 'Art & Collectibles': defaultDesc = 'Fine art / NFT'; break;
              default: defaultDesc = 'Asset holding';
            }
            setAssetForm(prev => ({ 
              ...prev, 
              subcat, 
              name: prev.name === '' ? defaultDesc : prev.name 
            }));
          };

          const renderSubcatBtn = (label) => {
            const isActive = assetForm.subcat === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleSubcatSelect(label)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  background: isActive ? 'var(--accent)' : 'var(--surface)',
                  color: isActive ? '#fff' : 'var(--text)',
                  border: isActive ? 'none' : '1px solid var(--border)',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  textAlign: 'left',
                  marginBottom: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {label}
              </button>
            );
          };

          return (
            <form onSubmit={handleAssetSubmit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1, height: '100%' }}>
              <div className="modal-body" style={{ display: 'flex', gap: '24px', padding: '24px', flex: 1, overflowY: 'auto' }}>
                
                {/* Left Pane - Categories Sidebar (32%) */}
                <div style={{ 
                  width: '32%', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '16px',
                  borderRight: '1px solid var(--border)',
                  paddingRight: '20px',
                  overflowY: 'auto',
                  maxHeight: '100%'
                }}>
                  <div style={{ background: 'var(--accent-light)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(26,107,60,.12)' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>🏠 Real Estate</h4>
                    {renderSubcatBtn('Residential Property')}
                    {renderSubcatBtn('Commercial Property')}
                    {renderSubcatBtn('Land')}
                  </div>

                  <div style={{ background: 'var(--accent-light)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(26,107,60,.12)' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>📈 Investments</h4>
                    {renderSubcatBtn('Stocks')}
                    {renderSubcatBtn('Mutual Funds')}
                    {renderSubcatBtn('Bonds')}
                    {renderSubcatBtn('Cryptocurrency')}
                  </div>

                  <div style={{ background: 'var(--accent-light)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(26,107,60,.12)' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>🚗 Vehicles</h4>
                    {renderSubcatBtn('Car')}
                    {renderSubcatBtn('Motorcycle')}
                    {renderSubcatBtn('Scooter')}
                    {renderSubcatBtn('Other Vehicle')}
                  </div>

                  <div style={{ background: 'var(--accent-light)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(26,107,60,.12)' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>💍 Precious Items</h4>
                    {renderSubcatBtn('Gold')}
                    {renderSubcatBtn('Silver')}
                    {renderSubcatBtn('Jewelry')}
                    {renderSubcatBtn('Diamonds')}
                  </div>

                  <div style={{ background: 'var(--accent-light)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(26,107,60,.12)' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--accent)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>💻 Electronics & Others</h4>
                    {renderSubcatBtn('Electronics')}
                    {renderSubcatBtn('Furniture')}
                    {renderSubcatBtn('Art & Collectibles')}
                    {renderSubcatBtn('Other')}
                  </div>
                </div>

                {/* Right Pane - Form inputs (68%) */}
                <div style={{ width: '68%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Asset Description *</label>
                      <input 
                        type="text" 
                        value={assetForm.name} 
                        onChange={e => setAssetForm({ ...assetForm, name: e.target.value })} 
                        placeholder="e.g., Gold Biscuit 10g" 
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Quantity/Unit *</label>
                      <input 
                        type="number" 
                        value={assetForm.qty} 
                        onChange={e => setAssetForm({ ...assetForm, qty: e.target.value })} 
                        placeholder="e.g., 1" 
                        min="1"
                        step="any"
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Purchase Price (₹) *</label>
                      <input 
                        type="number" 
                        value={assetForm.purchasePrice} 
                        onChange={e => setAssetForm({ ...assetForm, purchasePrice: e.target.value })} 
                        placeholder="0.00" 
                        min="0"
                        step="any"
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Purchase Date *</label>
                      <input 
                        type="date" 
                        value={assetForm.buyDate} 
                        onChange={e => setAssetForm({ ...assetForm, buyDate: e.target.value })} 
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Current Price (₹)</label>
                      <input 
                        type="number" 
                        value={assetForm.currentPrice} 
                        onChange={e => setAssetForm({ ...assetForm, currentPrice: e.target.value })} 
                        placeholder="0.00" 
                        min="0"
                        step="any"
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Capital Gain/Loss (₹)</label>
                      <input 
                        type="text" 
                        value={gain >= 0 ? '+' + fmtINR(gain) : fmtINR(gain)} 
                        readOnly 
                        placeholder="Auto-calculated" 
                        style={{
                          width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)',
                          background: 'var(--surface2)',
                          fontWeight: '700',
                          color: gain >= 0 ? 'var(--accent)' : 'var(--danger)'
                        }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Asset Status *</label>
                      <select 
                        value={assetForm.status} 
                        onChange={e => setAssetForm({ ...assetForm, status: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      >
                        <option value="active">Active (Still Own)</option>
                        <option value="sold">Sold</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Holding Period (Years)</label>
                      <input 
                        type="text" 
                        value={holdingYears} 
                        readOnly 
                        placeholder="Auto-calculated" 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface2)', fontWeight: '600' }}
                      />
                    </div>
                  </div>

                  <div className="form-field" style={{ width: '100%' }}>
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Notes</label>
                    <textarea 
                      value={assetForm.notes} 
                      onChange={e => setAssetForm({ ...assetForm, notes: e.target.value })} 
                      placeholder="Add details like condition, location, or tax implications" 
                      style={{
                        width: '100%',
                        height: '100px',
                        padding: '12px',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        fontSize: '13.5px',
                        resize: 'none',
                        fontFamily: 'inherit'
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer" style={{ borderTop: '1px solid var(--border)', padding: '16px 24px', display: 'flex', justifyContent: 'flex-end', gap: '12px', background: 'var(--surface2)' }}>
                <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingRecord ? 'Save Asset' : 'Save Asset'}
                </button>
              </div>
            </form>
          );
        })()}

        {/* Liability Form */}
        {modalType === 'liabilities' && (() => {
          const handleLiabilitySubcatSelect = (subcat, category) => {
            let defaultName = '';
            switch (subcat) {
              case 'Home Loan': defaultName = 'ICICI Home Finance'; break;
              case 'Personal Loan': defaultName = 'HDFC Personal Loan'; break;
              case 'Auto Loan': defaultName = 'SBI Auto Loan'; break;
              case 'Education Loan': defaultName = 'Axis Education Loan'; break;
              case 'Business Loan': defaultName = 'Kotak Business Loan'; break;
              case 'Credit Card': defaultName = 'HDFC Regalia Credit Card'; break;
              case 'Line of Credit': defaultName = 'ICICI Flexi Loan'; break;
              case 'Overdraft': defaultName = 'SBI Overdraft Account'; break;
              case 'Short-term Borrowing': defaultName = 'Short-term Loan'; break;
              case 'Family Loan': defaultName = 'Loan from Family'; break;
              case 'Vendor Payables': defaultName = 'Business Vendor Payable'; break;
              case 'Lease Obligation': defaultName = 'Office Lease Obligation'; break;
              case 'Other': defaultName = 'Other Liability'; break;
              default: defaultName = 'Liability';
            }
            setLiabilityForm(prev => ({
              ...prev,
              cat: category,
              subcat,
              name: prev.name === '' ? defaultName : prev.name
            }));
          };

          const renderLiabilitySubcatBtn = (label, category) => {
            const isActive = liabilityForm.subcat === label;
            const activeColor = '#6366f1';
            return (
              <button
                key={label}
                type="button"
                onClick={() => handleLiabilitySubcatSelect(label, category)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  background: isActive ? activeColor : 'var(--surface)',
                  color: isActive ? '#fff' : 'var(--text)',
                  border: isActive ? 'none' : '1px solid var(--border)',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  textAlign: 'left',
                  marginBottom: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {label}
              </button>
            );
          };

          return (
            <form onSubmit={handleLiabilitySubmit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1, height: '100%' }}>
              <div className="modal-body" style={{ display: 'flex', gap: '24px', padding: '24px', flex: 1, overflowY: 'auto' }}>
                
                {/* Left Pane - Categories Sidebar (32%) */}
                <div style={{ 
                  width: '32%', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '16px',
                  borderRight: '1px solid var(--border)',
                  paddingRight: '20px',
                  overflowY: 'auto',
                  maxHeight: '100%'
                }}>
                  <div style={{ background: 'rgba(99, 102, 241, 0.05)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(99, 102, 241, 0.12)' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#6366f1', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>🏦 Loans</h4>
                    {renderLiabilitySubcatBtn('Home Loan', 'loans')}
                    {renderLiabilitySubcatBtn('Personal Loan', 'loans')}
                    {renderLiabilitySubcatBtn('Auto Loan', 'loans')}
                    {renderLiabilitySubcatBtn('Education Loan', 'loans')}
                    {renderLiabilitySubcatBtn('Business Loan', 'loans')}
                  </div>

                  <div style={{ background: 'rgba(99, 102, 241, 0.05)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(99, 102, 241, 0.12)' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#6366f1', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>💳 Credit & Borrowing</h4>
                    {renderLiabilitySubcatBtn('Credit Card', 'credit')}
                    {renderLiabilitySubcatBtn('Line of Credit', 'credit')}
                    {renderLiabilitySubcatBtn('Overdraft', 'credit')}
                    {renderLiabilitySubcatBtn('Short-term Borrowing', 'credit')}
                  </div>

                  <div style={{ background: 'rgba(99, 102, 241, 0.05)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(99, 102, 241, 0.12)' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#6366f1', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>🪙 Other Liabilities</h4>
                    {renderLiabilitySubcatBtn('Family Loan', 'other')}
                    {renderLiabilitySubcatBtn('Vendor Payables', 'other')}
                    {renderLiabilitySubcatBtn('Lease Obligation', 'other')}
                    {renderLiabilitySubcatBtn('Other', 'other')}
                  </div>
                </div>

                {/* Right Pane - Form inputs (68%) */}
                <div style={{ width: '68%', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '15px', fontWeight: '700', color: 'var(--ink)' }}>Liability Information</div>
                    <div style={{
                      padding: '4px 10px',
                      borderRadius: '12px',
                      background: 'rgba(99, 102, 241, 0.12)',
                      color: '#6366f1',
                      fontSize: '11px',
                      fontWeight: '800',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      {liabilityForm.cat === 'loans' ? '🏦 Loans' : liabilityForm.cat === 'credit' ? '💳 Credit' : '🪙 Other'} &gt; {liabilityForm.subcat}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Lender / Creditor Name *</label>
                      <input 
                        type="text" 
                        value={liabilityForm.name} 
                        onChange={e => setLiabilityForm({ ...liabilityForm, name: e.target.value })} 
                        placeholder="e.g. ICICI Bank Flat Loan" 
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Account / Reference Number</label>
                      <input 
                        type="text" 
                        value={liabilityForm.accNo} 
                        onChange={e => setLiabilityForm({ ...liabilityForm, accNo: e.target.value })} 
                        placeholder="e.g. LNHOM00928172" 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Original Principal Amount (₹) *</label>
                      <input 
                        type="number" 
                        value={liabilityForm.principal} 
                        onChange={e => setLiabilityForm({ ...liabilityForm, principal: e.target.value })} 
                        placeholder="0.00" 
                        min="0"
                        step="any"
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Pending Outstanding Balance (₹) *</label>
                      <input 
                        type="number" 
                        value={liabilityForm.pendingAmount} 
                        onChange={e => setLiabilityForm({ ...liabilityForm, pendingAmount: e.target.value })} 
                        placeholder="0.00" 
                        min="0"
                        step="any"
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Interest Rate (% p.a.) *</label>
                      <input 
                        type="number" 
                        value={liabilityForm.rate} 
                        onChange={e => setLiabilityForm({ ...liabilityForm, rate: e.target.value })} 
                        placeholder="e.g. 8.65" 
                        min="0"
                        step="0.01"
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Monthly Payment / EMI (₹)</label>
                      <input 
                        type="number" 
                        value={liabilityForm.emi} 
                        onChange={e => setLiabilityForm({ ...liabilityForm, emi: e.target.value })} 
                        placeholder="e.g. 31200" 
                        min="0"
                        step="any"
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Loan/Borrowing Start Date *</label>
                      <input 
                        type="date" 
                        value={liabilityForm.startDate} 
                        onChange={e => setLiabilityForm({ ...liabilityForm, startDate: e.target.value })} 
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Expected Maturity / Closure Date *</label>
                      <input 
                        type="date" 
                        value={liabilityForm.maturityDate} 
                        onChange={e => setLiabilityForm({ ...liabilityForm, maturityDate: e.target.value })} 
                        required 
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      />
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Status *</label>
                      <select 
                        value={liabilityForm.status} 
                        onChange={e => setLiabilityForm({ ...liabilityForm, status: e.target.value })}
                        required
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                      >
                        <option value="Active">Active (Ongoing)</option>
                        <option value="Closed">Closed / Repaid</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)', opacity: liabilityForm.status === 'Closed' ? 1 : 0.5 }}>
                        Actual Closure Date {liabilityForm.status === 'Closed' && '*'}
                      </label>
                      <input 
                        type="date" 
                        value={liabilityForm.closureDate} 
                        onChange={e => setLiabilityForm({ ...liabilityForm, closureDate: e.target.value })} 
                        disabled={liabilityForm.status !== 'Closed'}
                        required={liabilityForm.status === 'Closed'}
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)', opacity: liabilityForm.status === 'Closed' ? 1 : 0.5 }}
                      />
                    </div>
                  </div>

                  <div className="form-field" style={{ width: '100%' }}>
                    <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block', color: 'var(--ink)' }}>Notes & Key Details</label>
                    <textarea 
                      value={liabilityForm.notes} 
                      onChange={e => setLiabilityForm({ ...liabilityForm, notes: e.target.value })} 
                      placeholder="Add details like co-borrower, collateral security details, prepayments or bank terms" 
                      style={{
                        width: '100%',
                        height: '80px',
                        padding: '12px',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        fontSize: '13.5px',
                        resize: 'none',
                        fontFamily: 'inherit'
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer" style={{ borderTop: '1px solid var(--border)', padding: '16px 24px', display: 'flex', justifyContent: 'flex-end', gap: '12px', background: 'var(--surface2)' }}>
                <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px', borderRadius: '8px', fontWeight: '600', background: '#6366f1', borderColor: '#6366f1' }}>
                  {editingRecord ? 'Update Liability' : 'Register Liability'}
                </button>
              </div>
            </form>
          );
        })()}

        {/* Insurance Form */}
        {modalType === 'insurance' && (
          <form onSubmit={handleInsuranceSubmit} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1 }}>
            <div className="modal-body" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-field">
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '6px' }}>
                      Policy Name <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    <input 
                      type="text" 
                      value={insuranceForm.name} 
                      onChange={e => setInsuranceForm({...insuranceForm, name: e.target.value})} 
                      placeholder="e.g., HDFC Click 2 Protect" 
                      required 
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '14px', color: 'var(--ink)' }}
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '6px' }}>
                      Type <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    <select 
                      value={insuranceForm.type} 
                      onChange={e => setInsuranceForm({...insuranceForm, type: e.target.value})} 
                      required
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '14px', color: 'var(--ink)' }}
                    >
                      <option value="life">Term / Life Insurance</option>
                      <option value="health">Family Floater Health</option>
                      <option value="motor">Vehicle Assurance</option>
                      <option value="property">Home Property Shield</option>
                      <option value="other">Other Categories</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-field">
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '6px' }}>
                      Insurer
                    </label>
                    <input 
                      type="text" 
                      value={insuranceForm.company} 
                      onChange={e => setInsuranceForm({...insuranceForm, company: e.target.value})} 
                      placeholder="e.g., LIC, Max Life" 
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '14px', color: 'var(--ink)' }}
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '6px' }}>
                      Policy Number
                    </label>
                    <input 
                      type="text" 
                      value={insuranceForm.policyNo} 
                      onChange={e => setInsuranceForm({...insuranceForm, policyNo: e.target.value})} 
                      placeholder="Optional" 
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '14px', color: 'var(--ink)' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-field">
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '6px' }}>
                      Sum Assured (₹)
                    </label>
                    <input 
                      type="number" 
                      value={insuranceForm.sumAssured} 
                      onChange={e => setInsuranceForm({...insuranceForm, sumAssured: e.target.value})} 
                      placeholder="0" 
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '14px', color: 'var(--ink)' }}
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '6px' }}>
                      Annual Premium (₹)
                    </label>
                    <input 
                      type="number" 
                      value={insuranceForm.premium} 
                      onChange={e => setInsuranceForm({...insuranceForm, premium: e.target.value})} 
                      placeholder="0" 
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '14px', color: 'var(--ink)' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-field">
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '6px' }}>
                      Renewal Date
                    </label>
                    <input 
                      type="date" 
                      value={insuranceForm.renewalDate || insuranceForm.expiry || ''} 
                      onChange={e => setInsuranceForm({...insuranceForm, renewalDate: e.target.value, expiry: e.target.value})} 
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '14px', color: 'var(--ink)' }}
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '6px' }}>
                      Nominee
                    </label>
                    <input 
                      type="text" 
                      value={insuranceForm.nominee} 
                      onChange={e => setInsuranceForm({...insuranceForm, nominee: e.target.value})} 
                      placeholder="Full name of nominee" 
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '14px', color: 'var(--ink)' }}
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink)', display: 'block', marginBottom: '6px' }}>
                    Notes
                  </label>
                  <textarea 
                    value={insuranceForm.notes} 
                    onChange={e => setInsuranceForm({...insuranceForm, notes: e.target.value})} 
                    placeholder="Add details like policy terms, co-payments or inclusions" 
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '14px', color: 'var(--ink)', minHeight: '80px', resize: 'vertical' }}
                  />
                </div>

              </div>
            </div>
            
            <div className="modal-footer" style={{ padding: '24px', background: 'var(--surface2)', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ background: '#1A6B3C', borderColor: '#1A6B3C', color: '#ffffff' }}>
                {editingRecord ? 'Save Policy' : 'Save Policy'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
