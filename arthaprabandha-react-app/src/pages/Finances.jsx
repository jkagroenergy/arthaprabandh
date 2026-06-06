import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import BankTab from './finances/BankTab';
import IncomeTab from './finances/IncomeTab';
import ExpenseTab from './finances/ExpenseTab';
import AssetTab from './finances/AssetTab';
import LiabilityTab from './finances/LiabilityTab';
import InsuranceTab from './finances/InsuranceTab';
import MonthlyGridModal from '../components/MonthlyGridModal';
import CommonAddModal from './finances/CommonAddModal';
import './finances/Finances.css';

export default function Finances() {
  const { 
    activePage,
    showGridModal,
    setShowGridModal,
    gridModalType,
    gridModalFY,
    openGridModal
  } = useContext(AppContext);

  // Modal triggers & editing states
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalType, setModalType] = useState('bank');
  const [editingRecord, setEditingRecord] = useState(null);

  const handleOpenAddModal = (type, record = null) => {
    setModalType(type);
    setEditingRecord(record);
    setShowAddModal(true);
  };

  const handleOpenGridModal = (type, year = 'FY 2026-27') => {
    openGridModal(type, year);
  };

  const subpages = [
    { id: 'bank', label: '🏦 Bank Accounts' },
    { id: 'income', label: '💰 Income Sources' },
    { id: 'expense', label: '💸 Expenses' },
    { id: 'assets', label: '🏠 Asset Portfolio' },
    { id: 'liabilities', label: '📉 Liabilities / Loans' },
    { id: 'insurance', label: '🛡️ Insurance Policies' }
  ];

  const currentTab = subpages.some(p => p.id === activePage) ? activePage : 'bank';

  return (
    <section className="page active">
      {currentTab === 'bank' && (
        <BankTab onOpenAddModal={handleOpenAddModal} />
      )}
      {currentTab === 'income' && (
        <IncomeTab onOpenAddModal={handleOpenAddModal} onOpenGridModal={handleOpenGridModal} />
      )}
      {currentTab === 'expense' && (
        <ExpenseTab onOpenAddModal={handleOpenAddModal} onOpenGridModal={handleOpenGridModal} />
      )}
      {currentTab === 'assets' && (
        <AssetTab onOpenAddModal={handleOpenAddModal} onOpenGridModal={handleOpenGridModal} />
      )}
      {currentTab === 'liabilities' && (
        <LiabilityTab onOpenAddModal={handleOpenAddModal} onOpenGridModal={handleOpenGridModal} />
      )}
      {currentTab === 'insurance' && (
        <InsuranceTab onOpenAddModal={handleOpenAddModal} onOpenGridModal={handleOpenGridModal} />
      )}

      {/* Unified Add/Edit Form Overlay */}
      <CommonAddModal 
        isOpen={showAddModal}
        modalType={modalType}
        editingRecord={editingRecord}
        onClose={() => {
          setShowAddModal(false);
          setEditingRecord(null);
        }}
      />

      {/* Unified Monthly Grid spreadsheet Overlay */}
      <MonthlyGridModal 
        isOpen={showGridModal}
        type={gridModalType}
        financialYear={gridModalFY}
        onClose={() => setShowGridModal(false)}
      />
    </section>
  );
}
