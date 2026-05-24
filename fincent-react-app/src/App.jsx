import React, { useContext } from 'react';
import { AppProvider, AppContext } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AlertToast from './components/AlertToast';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Finances from './pages/Finances';
import GoalsAndInvestments from './pages/GoalsAndInvestments';
import Taxation from './pages/Taxation';
import Planning from './pages/Planning';
import RiskAndReports from './pages/RiskAndReports';
import EntityPage from './pages/EntityPage';
import OnboardingWizard from './components/OnboardingWizard';
import './App.css';

function AppContent() {
  const { loggedIn, activePage, onboardingComplete, showSetupWizard } = useContext(AppContext);

  if (!loggedIn) {
    return <Landing />;
  }

  if (!onboardingComplete || showSetupWizard) {
    return <OnboardingWizard />;
  }

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'bank':
      case 'income':
      case 'expense':
      case 'assets':
      case 'liabilities':
      case 'insurance':
        return <Finances />;
      case 'goals':
      case 'investments':
      case 'sip':
      case 'epf':
      case 'fd':
      case 'goalmapping':
        return <GoalsAndInvestments />;
      case 'taxregime':
      case 'taxcalc':
      case 'advancetax':
      case 'savetax':
      case 'form26as':
      case 'cg':
        return <Taxation />;
      case 'budget':
      case 'emergency':
      case 'nomination':
      case 'loanprepay':
      case 'scenario':
      case 'retirement':
      case 'buckets':
      case 'coastfire':
      case 'recurring':
      case 'fundsuggestions':
      case 'cashflow':
        return <Planning />;
      case 'riskprofile':
      case 'creditscore':
      case 'reports':
      case 'alerts':
        return <RiskAndReports />;
      case 'entity':
        return <EntityPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div id="app">
      <Header />
      <div className="body-wrap">
        <Sidebar />
        <main className="main">
          {renderActivePage()}
        </main>
      </div>
      <AlertToast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
