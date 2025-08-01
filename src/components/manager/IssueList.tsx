import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  MessageSquare, 
  MoreVertical, 
  UserPlus,
  Search,
  Users,
  MapPin
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import AssignIssueModal from './AssignIssueModal';
import ErrorBoundary from '../ErrorBoundary';

interface Issue {
  id: string;
  title: string;
  description: string;
  type: string;
  urgency: string;
  status: string;
  department: string;
  reported_by: string;
  assigned_to?: string;
  created_at: string;
  updated_at: string;
  deadline?: string;
  assignment_comment?: string;
}

interface Worker {
  id: string;
  email: string;
  name: string;
}

const IssueList = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [selectedWorker, setSelectedWorker] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { t } = useLanguage();
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  useEffect(() => {
    fetchWorkers();
    fetchIssues();

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('issues')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'issues' 
      }, (payload) => {
        console.log('Change received!', payload);
        fetchIssues();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [selectedWorker]);

  const fetchWorkers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, name')
        .eq('role', 'worker');

      if (error) throw error;
      console.log('Fetched workers:', data);
      setWorkers(data || []);
    } catch (error) {
      console.error('Error fetching workers:', error);
    }
  };

  const fetchIssues = async () => {
    try {
      setLoading(true);
      console.log('Fetching issues...');
      console.log('Current user:', user);
      console.log('User role:', user?.role);

      if (!user) {
        console.error('No user found');
        setIssues([]);
        return;
      }

      // First, check if the user has a manager role in the profiles table
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) {
        console.error('Error fetching user profile:', profileError);
        throw profileError;
      }

      if (!profileData) {
        console.error('No profile data found');
        setIssues([]);
        return;
      }

      console.log('User profile:', profileData);

      let query = supabase
        .from('issues')
        .select('*')
        .order('created_at', { ascending: false });

      if (selectedWorker) {
        console.log('Filtering issues for worker:', selectedWorker);
        query = query.eq('reported_by', selectedWorker);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching issues:', error);
        throw error;
      }

      console.log('Fetched issues:', data);
      setIssues(data || []);
    } catch (error) {
      console.error('Error in fetchIssues:', error);
      setIssues([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignClick = (issue: Issue) => {
    console.log('Assign button clicked for issue:', issue);
    setSelectedIssue(issue);
    setIsAssignModalOpen(true);
  };

  const handleAssignComplete = () => {
    console.log('Assignment completed, refreshing issues...');
    fetchIssues();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-yellow-100 text-yellow-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  const filteredIssues = issues.filter(issue => {
    if (!issue) return false;
    
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = searchQuery === '' || 
      (issue.title?.toLowerCase() || '').includes(searchLower) ||
      (issue.description?.toLowerCase() || '').includes(searchLower) ||
      (issue.department?.toLowerCase() || '').includes(searchLower);
    
    return matchesSearch;
  });

  // Add this debug log to see what issues are being rendered
  console.log('Rendering issues:', {
    totalIssues: issues.length,
    filteredIssues: filteredIssues.length,
    selectedWorker,
    searchQuery
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-4">
        {/* Worker Selection and Search */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <label htmlFor="worker-select" className="block text-sm font-medium text-gray-700 mb-1">
              Select Worker
            </label>
            <div className="relative">
              <select
                id="worker-select"
                value={selectedWorker}
                onChange={(e) => {
                  console.log('Selected worker:', e.target.value);
                  setSelectedWorker(e.target.value);
                }}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              >
                <option value="">All Workers</option>
                {workers.map((worker) => (
                  <option key={worker.id} value={worker.id}>
                    {worker.name} ({worker.email})
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <Users className="h-5 w-5 text-gray-400" />
              </div>
            </div>
          </div>
          <div className="flex-1">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search Issues
            </label>
            <div className="relative">
              <input
                type="text"
                id="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, description, or department..."
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Issues List */}
        <AnimatePresence>
          {filteredIssues.map((issue) => {
            // Add debug log for each issue
            console.log('Rendering issue:', {
              id: issue.id,
              title: issue.title,
              status: issue.status,
              isOpen: issue.status === 'open'
            });

            return (
              <motion.div
                key={issue.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white rounded-lg shadow-sm p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-medium text-gray-900">{issue.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(issue.status)}`}>
                        {t(issue.status)}
                      </span>
                      <span className={`text-sm font-medium ${getPriorityColor(issue.urgency)}`}>
                        {issue.urgency}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">{issue.description}</p>
                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <span className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(issue.created_at).toLocaleDateString()}
                      </span>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <MapPin className="h-4 w-4" />
                        <span>{issue.department}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="btn-icon" title={t('Comments')}>
                      <MessageSquare className="h-5 w-5" />
                    </button>
                    {issue.status === 'open' && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('Assign button clicked for issue:', issue.id);
                          handleAssignClick(issue);
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                        type="button"
                      >
                        <UserPlus className="h-5 w-5" />
                        Assign
                      </button>
                    )}
                    <button className="btn-icon" title={t('More')}>
                      <MoreVertical className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredIssues.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {selectedWorker ? 'No issues found for the selected worker' : 'No issues found'}
          </div>
        )}

        {/* Debug modal state */}
        {(() => {
          console.log('Modal state:', {
            isAssignModalOpen,
            selectedIssue: selectedIssue?.id
          });
          return null;
        })()}

        {selectedIssue && (
          <AssignIssueModal
            isOpen={isAssignModalOpen}
            onClose={() => {
              console.log('Closing assign modal');
              setIsAssignModalOpen(false);
              setSelectedIssue(null);
            }}
            issue={selectedIssue}
            onAssign={handleAssignComplete}
          />
        )}
      </div>
    </ErrorBoundary>
  );
};

export default IssueList; 