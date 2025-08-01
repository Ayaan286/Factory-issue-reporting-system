import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, 
  PieChart, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Plus, 
  Filter,
  ChevronDown,
  Search
} from 'lucide-react';
import PageLayout from '../components/layout/PageLayout';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { IssueStatus, IssuePriority, UserRole } from '../types';

// Mock data
const issuesByStatus = [
  { status: IssueStatus.OPEN, count: 12 },
  { status: IssueStatus.IN_PROGRESS, count: 8 },
  { status: IssueStatus.RESOLVED, count: 15 },
  { status: IssueStatus.CLOSED, count: 25 },
];

const issuesByPriority = [
  { priority: IssuePriority.LOW, count: 10 },
  { priority: IssuePriority.MEDIUM, count: 22 },
  { priority: IssuePriority.HIGH, count: 18 },
  { priority: IssuePriority.CRITICAL, count: 10 },
];

const recentIssues = [
  {
    id: '1',
    title: 'Machine 3 leaking oil',
    status: IssueStatus.OPEN,
    priority: IssuePriority.HIGH,
    department: 'Assembly',
    reportedBy: 'John Worker',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: '2',
    title: 'Conveyor belt stuck in Section B',
    status: IssueStatus.IN_PROGRESS,
    priority: IssuePriority.CRITICAL,
    department: 'Packaging',
    reportedBy: 'Mary Johnson',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: '3',
    title: 'Safety rail damaged in loading bay',
    status: IssueStatus.RESOLVED,
    priority: IssuePriority.MEDIUM,
    department: 'Logistics',
    reportedBy: 'Robert Smith',
    createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
  },
  {
    id: '4',
    title: 'Air conditioning failed in office area',
    status: IssueStatus.CLOSED,
    priority: IssuePriority.LOW,
    department: 'Administration',
    reportedBy: 'Jane Miller',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: '5',
    title: 'Robot arm calibration error',
    status: IssueStatus.OPEN,
    priority: IssuePriority.HIGH,
    department: 'Production',
    reportedBy: 'Sam Wilson',
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
];

const getStatusColor = (status: IssueStatus) => {
  switch (status) {
    case IssueStatus.OPEN:
      return 'bg-blue-500';
    case IssueStatus.IN_PROGRESS:
      return 'bg-yellow-500';
    case IssueStatus.RESOLVED:
      return 'bg-green-500';
    case IssueStatus.CLOSED:
      return 'bg-gray-500';
    default:
      return 'bg-gray-500';
  }
};

const getPriorityColor = (priority: IssuePriority) => {
  switch (priority) {
    case IssuePriority.LOW:
      return 'bg-blue-100 text-blue-800';
    case IssuePriority.MEDIUM:
      return 'bg-yellow-100 text-yellow-800';
    case IssuePriority.HIGH:
      return 'bg-orange-100 text-orange-800';
    case IssuePriority.CRITICAL:
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const StatsCard: React.FC<{ title: string; value: string; icon: React.ReactNode; color: string }> = ({ 
  title, 
  value, 
  icon,
  color
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className="bg-white rounded-lg shadow-sm p-6"
  >
    <div className="flex items-center">
      <div className={`rounded-full p-3 ${color}`}>
        {icon}
      </div>
      <div className="ml-5">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-2xl font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  </motion.div>
);

const DashboardPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<IssuePriority | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (!user) {
    return null;
  }

  const filteredIssues = recentIssues.filter(issue => {
    const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || issue.priority === priorityFilter;
    const matchesSearch = searchQuery === '' || 
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.reportedBy.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesPriority && matchesSearch;
  });

  return (
    <PageLayout title="Dashboard - Factory Issue Reporting System">
      <div className="bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Welcome header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user.name}!
            </h1>
            <p className="mt-1 text-gray-500">
              Here's what's happening in your {user.role === UserRole.ADMIN ? 'factory' : user.role === UserRole.MANAGER ? 'department' : 'area'} today.
            </p>
          </div>

          {/* Stats section */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Open Issues"
              value={issuesByStatus.find(s => s.status === IssueStatus.OPEN)?.count.toString() || '0'}
              icon={<AlertTriangle className="h-6 w-6 text-white" />}
              color="bg-blue-500"
            />
            <StatsCard
              title="In Progress"
              value={issuesByStatus.find(s => s.status === IssueStatus.IN_PROGRESS)?.count.toString() || '0'}
              icon={<Clock className="h-6 w-6 text-white" />}
              color="bg-yellow-500"
            />
            <StatsCard
              title="Resolved Today"
              value={issuesByStatus.find(s => s.status === IssueStatus.RESOLVED)?.count.toString() || '0'}
              icon={<CheckCircle className="h-6 w-6 text-white" />}
              color="bg-green-500"
            />
            <StatsCard
              title="Critical Issues"
              value={issuesByPriority.find(p => p.priority === IssuePriority.CRITICAL)?.count.toString() || '0'}
              icon={<AlertTriangle className="h-6 w-6 text-white" />}
              color="bg-red-500"
            />
          </div>

          {/* Charts */}
          {(user.role === UserRole.MANAGER || user.role === UserRole.ADMIN) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="bg-white rounded-lg shadow-sm p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-medium text-gray-900">Issues by Status</h2>
                  <BarChart className="h-5 w-5 text-gray-400" />
                </div>
                <div className="relative h-64">
                  {/* Placeholder for chart - in a real app, use a chart library */}
                  <div className="flex h-full items-end space-x-4 pb-4">
                    {issuesByStatus.map((item, index) => (
                      <div key={index} className="flex flex-col items-center flex-1">
                        <div
                          className={`w-full rounded-t-sm ${getStatusColor(item.status)}`}
                          style={{ height: `${(item.count / 30) * 100}%` }}
                        ></div>
                        <span className="mt-2 text-xs text-gray-500">
                          {item.status.replace('_', ' ').charAt(0).toUpperCase() + item.status.replace('_', ' ').slice(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="bg-white rounded-lg shadow-sm p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-medium text-gray-900">Issues by Priority</h2>
                  <PieChart className="h-5 w-5 text-gray-400" />
                </div>
                <div className="relative h-64 flex items-center justify-center">
                  {/* Simplified representation of a pie chart */}
                  <div className="relative w-40 h-40">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="rounded-full w-6 h-6 bg-white"></div>
                    </div>
                    {issuesByPriority.map((item, index) => (
                      <div
                        key={index}
                        className="absolute inset-0"
                        style={{
                          clip: `rect(0, ${40}px, ${80}px, 0)`,
                          transform: `rotate(${index * 90}deg)`,
                          backgroundColor: ['blue', 'yellow', 'orange', 'red'][index],
                          opacity: 0.7,
                          borderRadius: '50%',
                        }}
                      ></div>
                    ))}
                  </div>
                  <div className="absolute top-6 right-6 space-y-2">
                    {issuesByPriority.map((item, index) => (
                      <div key={index} className="flex items-center text-sm">
                        <span
                          className="inline-block w-3 h-3 rounded-full mr-2"
                          style={{ backgroundColor: ['blue', 'yellow', 'orange', 'red'][index] }}
                        ></span>
                        <span className="text-gray-600">
                          {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}: {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          )}

          {/* Issues List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="bg-white rounded-lg shadow-sm"
          >
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between flex-wrap gap-4">
              <h2 className="text-lg font-medium text-gray-900">Recent Issues</h2>
              
              <div className="flex items-center space-x-2">
                {user.role !== UserRole.WORKER && (
                  <button
                    className="btn-primary flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    New Issue
                  </button>
                )}
              </div>
            </div>
            
            {/* Filters */}
            <div className="px-6 py-4 border-b border-gray-200 flex flex-wrap items-center gap-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search issues..."
                  className="input pl-10 w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="relative">
                <select
                  className="input appearance-none pr-8"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as IssueStatus | 'all')}
                >
                  <option value="all">All Statuses</option>
                  <option value={IssueStatus.OPEN}>Open</option>
                  <option value={IssueStatus.IN_PROGRESS}>In Progress</option>
                  <option value={IssueStatus.RESOLVED}>Resolved</option>
                  <option value={IssueStatus.CLOSED}>Closed</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>
              </div>
              
              <div className="relative">
                <select
                  className="input appearance-none pr-8"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as IssuePriority | 'all')}
                >
                  <option value="all">All Priorities</option>
                  <option value={IssuePriority.LOW}>Low</option>
                  <option value={IssuePriority.MEDIUM}>Medium</option>
                  <option value={IssuePriority.HIGH}>High</option>
                  <option value={IssuePriority.CRITICAL}>Critical</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </div>
              </div>
              
              <button className="btn-outline flex items-center">
                <Filter className="h-4 w-4 mr-1" />
                More Filters
              </button>
            </div>
            
            {/* Issues Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Issue
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reported By
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredIssues.length > 0 ? (
                    filteredIssues.map((issue, index) => (
                      <motion.tr
                        key={issue.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: index * 0.05 }}
                        className="hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{issue.title}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(issue.status)} text-white`}>
                            {issue.status.replace('_', ' ').charAt(0).toUpperCase() + issue.status.replace('_', ' ').slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getPriorityColor(issue.priority)}`}>
                            {issue.priority.charAt(0).toUpperCase() + issue.priority.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {issue.department}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {issue.reportedBy}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDateTime(issue.createdAt)}
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        No issues found matching your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            <div className="px-6 py-4 flex items-center justify-between border-t border-gray-200">
              <div className="flex-1 flex justify-between sm:hidden">
                <a href="#" className="btn-outline">
                  Previous
                </a>
                <a href="#" className="btn-outline">
                  Next
                </a>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">1</span> to <span className="font-medium">5</span> of{' '}
                    <span className="font-medium">60</span> results
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <a
                      href="#"
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                    >
                      <span className="sr-only">Previous</span>
                      <svg 
                        className="h-5 w-5" 
                        xmlns="http://www.w3.org/2000/svg" 
                        viewBox="0 0 20 20" 
                        fill="currentColor" 
                        aria-hidden="true"
                      >
                        <path 
                          fillRule="evenodd" 
                          d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" 
                          clipRule="evenodd" 
                        />
                      </svg>
                    </a>
                    <a
                      href="#"
                      aria-current="page"
                      className="z-10 bg-primary border-primary text-white relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                    >
                      1
                    </a>
                    <a
                      href="#"
                      className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                    >
                      2
                    </a>
                    <a
                      href="#"
                      className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                    >
                      3
                    </a>
                    <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                      ...
                    </span>
                    <a
                      href="#"
                      className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 relative inline-flex items-center px-4 py-2 border text-sm font-medium"
                    >
                      8
                    </a>
                    <a
                      href="#"
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                    >
                      <span className="sr-only">Next</span>
                      <svg 
                        className="h-5 w-5" 
                        xmlns="http://www.w3.org/2000/svg" 
                        viewBox="0 0 20 20" 
                        fill="currentColor" 
                        aria-hidden="true"
                      >
                        <path 
                          fillRule="evenodd" 
                          d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" 
                          clipRule="evenodd" 
                        />
                      </svg>
                    </a>
                  </nav>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </PageLayout>
  );
};

export default DashboardPage;