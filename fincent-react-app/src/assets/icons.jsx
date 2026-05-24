import React from 'react';

// Common base style for unified line-art aesthetics
const baseSvgProps = (size = 18, className = '') => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className
});

export const EditIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z" />
  </svg>
);

export const DeleteIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

export const HistoryIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
    <path d="M12 2a10 10 0 1 0 10 10" />
  </svg>
);

export const BalanceIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <rect x="2" y="5" width="20" height="14" rx="2" ry="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
);

export const PlusIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const CloseIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

// Unified Financial Category & Brand Icons
export const HomeIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

export const LightningIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

export const TaxIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

export const ShieldIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

export const UsersIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export const BasketIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);

export const SchoolIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="m12 3-10 9h3v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8h3z" />
    <path d="M9 22V12h6v10" />
  </svg>
);

export const BookIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

export const ArtIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" />
    <path d="M12 8A1 1 0 1 0 12 6A1 1 0 1 0 12 8Z" />
    <path d="M16 11A1 1 0 1 0 16 9A1 1 0 1 0 16 11Z" />
    <path d="M8 11A1 1 0 1 0 8 9A1 1 0 1 0 8 11Z" />
    <path d="M12 18C15 18 17 15 17 15H7C7 15 9 18 12 18Z" />
  </svg>
);

export const StethoscopeIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M4.5 16.5c-1.5 1.26-2.5 3.19-2.5 5.5h20c0-2.31-1-4.24-2.5-5.5" />
    <circle cx="12" cy="7" r="5" />
  </svg>
);

export const WalletIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" />
    <path d="M4 6v12c0 1.1.9 2 2 2h14v-4" />
    <path d="M18 12a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4v-6z" />
  </svg>
);

export const CartIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

export const FlameIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
);

export const SoapIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M7 11V7a5 5 0 0 1 10 0v4M5 11h14v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-9z" />
    <line x1="12" y1="15" x2="12" y2="18" />
  </svg>
);

export const SpiceIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10M12 2a10 10 0 0 1 10 10M12 22c3-4 3-9 0-14M12 6c-3 3-3 7 0 10" />
  </svg>
);

export const LotionIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <rect x="6" y="8" width="12" height="13" rx="2" />
    <path d="M9 8V5a2 2 0 0 1 4 0v3" />
    <line x1="12" y1="2" x2="12" y2="4" />
  </svg>
);

export const ShirtIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M20.38 3.46L16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2L3.62 3.46a2 2 0 0 0-2.24.44l-1 1a2 2 0 0 0-.17 2.52L5 13v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7l4.79-5.58a2 2 0 0 0-.17-2.52l-1-1a2 2 0 0 0-2.24-.44z" />
  </svg>
);

export const WrenchIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
);

export const FuelIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <rect x="3" y="4" width="12" height="16" rx="2" />
    <line x1="3" y1="10" x2="15" y2="10" />
    <path d="M15 7h4v5l2.5 1.5M19 19v-2a2 2 0 0 0-2-2" />
  </svg>
);

export const MedicalIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <line x1="12" y1="8" x2="12" y2="16" />
    <line x1="8" y1="12" x2="16" y2="12" />
  </svg>
);

export const FilmIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
    <line x1="7" y1="2" x2="7" y2="22" />
    <line x1="17" y1="2" x2="17" y2="22" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <line x1="2" y1="7" x2="7" y2="7" />
    <line x1="2" y1="17" x2="7" y2="17" />
    <line x1="17" y1="17" x2="22" y2="17" />
    <line x1="17" y1="7" x2="22" y2="7" />
  </svg>
);

export const CoinIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="16" />
    <path d="M8 10h6.5a2.5 2.5 0 0 0 0-5H12M12 12h3a2.5 2.5 0 0 1 0 5H9.5" />
  </svg>
);

export const StocksIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

export const CreditCardIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
);

export const GraduationCapIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
    <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
  </svg>
);

export const BriefcaseIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

export const KeyIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.778-7.778zM12 12l9-9M16.5 7.5L19 10m-4-4L17.5 9" />
  </svg>
);

export const HeartIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

export const CarIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
    <circle cx="7" cy="17" r="2" />
    <path d="M9 17h6" />
    <circle cx="17" cy="17" r="2" />
  </svg>
);

export const TrendDownIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
    <polyline points="17 18 23 18 23 12" />
  </svg>
);

export const ComputerIcon = ({ size = 18, className = '' }) => (
  <svg {...baseSvgProps(size, className)}>
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);
