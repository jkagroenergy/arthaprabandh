import React, { useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';
import StatCard from '../../components/StatCard';
import ViewToggler from '../../components/ViewToggler';
import FilterChips from '../../components/FilterChips';
import AssetCard from '../../components/AssetCard';

export default function AssetTab({ onOpenAddModal, onOpenGridModal }) {
  const {
    records,
    deleteRecord,
  } = useContext(AppContext);

  const [selectedAssetFY, setSelectedAssetFY] = useState('FY 2026-27');
  const [assetFilterStatus, setAssetFilterStatus] = useState('all'); // 'all', 'active', 'sold'
  const [assetViewMode, setAssetViewMode] = useState('list'); // 'card' or 'list'

  const isAssetInFY = (buyDate, fy) => {
    if (!buyDate) return true;
    const match = fy.match(/FY (\d{4})-\d{2}/);
    if (!match) return true;
    const startYear = parseInt(match[1]);
    const endYear = startYear + 1;
    const endOfFY = new Date(`${endYear}-03-31T23:59:59`);
    return new Date(buyDate) <= endOfFY;
  };

  const calculateAssetStats = () => {
    const assetsList = (records.assets || []).filter(ast => isAssetInFY(ast.buyDate, selectedAssetFY));
    let totalInvestment = 0;
    let currentPortfolioValue = 0;
    let netCapitalGainLoss = 0;
    let totalAssetsCount = assetsList.length;

    assetsList.forEach(ast => {
      const qty = ast.qty !== undefined ? parseFloat(ast.qty) : 1;
      const purchasePrice = ast.purchasePrice !== undefined ? parseFloat(ast.purchasePrice) : (parseFloat(ast.val) || 0);
      const currentPrice = ast.currentPrice !== undefined ? parseFloat(ast.currentPrice) : (parseFloat(ast.currentVal) || purchasePrice);
      
      const cost = purchasePrice * qty;
      const value = currentPrice * qty;
      const gain = value - cost;

      totalInvestment += cost;
      
      const status = ast.status || 'active';
      if (status === 'active') {
        currentPortfolioValue += value;
      }
      
      netCapitalGainLoss += gain;
    });

    return {
      totalInvestment,
      currentPortfolioValue,
      netCapitalGainLoss,
      totalAssetsCount
    };
  };

  const stats = calculateAssetStats();

  const filteredAssets = (records.assets || []).filter(ast => {
    if (!isAssetInFY(ast.buyDate, selectedAssetFY)) return false;
    const status = ast.status || 'active';
    if (assetFilterStatus === 'active') {
      return status === 'active';
    }
    if (assetFilterStatus === 'sold') {
      return status === 'sold';
    }
    return true;
  });

  const fmtINR = (val) => {
    if (val === undefined || val === null || isNaN(val)) return '₹0';
    return '₹' + Math.round(val).toLocaleString('en-IN');
  };

  const getSubcatIcon = (subcat) => {
    switch (subcat) {
      case 'Residential Property':
      case 'Commercial Property':
      case 'Land':
        return '🏠';
      case 'Stocks':
      case 'Mutual Funds':
      case 'Bonds':
      case 'Cryptocurrency':
        return '📈';
      case 'Car':
      case 'Motorcycle':
      case 'Scooter':
      case 'Other Vehicle':
        return '🚗';
      case 'Gold':
      case 'Silver':
      case 'Jewelry':
      case 'Diamonds':
        return '💍';
      default:
        return '💻';
    }
  };

  return (
    <div>
      <div className="page-header" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div className="page-title">Asset Portfolio</div>
          <div className="page-subtitle">Real estate, mutual funds, sovereign gold bonds, and other holdings.</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Financial Year</label>
            <select 
              value={selectedAssetFY} 
              onChange={e => setSelectedAssetFY(e.target.value)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--ink)',
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer',
                outline: 'none',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <option value="FY 2024-25">FY 2024-25</option>
              <option value="FY 2025-26">FY 2025-26</option>
              <option value="FY 2026-27">FY 2026-27</option>
              <option value="FY 2027-28">FY 2027-28</option>
            </select>
          </div>
        </div>
      </div>

      {/* High-density Statistics Row */}
      <div className="stat-row" style={{ marginBottom: '24px' }}>
        <StatCard label="Total Investment" value={fmtINR(stats.totalInvestment)} borderLeftColor="var(--info)" />
        <StatCard label="Current Portfolio Value" value={fmtINR(stats.currentPortfolioValue)} colorClass="green" borderLeftColor="var(--accent)" />
        <StatCard 
          label="Net Capital Gain/Loss" 
          value={(stats.netCapitalGainLoss >= 0 ? '+' : '') + fmtINR(stats.netCapitalGainLoss)} 
          colorClass={stats.netCapitalGainLoss >= 0 ? 'green' : 'red'}
          borderLeftColor={stats.netCapitalGainLoss >= 0 ? 'var(--accent)' : 'var(--danger)'} 
        />
        <StatCard label="Total Assets" value={String(stats.totalAssetsCount)} borderLeftColor="var(--accent2)" />
      </div>

      {/* Interactive Filter Pills */}
      <FilterChips 
        selected={assetFilterStatus}
        onChange={setAssetFilterStatus}
        options={[
          { id: 'all', label: 'All Assets' },
          { id: 'active', label: 'Active (Not Sold)' },
          { id: 'sold', label: 'Sold' }
        ]}
        style={{ marginBottom: '16px' }}
      />

      {/* Segmented View Toggler and Add Asset Row */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        marginTop: '16px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <ViewToggler 
          currentMode={assetViewMode}
          onChange={setAssetViewMode}
          options={[
            { id: 'card', label: 'Card View', icon: '🎴' },
            { id: 'list', label: 'List View', icon: '📋' },
            { id: 'grid', label: 'Grid View', icon: '🌐' }
          ]}
        />

        <button className="btn btn-primary" onClick={() => onOpenAddModal('assets')}>
          + Add Asset
        </button>
      </div>

      {/* LIST VIEW */}
      {assetViewMode === 'list' && (
        <div className="table-wrap" style={{ marginTop: '16px', background: 'var(--surface)' }}>
          <table>
            <thead>
              <tr>
                <th>Asset Type</th>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Purchase Price (₹)</th>
                <th style={{ textAlign: 'right' }}>Current/Sale Price (₹)</th>
                <th style={{ textAlign: 'right' }}>Capital Gain/Loss (₹)</th>
                <th style={{ textAlign: 'center' }}>Status</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text3)' }}>
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>🏠</div>
                    <div style={{ fontSize: '14px', fontWeight: '500' }}>No assets found</div>
                  </td>
                </tr>
              ) : (
                filteredAssets.map(ast => {
                  const qty = ast.qty !== undefined ? parseFloat(ast.qty) : 1;
                  const purchasePrice = ast.purchasePrice !== undefined ? parseFloat(ast.purchasePrice) : (parseFloat(ast.val) || 0);
                  const currentPrice = ast.currentPrice !== undefined ? parseFloat(ast.currentPrice) : (parseFloat(ast.currentVal) || purchasePrice);
                  
                  const cost = purchasePrice * qty;
                  const value = currentPrice * qty;
                  const gain = value - cost;
                  const pct = cost > 0 ? (gain / cost) * 100 : 0;
                  const status = ast.status || 'active';
                  
                  return (
                    <tr key={ast.id}>
                      <td>
                        <span style={{ marginRight: '6px' }}>{getSubcatIcon(ast.subcat || 'Other')}</span>
                        {ast.subcat || 'Other'}
                      </td>
                      <td style={{ fontWeight: '600', color: 'var(--text-bright)' }}>
                        {ast.name || ast.description}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {fmtINR(cost)}
                        {qty > 1 && (
                          <div style={{ fontSize: '10.5px', color: 'var(--text3)', marginTop: '2px' }}>
                            {qty} × {fmtINR(purchasePrice)}
                          </div>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {fmtINR(value)}
                        {qty > 1 && (
                          <div style={{ fontSize: '10.5px', color: 'var(--text3)', marginTop: '2px' }}>
                            {qty} × {fmtINR(currentPrice)}
                          </div>
                        )}
                      </td>
                      <td style={{ 
                        textAlign: 'right', 
                        fontWeight: '700', 
                        color: gain >= 0 ? 'var(--accent)' : 'var(--danger)' 
                      }}>
                        {gain >= 0 ? '+' : ''}{fmtINR(gain)}
                        <div style={{ fontSize: '10.5px', fontWeight: '600', marginTop: '2px' }}>
                          ({gain >= 0 ? '+' : ''}{pct.toFixed(1)}%)
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`badge ${status === 'active' ? 'badge-green' : 'badge-red'}`} style={{ textTransform: 'none' }}>
                          {status === 'active' ? 'Active' : 'Sold'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button 
                            className="icon-btn" 
                            onClick={() => onOpenAddModal('assets', ast)}
                            title="Edit Asset"
                          >
                            ✏️
                          </button>
                          <button 
                            className="icon-btn danger" 
                            onClick={() => deleteRecord('assets', ast.id)}
                            title="Delete Asset"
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

      {/* CARD VIEW */}
      {assetViewMode === 'card' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', marginTop: '16px' }}>
          {filteredAssets.length === 0 ? (
            <div style={{ gridColumn: '1/-1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', gap: '12px' }}>
              <div style={{ fontSize: '48px' }}>🏠</div>
              <div style={{ color: 'var(--text3)', fontSize: '14px', fontWeight: '500' }}>No assets found</div>
            </div>
          ) : (
            filteredAssets.map(ast => {
              const qty = ast.qty !== undefined ? parseFloat(ast.qty) : 1;
              const purchasePrice = ast.purchasePrice !== undefined ? parseFloat(ast.purchasePrice) : (parseFloat(ast.val) || 0);
              const currentPrice = ast.currentPrice !== undefined ? parseFloat(ast.currentPrice) : (parseFloat(ast.currentVal) || purchasePrice);
              
              const cost = purchasePrice * qty;
              const value = currentPrice * qty;
              const gain = value - cost;
              const pct = cost > 0 ? (gain / cost) * 100 : 0;
              
              const status = ast.status || 'active';
              const holdingYears = ast.buyDate ? ((new Date() - new Date(ast.buyDate)) / (365.25 * 24 * 3600 * 1000)).toFixed(1) : '—';

              return (
                <AssetCard
                  key={ast.id}
                  asset={ast}
                  onEdit={() => onOpenAddModal('assets', ast)}
                  onDelete={() => deleteRecord('assets', ast.id)}
                />
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
