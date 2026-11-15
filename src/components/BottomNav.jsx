import React from 'react';
import { motion } from 'framer-motion';
import { HomeIcon, BarChart3, UserCircle } from 'lucide-react';

export const BottomNav = ({ currentView, showSearch, onHome, onSearch, onStats, onProfile }) => {
  const tabs = [
    {
      icon: <HomeIcon size={22} />,
      label: 'Inicio',
      action: onHome,
      active: currentView === 'selector'
    },
    {
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      ),
      label: 'Buscar',
      action: onSearch,
      active: showSearch
    },
    {
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9"/>
          <path d="M9 9l2 2 4-4"/>
        </svg>
      ),
      label: 'Quiz',
      action: onStats,
      active: currentView === 'level' || currentView === 'level-selector'
    },
    {
      icon: <UserCircle size={22} />,
      label: 'Perfil',
      action: onProfile,
      active: currentView === 'profile'
    }
  ];

  return (
    <div
      data-tour="bottom-nav"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 200,
        background: 'rgba(15,20,41,0.97)',
        borderTop: '1px solid rgba(121,134,203,0.15)',
        backdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        paddingTop: '0.6rem',
        paddingBottom: 'calc(0.6rem + env(safe-area-inset-bottom, 0px))'
      }}
    >
      {tabs.map((tab, i) => (
        <motion.button
          key={i}
          whileTap={{ scale: 0.82 }}
          onClick={tab.action}
          style={{
            flex: 1,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.2rem',
            padding: '0.4rem 0',
            color: tab.active ? '#FFB300' : 'rgba(255,255,255,0.35)',
            fontFamily: "'Nunito', system-ui",
            fontSize: '0.62rem',
            fontWeight: 700,
            transition: 'color 0.15s'
          }}
        >
          {tab.icon}
          {tab.label}
        </motion.button>
      ))}
    </div>
  );
};
