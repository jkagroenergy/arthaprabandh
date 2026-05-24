import React, { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import ViewToggler from '../../components/ViewToggler';
import BankCard from '../../components/BankCard';

export default function BankTab({ onOpenAddModal }) {
  const {
    records,
    deleteRecord,
    updateRecord,
  } = useContext(AppContext);

  const [viewMode, setViewMode] = useState('card'); // 'card' or 'list'
  const [recordBalanceAccount, setRecordBalanceAccount] = useState(null);
  const [balanceRecordForm, setBalanceRecordForm] = useState({ 
    date: new Date().toISOString().split('T')[0], 
    balance: '' 
  });
  const [historyAccount, setHistoryAccount] = useState(null);

  const bankRecords = records.bank || [];
  const activeBankRecords = bankRecords.filter(b => b.status !== 'Closed');
  
  const totalBalance = activeBankRecords.reduce((sum, b) => sum + (parseFloat(b.balance) || 0), 0);
  const savingsBalance = activeBankRecords.filter(b => b.type === 'savings' || b.type === 'salary').reduce((sum, b) => sum + (parseFloat(b.balance) || 0), 0);
  const currentBalance = activeBankRecords.filter(b => b.type === 'current').reduce((sum, b) => sum + (parseFloat(b.balance) || 0), 0);
  
  const activeCount = activeBankRecords.length;
  const closedCount = bankRecords.filter(b => b.status === 'Closed').length;

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const getBorderColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'savings':
      case 'salary':
        return '1px solid var(--info)'; // Blue
      case 'current':
        return '1px solid var(--accent)'; // Green
      case 'joint':
        return '1px solid var(--accent2)'; // Amber
      default:
        return '1px solid var(--border)';
    }
  };

  const getBankLogo = (bankName = '') => {
    const norm = bankName.toLowerCase().replace(/\s+/g, '');
    let bg = 'var(--surface2)';
    let border = '1px solid var(--border)';
    let content = null;

    if (norm.includes('hdfc')) {
      bg = '#003366'; // HDFC Navy
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          width: '18px',
          height: '18px',
          background: '#003366',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '2px'
        }}>
          <div style={{ position: 'absolute', width: '4px', height: '4px', background: '#fff', top: 0, left: 0 }} />
          <div style={{ position: 'absolute', width: '4px', height: '4px', background: '#fff', top: 0, right: 0 }} />
          <div style={{ position: 'absolute', width: '4px', height: '4px', background: '#fff', bottom: 0, left: 0 }} />
          <div style={{ position: 'absolute', width: '4px', height: '4px', background: '#fff', bottom: 0, right: 0 }} />
          <div style={{ width: '6px', height: '6px', background: '#dc2626' }} />
        </div>
      );
    } else if (norm.includes('icici')) {
      bg = '#7c2d12'; // ICICI Maroon
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontFamily: 'serif',
          fontWeight: '900',
          fontSize: '18px',
          color: '#f59e0b',
          lineHeight: 1,
          fontStyle: 'italic',
          textShadow: '0 1px 2px rgba(0,0,0,0.2)'
        }}>
          i
        </div>
      );
    } else if (norm.includes('canara')) {
      bg = '#0284c7'; // Canara Blue
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          border: '2px solid #fff',
          borderRightColor: 'transparent',
          transform: 'rotate(-45deg)',
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            width: '5px',
            height: '5px',
            background: '#eab308',
            borderRadius: '50%',
            top: '2px',
            right: '-2px'
          }} />
        </div>
      );
    } else if (norm.includes('punjab') || norm.includes('pnb')) {
      bg = '#991b1b'; // PNB Red
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#f59e0b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '800',
          fontSize: '11px',
          color: '#991b1b'
        }}>
          P
        </div>
      );
    } else if (norm.includes('sbi') || norm.includes('statebank')) {
      bg = '#0085a1'; // SBI Cyan/Blue
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#0085a1',
          border: '3px solid #fff',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            position: 'absolute',
            bottom: '-3px',
            width: '3px',
            height: '8px',
            background: '#fff'
          }} />
        </div>
      );
    } else if (norm.includes('axis')) {
      bg = '#861f41'; // Axis Burgundy
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontFamily: 'sans-serif',
          fontSize: '16px',
          color: '#fff',
          fontStyle: 'italic',
          letterSpacing: '-1px'
        }}>
          ▲
        </div>
      );
    } else if (norm.includes('kotak')) {
      bg = '#003366'; // Kotak Navy
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontSize: '16px',
          color: '#ec1c24',
          fontFamily: 'sans-serif'
        }}>
          K
        </div>
      );
    } else if (norm.includes('baroda') || norm.includes('bob')) {
      bg = '#f15a24'; // Orange
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '800',
          fontSize: '12px',
          color: '#fff',
          lineHeight: 1,
          textAlign: 'center'
        }}>
          B
        </div>
      );
    } else if (norm.includes('indus')) {
      bg = '#6f203b'; // IndusInd Red-Maroon
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontSize: '14px',
          color: '#f59e0b',
          fontFamily: 'serif'
        }}>
          I
        </div>
      );
    } else if (norm.includes('union')) {
      bg = '#da251c'; // Union Bank Red
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontSize: '14px',
          color: '#fff',
          display: 'flex',
          gap: '1px'
        }}>
          <span>U</span><span style={{ color: '#003366' }}>B</span>
        </div>
      );
    } else if (norm.includes('idfc')) {
      bg = '#9e1b32'; // IDFC First Maroon
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '800',
          fontSize: '13px',
          color: '#eab308'
        }}>
          1
        </div>
      );
    } else if (norm.includes('yes')) {
      bg = '#0f4c81'; // Yes Bank Royal Blue
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontSize: '14px',
          color: '#f59e0b',
          fontStyle: 'italic'
        }}>
          Y
        </div>
      );
    } else if (norm.includes('federal')) {
      bg = '#003399'; // Federal Bank Blue
      border = '1px solid rgba(0,0,0,0.1)';
      content = (
        <div style={{
          fontWeight: '900',
          fontSize: '14px',
          color: '#ff9900'
        }}>
          F
        </div>
      );
    } else {
      bg = '#475569';
      content = (
        <div style={{
          fontWeight: '800',
          fontSize: '14px',
          color: '#fff',
          textTransform: 'uppercase'
        }}>
          {bankName.charAt(0) || 'B'}
        </div>
      );
    }

    return (
      <div style={{
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        background: bg,
        border: border,
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        zIndex: 2
      }}>
        {content}
      </div>
    );
  };

  const handleRecordBalanceSubmit = (e) => {
    e.preventDefault();
    if (!recordBalanceAccount) return;

    const newBalance = parseFloat(balanceRecordForm.balance) || 0;
    const updateDate = balanceRecordForm.date || new Date().toISOString().split('T')[0];

    let updatedHistory = [...(recordBalanceAccount.history || [])];
    const existingIndex = updatedHistory.findIndex(h => h.date === updateDate);
    if (existingIndex > -1) {
      updatedHistory[existingIndex].balance = newBalance;
    } else {
      updatedHistory.push({ date: updateDate, balance: newBalance });
    }

    updatedHistory.sort((a, b) => new Date(a.date) - new Date(b.date));

    updateRecord('bank', recordBalanceAccount.id, {
      balance: newBalance,
      history: updatedHistory
    });

    setRecordBalanceAccount(null);
    setBalanceRecordForm({ date: new Date().toISOString().split('T')[0], balance: '' });
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <div>
          <div className="page-title">Bank Accounts</div>
          <div className="page-subtitle">Savings, salary and current accounts</div>
        </div>
      </div>

      {/* Stat Cards Row */}
      <div className="stat-row" style={{ marginBottom: '24px' }}>
        <StatCard label="Total Balance" value={fmtINR(totalBalance)} colorClass="green" />
        <StatCard label="Savings Accounts" value={fmtINR(savingsBalance)} />
        <StatCard label="Current Accounts" value={fmtINR(currentBalance)} />
        <StatCard label="Active Accounts" value={String(activeCount)} />
        <StatCard label="Closed Accounts" value={String(closedCount)} colorClass="red" />
      </div>

      {/* Segmented View Toggler and Add Account Row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        marginTop: '8px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <ViewToggler 
          currentMode={viewMode}
          onChange={setViewMode}
          options={[
            { id: 'card', label: 'Card View', icon: '🎴' },
            { id: 'list', label: 'List View', icon: '📋' }
          ]}
        />

        <button className="btn btn-primary" onClick={() => onOpenAddModal('bank')}>
          + Add Account
        </button>
      </div>

      {/* --- CARD VIEW RENDERING --- */}
      {viewMode === 'card' && (
        <div className="bank-card-grid" style={{ marginTop: '16px' }}>
          {bankRecords.length === 0 ? (
            <div className="empty-state" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>
              No bank accounts logged.
            </div>
          ) : (
            bankRecords.map(b => {
              const last4 = b.accno ? String(b.accno).slice(-4) : '••••';
              return (
                <BankCard
                  key={b.id}
                  account={b}
                  onEdit={() => onOpenAddModal('bank', b)}
                  onRecordBalance={() => {
                    setRecordBalanceAccount(b);
                    setBalanceRecordForm({
                      date: new Date().toISOString().split('T')[0],
                      balance: b.balance || ''
                    });
                  }}
                  onViewHistory={() => setHistoryAccount(b)}
                  onDelete={() => deleteRecord('bank', b.id)}
                />
              );
            })
          )}
        </div>
      )}

      {/* --- LIST VIEW RENDERING --- */}
      {viewMode === 'list' && (
        <div className="table-wrap" style={{ marginTop: '16px', background: 'var(--surface)' }}>
          <table>
            <thead>
              <tr>
                <th>Bank Name</th>
                <th>Account Details</th>
                <th>Name on Account</th>
                <th>IFSC Code</th>
                <th>Open Date</th>
                <th>Status</th>
                <th>Balance</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bankRecords.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)' }}>
                    No bank accounts logged.
                  </td>
                </tr>
              ) : (
                bankRecords.map(b => {
                  const last4 = b.accno ? String(b.accno).slice(-4) : '••••';
                  return (
                    <tr key={b.id} style={{ opacity: b.status === 'Closed' ? 0.75 : 1 }}>
                      <td style={{ fontWeight: '600', color: 'var(--ink)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {getBankLogo(b.bank)}
                          <span>{b.bank}</span>
                        </div>
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>{b.type} (•••• {last4})</td>
                      <td>{b.holder}</td>
                      <td style={{ fontFamily: 'monospace' }}>{b.ifsc}</td>
                      <td>{b.openDate || '—'}</td>
                      <td>
                        <span className={`badge ${b.status === 'Closed' ? 'badge-red' : 'badge-green'}`}>
                          {b.status || 'Active'}
                        </span>
                      </td>
                      <td style={{ 
                        fontWeight: '600', 
                        color: b.status === 'Closed' ? 'var(--text3)' : 'var(--accent)', 
                        fontFamily: 'var(--font-serif)', 
                        fontSize: '16px' 
                      }}>
                        {fmtINR(b.balance)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                          <button 
                            className="icon-btn" 
                            title="Edit Account Details"
                            onClick={() => onOpenAddModal('bank', b)}
                          >
                            ✏️
                          </button>
                          <button 
                            className="icon-btn" 
                            title="Record Balance Update"
                            onClick={() => {
                              setRecordBalanceAccount(b);
                              setBalanceRecordForm({
                                date: new Date().toISOString().split('T')[0],
                                balance: b.balance || ''
                              });
                            }}
                          >
                            💰
                          </button>
                          <button 
                            className="icon-btn" 
                            title="View Balance Trend"
                            onClick={() => setHistoryAccount(b)}
                          >
                            🕒
                          </button>
                          <button 
                            className="icon-btn danger" 
                            title="Delete Account"
                            onClick={() => deleteRecord('bank', b.id)}
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* --- RECORD BALANCE MODAL --- */}
      {recordBalanceAccount && (
        <div className="modal-overlay open">
          <div className="modal-box" style={{ maxWidth: '480px' }}>
            <div className="modal-hdr">
              <h3 style={{ color: 'var(--accent)', fontSize: '18px', fontWeight: '700' }}>
                Record Balance: {recordBalanceAccount.bank}
              </h3>
              <button className="modal-close" onClick={() => setRecordBalanceAccount(null)}>×</button>
            </div>
            <form onSubmit={handleRecordBalanceSubmit}>
              <div className="modal-body" style={{ padding: '24px' }}>
                <div style={{ fontSize: '12px', color: 'var(--text3)', marginBottom: '16px' }}>
                  {recordBalanceAccount.type.toUpperCase()} •••••{recordBalanceAccount.accno ? String(recordBalanceAccount.accno).slice(-4) : '••••'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '6px', display: 'block', color: 'var(--ink)' }}>As of Date</label>
                    <input 
                      type="date" 
                      value={balanceRecordForm.date} 
                      onChange={e => setBalanceRecordForm({ ...balanceRecordForm, date: e.target.value })} 
                      required 
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    />
                  </div>
                  <div className="form-field">
                    <label style={{ fontWeight: '600', marginBottom: '6px', display: 'block', color: 'var(--ink)' }}>Updated Balance (₹) *</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={balanceRecordForm.balance} 
                      onChange={e => setBalanceRecordForm({ ...balanceRecordForm, balance: e.target.value })} 
                      placeholder="e.g. 50000.00" 
                      required 
                      autoFocus
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border)' }}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer" style={{ padding: '16px 24px', background: 'var(--surface2)', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setRecordBalanceAccount(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ background: 'var(--accent)', border: 'none' }}>Save Balance</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- VIEW BALANCE HISTORY MODAL --- */}
      {historyAccount && (() => {
        const sortedHistory = [...(historyAccount.history || [])].sort((a, b) => new Date(a.date) - new Date(b.date));
        const balances = sortedHistory.map(h => h.balance);
        const maxVal = balances.length > 0 ? Math.max(...balances) : 0;
        const minVal = balances.length > 0 ? Math.min(...balances) : 0;
        const valRange = maxVal - minVal || 1;
        
        const width = 500;
        const height = 150;
        const xPadding = 40;
        const yPadding = 20;
        const widthRange = width - 2 * xPadding;
        const heightRange = height - 2 * yPadding;
        
        const points = sortedHistory.map((item, idx) => {
          const x = xPadding + (idx / (sortedHistory.length - 1 || 1)) * widthRange;
          const y = height - yPadding - ((item.balance - minVal) / valRange) * heightRange;
          return { x, y, date: item.date, balance: item.balance };
        });
        
        const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
        const fillPoints = points.length > 0 
          ? `${points[0].x},${height - yPadding} ` + polylinePoints + ` ${points[points.length-1].x},${height - yPadding}`
          : '';
          
        return (
          <div className="modal-overlay open">
            <div className="modal-box" style={{ maxWidth: '600px' }}>
              <div className="modal-hdr">
                <h3 style={{ color: 'var(--accent)', fontSize: '18px', fontWeight: '700' }}>
                  Balance Trend & History
                </h3>
                <button className="modal-close" onClick={() => setHistoryAccount(null)}>×</button>
              </div>
              <div className="modal-body" style={{ padding: '24px' }}>
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontWeight: '700', fontSize: '16px', color: 'var(--ink)' }}>{historyAccount.bank}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text3)' }}>
                    {historyAccount.type.toUpperCase()} •••••{historyAccount.accno ? String(historyAccount.accno).slice(-4) : '••••'}
                  </div>
                </div>
                
                {/* SVG Sparkline chart */}
                {sortedHistory.length > 1 ? (
                  <div style={{ background: 'var(--surface2)', padding: '16px', borderRadius: '8px', marginBottom: '24px', border: '1px solid var(--border)' }}>
                    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="150" style={{ overflow: 'visible' }}>
                      <defs>
                        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#1a6b3c" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#1a6b3c" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <line x1={xPadding} y1={yPadding} x2={width - xPadding} y2={yPadding} stroke="var(--border)" strokeDasharray="3 3" />
                      <line x1={xPadding} y1={height / 2} x2={width - xPadding} y2={height / 2} stroke="var(--border)" strokeDasharray="3 3" />
                      <line x1={xPadding} y1={height - yPadding} x2={width - xPadding} y2={height - yPadding} stroke="var(--border)" strokeDasharray="3 3" />
                      
                      <polygon points={fillPoints} fill="url(#chartGrad)" />
                      <polyline points={polylinePoints} fill="none" stroke="#1a6b3c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      {points.map((p, i) => (
                        <g key={i}>
                          <circle cx={p.x} cy={p.y} r="5" fill="#1a6b3c" stroke="#fff" strokeWidth="2" />
                          {(i === 0 || i === points.length - 1 || points.length <= 5) && (
                            <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--text2)">
                              {fmtINR(p.balance)}
                            </text>
                          )}
                        </g>
                      ))}
                    </svg>
                  </div>
                ) : (
                  <div style={{ background: 'var(--surface2)', padding: '24px', borderRadius: '8px', textAlign: 'center', color: 'var(--text3)', fontSize: '13px', marginBottom: '24px' }}>
                    Keep recording balances over time to view the trend line.
                  </div>
                )}
                
                {/* Timeline */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ fontWeight: '600', fontSize: '14px', color: 'var(--ink)', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                    Milestone Log
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0px', position: 'relative' }}>
                    {sortedHistory.map((item, idx) => {
                      const prevItem = sortedHistory[idx - 1];
                      let pct = null;
                      if (prevItem && prevItem.balance > 0) {
                        pct = ((item.balance - prevItem.balance) / prevItem.balance) * 100;
                      }
                      
                      return (
                        <div key={idx} style={{ display: 'flex', gap: '16px', position: 'relative', paddingBottom: idx === sortedHistory.length - 1 ? '0' : '20px' }}>
                          {idx !== sortedHistory.length - 1 && (
                            <div style={{
                              position: 'absolute',
                              left: '6px',
                              top: '16px',
                              bottom: '0',
                              width: '2px',
                              background: 'var(--border)'
                            }} />
                          )}
                          
                          <div style={{
                            width: '14px',
                            height: '14px',
                            borderRadius: '50%',
                            background: '#1a6b3c',
                            border: '3px solid #fff',
                            boxShadow: '0 0 0 1px var(--border)',
                            zIndex: 1,
                            marginTop: '3px',
                            flexShrink: 0
                          }} />
                          
                          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--ink)' }}>
                                {fmtINR(item.balance)}
                              </div>
                              <div style={{ fontSize: '11px', color: 'var(--text3)' }}>
                                {item.date}
                              </div>
                            </div>
                            
                            {pct !== null && (
                              <div style={{ 
                                fontSize: '12px', 
                                fontWeight: '700', 
                                color: pct >= 0 ? '#1a6b3c' : 'var(--danger)',
                                background: pct >= 0 ? '#e8f5ee' : 'var(--danger-light)',
                                padding: '2px 8px',
                                borderRadius: '12px'
                              }}>
                                {pct >= 0 ? '+' : ''}{pct.toFixed(1)}%
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
