import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Calendar, 
  Download, 
  FileText, 
  Filter, 
  ListChecks, 
  Map, 
  MessageSquare, 
  Settings, 
  UserPlus 
} from 'lucide-react';
import IssueList from '../components/manager/IssueList';
import AnalyticsPanel from '../components/manager/AnalyticsPanel';
import MaintenanceSchedule from '../components/manager/MaintenanceSchedule';
import WeeklyReport from '../components/manager/WeeklyReport';
import FilterPanel from '../components/manager/FilterPanel';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

const ManagerDashboard = () => {
  const [activeTab, setActiveTab] = useState('issues');
  const { user } = useAuth();
  const { t } = useLanguage();

  const tabs = [
    { id: 'issues', label: t('Issues'), icon: ListChecks },
    { id: 'analytics', label: t('Analytics'), icon: BarChart3 },
    { id: 'maintenance', label: t('Maintenance'), icon: Calendar },
    { id: 'reports', label: t('Reports'), icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-semibold text-gray-900">
              {t('Manager Dashboard')}
            </h1>
            <div className="flex items-center space-x-4">
              <button className="btn-outline flex items-center">
                <Download className="h-4 w-4 mr-2" />
                {t('Export')}
              </button>
              <button className="btn-outline flex items-center">
                <Filter className="h-4 w-4 mr-2" />
                {t('Filter')}
              </button>
              <button className="btn-primary flex items-center">
                <UserPlus className="h-4 w-4 mr-2" />
                {t('Assign')}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center py-4 px-1 border-b-2 font-medium text-sm
                    ${activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className="h-5 w-5 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'issues' && (
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-3">
                <FilterPanel />
              </div>
              <div className="col-span-9">
                <IssueList />
              </div>
            </div>
          )}
          {activeTab === 'analytics' && <AnalyticsPanel />}
          {activeTab === 'maintenance' && <MaintenanceSchedule />}
          {activeTab === 'reports' && <WeeklyReport />}
        </motion.div>
      </main>
    </div>
  );
};

export default ManagerDashboard; 