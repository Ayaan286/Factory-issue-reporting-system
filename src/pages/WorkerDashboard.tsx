import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  FileSpreadsheet, 
  Bell, 
  QrCode,
  CloudOff,
  RefreshCw,
  LogOut
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import * as XLSX from 'xlsx';
import IssueReportModal from '../components/worker/IssueReportModal';
import IssuesList from '../components/worker/IssuesList';
import DraftsList from '../components/worker/DraftsList';
import { MapContainer } from '../components/worker/MapContainer';

interface Issue {
  id: string;
  title: string;
  description: string;
  status: string;
  urgency: string;
  created_at: string;
  location: string;
  media_urls: string[];
}

interface Draft {
  id: string;
  title: string;
  description: string;
  urgency: string;
  location: string;
  media_urls: string[];
  created_at: string;
}

const WorkerDashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [showReportModal, setShowReportModal] = useState(false);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [selectedDraft, setSelectedDraft] = useState<Draft | null>(null);
  const [activeTab, setActiveTab] = useState<'issues' | 'map'>('issues');
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    fetchIssues();
    fetchDrafts();
    checkNotificationPermission();
    window.addEventListener('online', () => setIsOffline(false));
    window.addEventListener('offline', () => setIsOffline(true));
    return () => {
      window.removeEventListener('online', () => setIsOffline(false));
      window.removeEventListener('offline', () => setIsOffline(true));
    };
  }, []);

  const fetchIssues = async () => {
    try {
      const { data, error } = await supabase
        .from('issues')
        .select('*')
        .eq('reported_by', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIssues(data || []);
    } catch (error) {
      console.error('Error fetching issues:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDrafts = async () => {
    try {
      const { data, error } = await supabase
        .from('drafts')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDrafts(data || []);
    } catch (error) {
      console.error('Error fetching drafts:', error);
    }
  };

  const checkNotificationPermission = () => {
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted');
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationsEnabled(permission === 'granted');
    }
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(issues);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Issues');
    XLSX.writeFile(wb, 'my-issues.xlsx');
  };

  const syncOfflineData = async () => {
    setSyncing(true);
    try {
      // Implement offline sync logic here
      await new Promise(resolve => setTimeout(resolve, 2000));
    } finally {
      setSyncing(false);
    }
  };

  const handleDraftEdit = (draft: Draft) => {
    setSelectedDraft(draft);
    setShowReportModal(true);
  };

  const handleDraftDelete = async (draftId: string) => {
    try {
      const { error } = await supabase
        .from('drafts')
        .delete()
        .eq('id', draftId);

      if (error) throw error;
      setDrafts(drafts.filter(draft => draft.id !== draftId));
    } catch (error) {
      console.error('Error deleting draft:', error);
    }
  };

  const handleMapError = (error: string) => {
    console.error('Map error:', error);
    setMapError(error);
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.email}</h1>
            <p className="text-gray-600">Manage your reports and issues</p>
          </div>
          <div className="flex items-center space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary flex items-center"
              onClick={() => setShowReportModal(true)}
            >
              <Plus className="h-5 w-5 mr-2" />
              Report Issue
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-outline flex items-center"
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5 mr-2" />
              Logout
            </motion.button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="p-4 bg-white rounded-lg shadow-sm flex items-center justify-center hover:shadow-md transition-shadow"
            onClick={exportToExcel}
          >
            <FileSpreadsheet className="h-6 w-6 text-primary mr-2" />
            Export Reports
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="p-4 bg-white rounded-lg shadow-sm flex items-center justify-center hover:shadow-md transition-shadow"
            onClick={requestNotificationPermission}
          >
            <Bell className="h-6 w-6 text-primary mr-2" />
            {notificationsEnabled ? 'Notifications On' : 'Enable Notifications'}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="p-4 bg-white rounded-lg shadow-sm flex items-center justify-center hover:shadow-md transition-shadow"
          >
            <QrCode className="h-6 w-6 text-primary mr-2" />
            Scan QR Code
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="p-4 bg-white rounded-lg shadow-sm flex items-center justify-center hover:shadow-md transition-shadow"
            onClick={syncOfflineData}
            disabled={syncing}
          >
            {syncing ? (
              <RefreshCw className="h-6 w-6 text-primary animate-spin mr-2" />
            ) : (
              <CloudOff className="h-6 w-6 text-primary mr-2" />
            )}
            {syncing ? 'Syncing...' : 'Sync Offline Data'}
          </motion.button>
        </div>

        {/* Offline Status */}
        {isOffline && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  You are currently offline. Changes will be synced when you're back online.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('issues')}
              className={`${
                activeTab === 'issues'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Issues
            </button>
            <button
              onClick={() => setActiveTab('map')}
              className={`${
                activeTab === 'map'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Map View
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'issues' && (
            <IssuesList 
              issues={issues}
              loading={loading}
              onExport={exportToExcel}
            />
          )}
          {activeTab === 'map' && (
            <div>
              {mapError ? (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-yellow-700">
                        {mapError}
                      </p>
                      <p className="mt-2 text-sm text-yellow-700">
                        Please check your Google Maps API configuration or try a different view.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <MapContainer onError={handleMapError} />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Report Modal */}
      <IssueReportModal
        isOpen={showReportModal}
        onClose={() => {
          setShowReportModal(false);
          setSelectedDraft(null);
        }}
        onIssueSubmitted={() => {
          fetchIssues();
          fetchDrafts();
        }}
      />
    </div>
  );
};

export default WorkerDashboard;