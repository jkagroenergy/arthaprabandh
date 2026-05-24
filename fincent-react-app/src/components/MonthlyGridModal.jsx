import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';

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

const getFinancialMonthIndex = (dateStr) => {
  if (!dateStr) return 0;
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return 0;
  const month = date.getMonth();
  let index = month - 3;
  if (index < 0) index += 12;
  return index;
};

const getRecordMonthlyBreakout = (record, viewMode) => {
  if (viewMode === 'planned') {
    if (record.monthlyPlanned && record.monthlyPlanned.length === 12) {
      return record.monthlyPlanned.map(v => parseFloat(v) || 0);
    }
  } else if (viewMode === 'actual') {
    if (record.monthlyActual && record.monthlyActual.length === 12) {
      return record.monthlyActual.map(v => parseFloat(v) || 0);
    }
    if (record.monthlyPlanned && record.monthlyPlanned.length === 12) {
      return record.monthlyPlanned.map(v => parseFloat(v) || 0);
    }
  }

  const vals = Array(12).fill(0);
  const isInsurance = record.sumAssured !== undefined || record.insurer !== undefined || record.policyNo !== undefined || record.company !== undefined;
  
  if (isInsurance) {
    const annualPremium = parseFloat(record.premium) || 0;
    const renewalMonthIdx = getFinancialMonthIndex(record.renewalDate || record.expiry);
    vals[renewalMonthIdx] = annualPremium;
    return vals;
  }

  const isAsset = record.qty !== undefined || record.purchasePrice !== undefined || ['real_estate', 'mutual_funds', 'gold'].includes(record.cat);
  if (isAsset) {
    const qty = parseFloat(record.qty) || 1;
    const basePrice = viewMode === 'planned' ? record.purchasePrice : (record.currentPrice !== undefined ? record.currentPrice : record.purchasePrice);
    const plannedVal = parseFloat(basePrice) || 0;
    return Array(12).fill(plannedVal * qty);
  }

  const isLiability = record.principal !== undefined || record.pendingAmount !== undefined || record.rate !== undefined || ['loans', 'credit'].includes(record.cat);
  if (isLiability) {
    const baseAmount = viewMode === 'planned' ? record.principal : (record.pendingAmount !== undefined ? record.pendingAmount : record.principal);
    const plannedVal = parseFloat(baseAmount) || 0;
    return Array(12).fill(plannedVal);
  }

  const isIncome = record.type !== undefined || record.grossSalary !== undefined || record.annualIncome !== undefined;

  if (isIncome) {
    if (record.type === 'salary') {
      const gross = parseFloat(record.grossSalary) || 0;
      return Array(12).fill(gross / 12);
    }
    if (record.type === 'rental') {
      const rental = parseFloat(record.grossRental) || 0;
      return Array(12).fill(rental / 12);
    }
    
    const annualVal = parseFloat(record.annualIncome) || 0;
    const freq = (record.freq || 'annual').toLowerCase();
    
    if (freq === 'monthly') {
      return Array(12).fill(annualVal / 12);
    } else if (freq === 'quarterly') {
      const qVal = annualVal / 4;
      [0, 3, 6, 9].forEach(idx => { vals[idx] = qVal; });
    } else if (freq === 'semi-annual' || freq === 'half-yearly') {
      const hVal = annualVal / 2;
      [0, 6].forEach(idx => { vals[idx] = hVal; });
    } else {
      vals[0] = annualVal;
    }
    return vals;
  } else {
    const freq = record.frequency || 'Monthly';
    const amount = parseFloat(viewMode === 'planned' ? record.amount : (record.actualAmount !== undefined ? record.actualAmount : record.amount)) || 0;

    if (freq === 'Monthly') {
      return Array(12).fill(amount);
    } else if (freq === 'Quarterly') {
      [0, 3, 6, 9].forEach(idx => { vals[idx] = amount; });
    } else if (freq === 'Half-Yearly') {
      [0, 6].forEach(idx => { vals[idx] = amount; });
    } else if (freq === 'Yearly') {
      vals[0] = amount;
    } else {
      return Array(12).fill(amount);
    }
    return vals;
  }
};

const isAssetInFY = (buyDate, fy) => {
  if (!buyDate) return true;
  const match = fy.match(/FY (\d{4})-\d{2}/);
  if (!match) return true;
  const startYear = parseInt(match[1]);
  const endYear = startYear + 1;
  const endOfFY = new Date(`${endYear}-03-31T23:59:59`);
  return new Date(buyDate) <= endOfFY;
};

const isLiabilityInFY = (startDate, closureDate, fy) => {
  const match = fy.match(/FY (\d{4})-\d{2}/);
  if (!match) return true;
  const startYear = parseInt(match[1]);
  const endYear = startYear + 1;
  const startOfFY = new Date(`${startYear}-04-01T00:00:00`);
  const endOfFY = new Date(`${endYear}-03-31T23:59:59`);
  
  if (startDate && new Date(startDate) > endOfFY) {
    return false;
  }
  if (closureDate && new Date(closureDate) < startOfFY) {
    return false;
  }
  return true;
};

const fmtINR = (val) => {
  if (val === undefined || val === null || isNaN(val)) return '₹0';
  return '₹' + Math.round(val).toLocaleString('en-IN');
};

export default function MonthlyGridModal({ 
  isOpen, 
  type, 
  financialYear, 
  onClose 
}) {
  const { 
    records, 
    addRecord, 
    updateRecord, 
    deleteRecord, 
    triggerToast 
  } = useContext(AppContext);

  const [gridModalFY, setGridModalFY] = useState(financialYear);
  const [gridModalTab, setGridModalTab] = useState('planned');
  const [gridRows, setGridRows] = useState([]);

  const loadGridRows = (t, fy) => {
    let loaded = [];
    if (t === 'assets') {
      const dbAssets = (records.assets || []).filter(ast => isAssetInFY(ast.buyDate, fy));
      loaded = dbAssets.map(ast => ({
        dbId: ast.id,
        type: ast.subcat || ast.cat || 'Residential Property',
        name: ast.name || 'Property',
        monthlyPlanned: ast.monthlyPlanned && ast.monthlyPlanned.length === 12 
          ? [...ast.monthlyPlanned] 
          : Array(12).fill(parseFloat(ast.val) || parseFloat(ast.purchasePrice) || 0),
        monthlyActual: ast.monthlyActual && ast.monthlyActual.length === 12 
          ? [...ast.monthlyActual] 
          : Array(12).fill(parseFloat(ast.currentVal) || parseFloat(ast.currentPrice) || parseFloat(ast.val) || parseFloat(ast.purchasePrice) || 0)
      }));
    } else if (t === 'liabilities') {
      const dbLiabs = (records.liabilities || []).filter(liab => isLiabilityInFY(liab.startDate || liab.buyDate || '', liab.closureDate || '', fy));
      loaded = dbLiabs.map(liab => ({
        dbId: liab.id,
        type: liab.subcat || 'Home Loan',
        name: liab.name || liab.lender || 'Loan',
        monthlyPlanned: liab.monthlyPlanned && liab.monthlyPlanned.length === 12
          ? [...liab.monthlyPlanned]
          : Array(12).fill(parseFloat(liab.principal) || 0),
        monthlyActual: liab.monthlyActual && liab.monthlyActual.length === 12
          ? [...liab.monthlyActual]
          : Array(12).fill(parseFloat(liab.pendingAmount) || parseFloat(liab.principal) || 0)
      }));
    } else {
      const dbRecords = (records[t] || []).filter(r => r.financialYear === fy);
      loaded = dbRecords.map(r => ({
        dbId: r.id,
        type: t === 'income' ? r.type : (t === 'insurance' ? r.type : r.cat),
        name: t === 'income' 
          ? (r.type === 'salary' ? r.employer : (r.type === 'rental' ? r.description : r.source)) 
          : (t === 'insurance' ? r.name : r.source),
        monthlyPlanned: getRecordMonthlyBreakout(r, 'planned'),
        monthlyActual: getRecordMonthlyBreakout(r, 'actual')
      }));
    }

    if (loaded.length === 0) {
      if (t === 'income') {
        loaded = [
          { dbId: null, type: 'salary', name: 'Capgemini India', monthlyPlanned: Array(12).fill(0), monthlyActual: Array(12).fill(0) }
        ];
      } else if (t === 'insurance') {
        loaded = [
          { dbId: null, type: 'life', name: 'LIC Jeevan Anand', monthlyPlanned: Array(12).fill(0), monthlyActual: Array(12).fill(0) }
        ];
      } else if (t === 'assets') {
        loaded = [
          { dbId: null, type: 'Residential Property', name: 'Sai Mittal Flat', monthlyPlanned: Array(12).fill(0), monthlyActual: Array(12).fill(0) }
        ];
      } else if (t === 'liabilities') {
        loaded = [
          { dbId: null, type: 'Home Loan', name: 'HDFC Home Loan', monthlyPlanned: Array(12).fill(0), monthlyActual: Array(12).fill(0) }
        ];
      } else {
        loaded = [
          { dbId: null, type: 'Home Maintenance', name: 'Rent', monthlyPlanned: Array(12).fill(0), monthlyActual: Array(12).fill(0) }
        ];
      }
    }
    return loaded;
  };

  useEffect(() => {
    if (isOpen) {
      setGridModalFY(financialYear);
      setGridModalTab('planned');
      setGridRows(loadGridRows(type, financialYear));
    }
  }, [isOpen, type, financialYear]);

  if (!isOpen) return null;

  const columnTotalsPlanned = Array(12).fill(0);
  const columnTotalsActual = Array(12).fill(0);
  const rowTotalsPlanned = [];
  const rowTotalsActual = [];

  gridRows.forEach(row => {
    const rowSumPlanned = row.monthlyPlanned.reduce((s, v) => s + v, 0);
    const rowSumActual = row.monthlyActual.reduce((s, v) => s + v, 0);
    rowTotalsPlanned.push(rowSumPlanned);
    rowTotalsActual.push(rowSumActual);

    for (let m = 0; m < 12; m++) {
      columnTotalsPlanned[m] += row.monthlyPlanned[m];
      columnTotalsActual[m] += row.monthlyActual[m];
    }
  });

  const totalPlannedSum = rowTotalsPlanned.reduce((s, v) => s + v, 0);
  const totalActualSum = rowTotalsActual.reduce((s, v) => s + v, 0);

  const activeTotals = gridModalTab === 'planned' ? columnTotalsPlanned : columnTotalsActual;
  const totalSum = gridModalTab === 'planned' ? totalPlannedSum : totalActualSum;

  const FY_MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  let maxMonthIdx = 0;
  let minMonthIdx = 0;
  let maxVal = activeTotals[0];
  let minVal = activeTotals[0];

  for (let m = 1; m < 12; m++) {
    if (activeTotals[m] > maxVal) {
      maxVal = activeTotals[m];
      maxMonthIdx = m;
    }
    if (activeTotals[m] < minVal) {
      minVal = activeTotals[m];
      minMonthIdx = m;
    }
  }

  const highestMonth = FY_MONTHS[maxMonthIdx];
  const lowestMonth = FY_MONTHS[minMonthIdx];

  const incomeTypes = [
    { id: 'salary', label: 'Salary' },
    { id: 'rental', label: 'Rental' },
    { id: 'interest', label: 'Interest' },
    { id: 'dividend', label: 'Dividend' },
    { id: 'secondary', label: 'Secondary Job' },
    { id: 'other', label: 'Other' }
  ];

  const expenseCategories = EXPENSE_GROUPS.flatMap(g => g.categories);

  const handleRowTypeChange = (index, newType) => {
    const updated = [...gridRows];
    updated[index].type = newType;
    setGridRows(updated);
  };

  const handleRowNameChange = (index, newName) => {
    const updated = [...gridRows];
    updated[index].name = newName;
    setGridRows(updated);
  };

  const handleCellChange = (rowIndex, monthIndex, val) => {
    const numVal = parseFloat(val) || 0;
    const updated = [...gridRows];
    if (gridModalTab === 'planned') {
      const oldPlanned = updated[rowIndex].monthlyPlanned[monthIndex];
      updated[rowIndex].monthlyPlanned[monthIndex] = numVal;
      if (updated[rowIndex].monthlyActual[monthIndex] === oldPlanned) {
        updated[rowIndex].monthlyActual[monthIndex] = numVal;
      }
    } else {
      updated[rowIndex].monthlyActual[monthIndex] = numVal;
    }
    setGridRows(updated);
  };

  const handleRemoveRow = (index) => {
    const updated = gridRows.filter((_, idx) => idx !== index);
    setGridRows(updated);
  };

  const handleAddRow = () => {
    const defaultType = type === 'income' ? 'salary' : 
                        type === 'insurance' ? 'life' :
                        type === 'assets' ? 'Residential Property' :
                        type === 'liabilities' ? 'Home Loan' : 'Home Maintenance';
    const defaultName = type === 'income' ? 'New Income Source' : 
                        type === 'insurance' ? 'New Insurance Policy' :
                        type === 'assets' ? 'New Property Asset' :
                        type === 'liabilities' ? 'New Loan Creditor' : 'New Expense Category';
    setGridRows([
      ...gridRows,
      {
        dbId: null,
        type: defaultType,
        name: defaultName,
        monthlyPlanned: Array(12).fill(0),
        monthlyActual: Array(12).fill(0)
      }
    ]);
  };

  const handleSaveGridModal = () => {
    const dbRecords = type === 'assets'
      ? (records.assets || []).filter(ast => isAssetInFY(ast.buyDate, gridModalFY))
      : type === 'liabilities'
      ? (records.liabilities || []).filter(liab => isLiabilityInFY(liab.startDate || liab.buyDate || '', liab.closureDate || '', gridModalFY))
      : (records[type] || []).filter(r => r.financialYear === gridModalFY);

    const currentIds = gridRows.filter(row => row.dbId).map(row => row.dbId);
    const idsToDelete = dbRecords.filter(r => !currentIds.includes(r.id)).map(r => r.id);

    gridRows.forEach(row => {
      const plannedTotal = row.monthlyPlanned.reduce((s, v) => s + (parseFloat(v) || 0), 0);
      const actualTotal = row.monthlyActual.reduce((s, v) => s + (parseFloat(v) || 0), 0);

      const parsedPlanned = row.monthlyPlanned.map(v => parseFloat(v) || 0);
      const parsedActual = row.monthlyActual.map(v => parseFloat(v) || 0);

      if (row.dbId) {
        const updatedData = {
          monthlyPlanned: parsedPlanned,
          monthlyActual: parsedActual,
          financialYear: gridModalFY
        };

        if (type === 'income') {
          updatedData.type = row.type;
          if (row.type === 'salary') {
            updatedData.grossSalary = plannedTotal;
            updatedData.employer = row.name;
          } else if (row.type === 'rental') {
            updatedData.grossRental = plannedTotal;
            updatedData.description = row.name;
          } else {
            updatedData.annualIncome = plannedTotal;
            updatedData.source = row.name;
          }
        } else if (type === 'insurance') {
          updatedData.type = row.type;
          updatedData.name = row.name;
          updatedData.premium = plannedTotal;
        } else if (type === 'assets') {
          updatedData.subcat = row.type;
          updatedData.name = row.name;
          updatedData.val = plannedTotal;
          updatedData.currentVal = actualTotal;
        } else if (type === 'liabilities') {
          updatedData.subcat = row.type;
          updatedData.name = row.name;
          updatedData.principal = plannedTotal;
          updatedData.pendingAmount = actualTotal;
        } else {
          updatedData.cat = row.type;
          updatedData.source = row.name;
          updatedData.amount = plannedTotal;
          updatedData.actualAmount = actualTotal;
        }

        updateRecord(type, row.dbId, updatedData);
      } else {
        const recordData = {
          monthlyPlanned: parsedPlanned,
          monthlyActual: parsedActual,
          financialYear: gridModalFY
        };

        if (type === 'income') {
          recordData.type = row.type;
          if (row.type === 'salary') {
            recordData.grossSalary = plannedTotal;
            recordData.employer = row.name;
          } else if (row.type === 'rental') {
            recordData.grossRental = plannedTotal;
            recordData.description = row.name;
          } else {
            recordData.annualIncome = plannedTotal;
            recordData.source = row.name;
          }
        } else if (type === 'insurance') {
          recordData.type = row.type;
          recordData.name = row.name;
          recordData.premium = plannedTotal;
        } else if (type === 'assets') {
          recordData.cat = 'real_estate';
          recordData.subcat = row.type;
          recordData.name = row.name;
          recordData.val = plannedTotal;
          recordData.currentVal = actualTotal;
        } else if (type === 'liabilities') {
          recordData.cat = 'loans';
          recordData.subcat = row.type;
          recordData.name = row.name;
          recordData.principal = plannedTotal;
          recordData.pendingAmount = actualTotal;
        } else {
          recordData.cat = row.type;
          recordData.source = row.name;
          recordData.amount = plannedTotal;
          recordData.actualAmount = actualTotal;
        }

        addRecord(type, recordData);
      }
    });

    idsToDelete.forEach(id => {
      deleteRecord(type, id);
    });

    triggerToast('✓', `${type.charAt(0).toUpperCase() + type.slice(1)} Grid Saved Successfully`);
    onClose();
  };

  return (
    <div className="grid-modal-overlay">
      <div className="grid-modal-box">
        {/* Header section - Matches exactly */}
        <div className="grid-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1 }}>
            <div className="grid-modal-title">
              {type === 'income' ? 'Income' : (type === 'insurance' ? 'Insurance' : (type === 'assets' ? 'Assets Portfolio' : (type === 'liabilities' ? 'Liabilities Portfolio' : 'Expenses')))} — FY Grid
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text3)', textTransform: 'uppercase' }}>FY:</span>
              <select 
                className="grid-fy-select"
                value={gridModalFY}
                onChange={e => {
                  const newFY = e.target.value;
                  setGridModalFY(newFY);
                  setGridRows(loadGridRows(type, newFY));
                }}
              >
                <option value="FY 2024-25">2024–25</option>
                <option value="FY 2025-26">2025–26</option>
                <option value="FY 2026-27">2026–27</option>
                <option value="FY 2027-28">2027–28</option>
              </select>
            </div>

            <div className="grid-tab-switcher">
              <button 
                className={`grid-tab-btn ${gridModalTab === 'planned' ? 'active' : 'inactive'}`}
                onClick={() => setGridModalTab('planned')}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                <span style={{ marginLeft: '4px' }}>Planned</span>
              </button>
              <button 
                className={`grid-tab-btn ${gridModalTab === 'actual' ? 'active' : 'inactive'}`}
                onClick={() => setGridModalTab('actual')}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
                  <polygon points="14 2 18 6 7 17 3 17 3 13 14 2" />
                  <line x1="3" y1="22" x2="21" y2="22" />
                </svg>
                <span style={{ marginLeft: '4px' }}>Actual</span>
              </button>
            </div>

            <span style={{ fontStyle: 'italic', fontSize: '12px', color: 'var(--text3)' }}>
              {gridModalTab === 'planned' ? 'Viewing planned values — edit cells to plan' : 'Viewing actual values — edit cells to record actuals'}
            </span>
          </div>

          <button className="grid-close-btn" onClick={onClose}>×</button>
        </div>

        {/* Stats banner section */}
        <div className="grid-stats-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div>FY Total: <span style={{ fontWeight: '800', color: '#1a6b3c' }}>{fmtINR(gridModalTab === 'planned' ? totalPlannedSum : totalActualSum)}</span></div>
            <div style={{ color: 'var(--border2)' }}>|</div>
            <div>Monthly Avg: <span style={{ fontWeight: '800', color: 'var(--ink)' }}>{fmtINR(gridModalTab === 'planned' ? totalPlannedSum / 12 : totalActualSum / 12)}</span></div>
            <div style={{ color: 'var(--border2)' }}>|</div>
            <div>Highest: <span style={{ fontWeight: '800', color: 'var(--ink)' }}>{highestMonth} ({fmtINR(maxVal)})</span></div>
            <div style={{ color: 'var(--border2)' }}>|</div>
            <div>Lowest: <span style={{ fontWeight: '800', color: 'var(--ink)' }}>{lowestMonth} ({fmtINR(minVal)})</span></div>
            <div style={{ color: 'var(--border2)' }}>|</div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span>Planned Total: <span style={{ fontWeight: '800', color: 'var(--ink)' }}>{fmtINR(totalPlannedSum)}</span></span>
              <span>Actual Total: <span style={{ fontWeight: '800', color: '#1a6b3c' }}>{fmtINR(totalActualSum)}</span></span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text2)', fontWeight: '700', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <span>{gridRows.length} rows</span>
            <span style={{ color: 'var(--border2)' }}>|</span>
            <span style={{ color: gridModalTab === 'planned' ? 'var(--text2)' : '#1a6b3c', display: 'flex', alignItems: 'center', gap: '4px' }}>
              {gridModalTab === 'planned' ? 'Planned' : 'Actual'}
            </span>
          </div>
        </div>

        {/* Spreadsheet matrix container */}
        <div className="grid-table-container">
          <table className="grid-table">
            <thead>
              <tr>
                <th className="col-sticky-1">Type</th>
                <th className="col-sticky-2">Name / Source</th>
                {FY_MONTHS.map(m => <th key={m} className="col-month">{m.toUpperCase()}</th>)}
                <th className="col-fy-total">FY Total</th>
              </tr>
              {gridModalTab === 'actual' && (
                <tr>
                  <th className="col-sticky-1 sub-hdr" colSpan="2" style={{ textAlign: 'center', fontWeight: '700', color: 'var(--text2)', background: '#f3f2ee' }}>
                    ← PLANNED / ACTUAL →
                  </th>
                  {FY_MONTHS.map(m => (
                    <th key={m} className="sub-hdr col-month" style={{ color: '#1a6b3c', fontWeight: '700', fontSize: '10px', background: '#f3f2ee' }}>
                      PLAN / ACTUAL
                    </th>
                  ))}
                  <th className="sub-hdr col-fy-total">
                    TOTALS
                  </th>
                </tr>
              )}
            </thead>
            <tbody>
              {gridRows.map((row, rIdx) => {
                const rowPlannedSum = rowTotalsPlanned[rIdx];
                const rowActualSum = rowTotalsActual[rIdx];
                const activeRowSum = gridModalTab === 'planned' ? rowPlannedSum : rowActualSum;

                return (
                  <tr key={rIdx}>
                    {/* TYPE dropdown */}
                    <td className="col-sticky-1">
                      <select 
                        className="grid-type-dropdown"
                        value={row.type}
                        onChange={e => handleRowTypeChange(rIdx, e.target.value)}
                      >
                        {type === 'income' ? (
                          incomeTypes.map(t => <option key={t.id} value={t.id}>{t.label}</option>)
                        ) : type === 'insurance' ? (
                          [
                            { id: 'life', label: 'Term / Life' },
                            { id: 'health', label: 'Family Health' },
                            { id: 'motor', label: 'Vehicle Assurance' },
                            { id: 'property', label: 'Property Shield' },
                            { id: 'other', label: 'Other' }
                          ].map(t => <option key={t.id} value={t.id}>{t.label}</option>)
                        ) : type === 'assets' ? (
                          [
                            'Residential Property', 'Commercial Property', 'Land',
                            'Stocks', 'Mutual Funds', 'Bonds', 'Cryptocurrency',
                            'Gold', 'Silver', 'Jewelry', 'Diamonds', 'Other'
                          ].map(c => <option key={c} value={c}>{c}</option>)
                        ) : type === 'liabilities' ? (
                          [
                            'Home Loan', 'Personal Loan', 'Auto Loan', 'Education Loan',
                            'Business Loan', 'Credit Card', 'Line of Credit', 'Overdraft',
                            'Short-term Borrowing', 'Family Loan', 'Vendor Payables',
                            'Lease Obligation', 'Other'
                          ].map(c => <option key={c} value={c}>{c}</option>)
                        ) : (
                          expenseCategories.map(c => <option key={c} value={c}>{c}</option>)
                        )}
                      </select>
                    </td>

                    {/* NAME/SOURCE text field */}
                    <td className="col-sticky-2">
                      <div className="grid-name-input-wrapper">
                        <input 
                          type="text"
                          className="grid-name-input"
                          value={row.name}
                          onChange={e => handleRowNameChange(rIdx, e.target.value)}
                          placeholder={
                            type === 'income' ? 'e.g. Salary' : 
                            type === 'insurance' ? 'e.g. Life Cover' : 
                            type === 'assets' ? 'e.g. Apartment' : 
                            type === 'liabilities' ? 'e.g. SBI Home Loan' : 
                            'e.g. Rent'
                          }
                        />
                        <button 
                          className="grid-row-delete-btn"
                          onClick={() => handleRemoveRow(rIdx)}
                          title="Remove Row"
                        >
                          ×
                        </button>
                      </div>
                    </td>

                    {/* 12 MONTH VALUES columns */}
                    {FY_MONTHS.map((m, mIdx) => {
                      const plannedVal = row.monthlyPlanned[mIdx];
                      const actualVal = row.monthlyActual[mIdx];

                      return (
                        <td key={mIdx} className="col-month" style={{ background: gridModalTab === 'actual' ? '#faf9f6' : 'var(--surface)' }}>
                          {gridModalTab === 'planned' ? (
                            <input 
                              type="number"
                              className="grid-cell-input"
                              value={plannedVal}
                              onChange={e => handleCellChange(rIdx, mIdx, e.target.value)}
                              placeholder="0"
                            />
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                              <span className="actual-cell-planned-val">
                                ₹{plannedVal.toLocaleString('en-IN')}
                              </span>
                              <input 
                                type="number"
                                className="grid-cell-input"
                                value={actualVal}
                                onChange={e => handleCellChange(rIdx, mIdx, e.target.value)}
                                placeholder="0"
                                style={{ 
                                  fontWeight: '700',
                                  color: actualVal === plannedVal ? 'var(--ink)' : (
                                    type === 'income' 
                                      ? (actualVal > plannedVal ? '#1a6b3c' : 'var(--danger)') 
                                      : (actualVal > plannedVal ? 'var(--danger)' : '#1a6b3c')
                                  )
                                }}
                              />
                              {actualVal !== plannedVal && (
                                <span 
                                  className="actual-cell-deviation-val" 
                                  style={{ 
                                    color: type === 'income' 
                                      ? (actualVal > plannedVal ? '#1a6b3c' : 'var(--danger)') 
                                      : (actualVal > plannedVal ? 'var(--danger)' : '#1a6b3c')
                                  }}
                                >
                                  {actualVal > plannedVal ? '+' : ''}₹{(actualVal - plannedVal).toLocaleString('en-IN')}
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                      );
                    })}

                    {/* FY TOTAL column */}
                    <td className="col-fy-total" style={{ background: gridModalTab === 'actual' ? '#f0f4f1' : '#f4fbf6', fontWeight: '800' }}>
                      {gridModalTab === 'planned' ? (
                        <span style={{ color: 'var(--accent)', fontSize: '13.5px' }}>
                          {fmtINR(activeRowSum)}
                        </span>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ fontSize: '10px', color: 'var(--text3)', fontWeight: '600' }}>
                            ₹{rowPlannedSum.toLocaleString('en-IN')}
                          </span>
                          <span 
                            style={{ 
                              fontWeight: '800', 
                              fontSize: '13.5px',
                              color: rowActualSum === rowPlannedSum ? 'var(--ink)' : (
                                type === 'income'
                                  ? (rowActualSum > rowPlannedSum ? '#1a6b3c' : 'var(--danger)')
                                  : (rowActualSum > rowPlannedSum ? 'var(--danger)' : '#1a6b3c')
                              )
                            }}
                          >
                            ₹{rowActualSum.toLocaleString('en-IN')}
                          </span>
                          {rowActualSum !== rowPlannedSum && (
                            <span 
                              style={{ 
                                fontSize: '9.5px', 
                                fontWeight: '700', 
                                color: type === 'income'
                                  ? (rowActualSum > rowPlannedSum ? '#1a6b3c' : 'var(--danger)')
                                  : (rowActualSum > rowPlannedSum ? 'var(--danger)' : '#1a6b3c')
                              }}
                            >
                              {rowActualSum > rowPlannedSum ? '+' : ''}₹{(rowActualSum - rowPlannedSum).toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}

              {/* DYNAMIC LEDGER TOTAL ROW */}
              <tr className="grid-total-row">
                <td className="col-sticky-1" colSpan="2" style={{ fontWeight: '800', verticalAlign: 'middle' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', width: '14px', height: '14px', gap: '2px' }}>
                      <div style={{ background: '#ff5f56', borderRadius: '1px' }}></div>
                      <div style={{ background: '#ffbd2e', borderRadius: '1px' }}></div>
                      <div style={{ background: '#27c93f', borderRadius: '1px' }}></div>
                      <div style={{ background: '#419dfa', borderRadius: '1px' }}></div>
                    </div>
                    <span style={{ color: '#ffffff', fontWeight: '800', fontSize: '13px' }}>
                      Total {
                        type === 'income' ? 'Income' : 
                        type === 'insurance' ? 'Premiums' : 
                        type === 'assets' ? 'Asset Valuation' : 
                        type === 'liabilities' ? 'Outstanding Debt' : 
                        'Expenses'
                      }
                    </span>
                  </div>
                </td>

                {/* Columns totals */}
                {FY_MONTHS.map((m, mIdx) => {
                  const plannedColTotal = columnTotalsPlanned[mIdx];
                  const actualColTotal = columnTotalsActual[mIdx];

                  return (
                    <td key={mIdx} className="col-month">
                      {gridModalTab === 'planned' ? (
                        <span style={{ color: '#ffffff', fontWeight: '800', fontSize: '13.5px' }}>{fmtINR(plannedColTotal)}</span>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ fontSize: '10px', color: '#a0a0a5', fontWeight: '600' }}>
                            ₹{plannedColTotal.toLocaleString('en-IN')}
                          </span>
                          <span 
                            style={{ 
                              fontWeight: '800', 
                              fontSize: '13.5px',
                              color: actualColTotal === plannedColTotal ? '#ffffff' : (
                                type === 'income'
                                  ? (actualColTotal > plannedColTotal ? '#30d158' : '#ff453a')
                                  : (actualColTotal > plannedColTotal ? '#ff453a' : '#30d158')
                              )
                            }}
                          >
                            ₹{actualColTotal.toLocaleString('en-IN')}
                          </span>
                          {actualColTotal !== plannedColTotal && (
                            <span 
                              style={{ 
                                fontSize: '9.5px', 
                                fontWeight: '700', 
                                color: type === 'income'
                                  ? (actualColTotal > plannedColTotal ? '#30d158' : '#ff453a')
                                  : (actualColTotal > plannedColTotal ? '#ff453a' : '#30d158')
                              }}
                            >
                              {actualColTotal > plannedColTotal ? '+' : ''}₹{(actualColTotal - plannedColTotal).toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  );
                })}

                {/* Cumulative grand total */}
                <td className="grid-total-row-fy-total">
                  {gridModalTab === 'planned' ? (
                    <span style={{ fontSize: '14px', fontWeight: '800' }}>{fmtINR(totalPlannedSum)}</span>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px', color: '#ffffff', opacity: 0.8 }}>
                        ₹{totalPlannedSum.toLocaleString('en-IN')}
                      </span>
                      <span style={{ fontWeight: '800', fontSize: '14.5px' }}>
                        ₹{totalActualSum.toLocaleString('en-IN')}
                      </span>
                      {totalActualSum !== totalPlannedSum && (
                        <span style={{ fontSize: '10px', fontWeight: '700', color: '#ffffff' }}>
                          {totalActualSum > totalPlannedSum ? '+' : ''}₹{(totalActualSum - totalPlannedSum).toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Modal footer section */}
        <div className="grid-modal-footer">
          <div className="grid-footer-info">
            💡 Click any cell to edit • Select types using the dropdown • Deletions / additions will be saved on Save & Close • Sync is bi-directional
          </div>
          <div className="grid-footer-actions">
            <button className="grid-add-row-btn" onClick={handleAddRow}>
              + Add Row
            </button>
            <button className="grid-save-btn" onClick={handleSaveGridModal}>
              Save & Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
