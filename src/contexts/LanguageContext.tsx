import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '../types';
import { useAuth } from './AuthContext';

// Mock translations
const translations = {
  en: {
    'app.title': 'Factory Issue Reporting System',
    'app.login': 'Login',
    'app.logout': 'Logout',
    'app.dashboard': 'Dashboard',
    'app.profile': 'Profile',
    'app.settings': 'Settings',
    'app.notifications': 'Notifications',
    'app.issues': 'Issues',
    'app.createIssue': 'Report Issue',
    'app.search': 'Search',
    'dashboard.recent': 'Recent Issues',
    'dashboard.stats': 'Statistics',
    'issues.status.open': 'Open',
    'issues.status.in_progress': 'In Progress',
    'issues.status.resolved': 'Resolved',
    'issues.status.closed': 'Closed',
    'issues.priority.low': 'Low',
    'issues.priority.medium': 'Medium',
    'issues.priority.high': 'High',
    'issues.priority.critical': 'Critical',
  },
  es: {
    'app.title': 'Sistema de Informes de Problemas de Fábrica',
    'app.login': 'Iniciar Sesión',
    'app.logout': 'Cerrar Sesión',
    'app.dashboard': 'Panel',
    'app.profile': 'Perfil',
    'app.settings': 'Configuración',
    'app.notifications': 'Notificaciones',
    'app.issues': 'Problemas',
    'app.createIssue': 'Informar Problema',
    'app.search': 'Buscar',
    'dashboard.recent': 'Problemas Recientes',
    'dashboard.stats': 'Estadísticas',
    'issues.status.open': 'Abierto',
    'issues.status.in_progress': 'En Progreso',
    'issues.status.resolved': 'Resuelto',
    'issues.status.closed': 'Cerrado',
    'issues.priority.low': 'Baja',
    'issues.priority.medium': 'Media',
    'issues.priority.high': 'Alta',
    'issues.priority.critical': 'Crítica',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, params?: Record<string, string>) => string;
  availableLanguages: { code: Language; name: string }[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, updateUser } = useAuth();
  const [language, setLanguageState] = useState<Language>('en');

  const availableLanguages = [
    { code: 'en' as Language, name: 'English' },
    { code: 'es' as Language, name: 'Español' },
    { code: 'fr' as Language, name: 'Français' },
    { code: 'de' as Language, name: 'Deutsch' },
    { code: 'zh' as Language, name: '中文' },
  ];

  useEffect(() => {
    // Set language based on user preference or browser default
    if (user?.language) {
      setLanguageState(user.language as Language);
    } else {
      const browserLang = navigator.language.split('-')[0] as Language;
      if (Object.keys(translations).includes(browserLang)) {
        setLanguageState(browserLang);
      }
    }
  }, [user]);

  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage);
    if (user) {
      updateUser({ language: newLanguage });
    }
  };

  const t = (key: string, params?: Record<string, string>): string => {
    // Get the translation or fall back to English or the key itself
    const translationSet = translations[language] || translations.en;
    let translation = translationSet[key] || translations.en[key] || key;
    
    // Replace parameters
    if (params) {
      Object.entries(params).forEach(([paramKey, value]) => {
        translation = translation.replace(`{{${paramKey}}}`, value);
      });
    }
    
    return translation;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        availableLanguages,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};