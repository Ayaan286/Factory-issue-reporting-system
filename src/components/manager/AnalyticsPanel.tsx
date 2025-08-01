import { useState, useEffect } from 'react';
import { BarChart3, PieChart, TrendingUp, Map } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';

interface AnalyticsData {
  totalIssues: number;
  resolvedIssues: number;
  openIssues: number;
  inProgressIssues: number;
  issuesByDepartment: {
    department: string;
    count: number;
  }[];
  issuesByPriority: {
    priority: string;
    count: number;
  }[];
  issuesByStatus: {
    status: string;
    count: number;
  }[];
  issuesByLocation: {
    location: string;
    count: number;
  }[];
}

interface StatusData {
  status: string;
  count: number;
}

interface DepartmentData {
  department: string;
  count: number;
}

interface PriorityData {
  priority: string;
  count: number;
}

interface LocationData {
  location: string;
  count: number;
}

const AnalyticsPanel = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      // Fetch total issues
      const { count: totalIssues } = await supabase
        .from('issues')
        .select('*', { count: 'exact', head: true });

      // Fetch issues by status
      const { data: statusData } = await supabase
        .from('issues')
        .select('status, count')
        .select('status')
        .select('count');

      // Fetch issues by department
      const { data: departmentData } = await supabase
        .from('issues')
        .select('department, count')
        .select('department')
        .select('count');

      // Fetch issues by priority
      const { data: priorityData } = await supabase
        .from('issues')
        .select('priority, count')
        .select('priority')
        .select('count');

      // Fetch issues by location
      const { data: locationData } = await supabase
        .from('issues')
        .select('location, count')
        .select('location')
        .select('count');

      // Process the data
      const analyticsData: AnalyticsData = {
        totalIssues: totalIssues || 0,
        resolvedIssues: (statusData as StatusData[])?.find(s => s.status === 'resolved')?.count || 0,
        openIssues: (statusData as StatusData[])?.find(s => s.status === 'open')?.count || 0,
        inProgressIssues: (statusData as StatusData[])?.find(s => s.status === 'in_progress')?.count || 0,
        issuesByDepartment: (departmentData as DepartmentData[])?.map(d => ({
          department: d.department,
          count: d.count,
        })) || [],
        issuesByPriority: (priorityData as PriorityData[])?.map(p => ({
          priority: p.priority,
          count: p.count,
        })) || [],
        issuesByStatus: (statusData as StatusData[])?.map(s => ({
          status: s.status,
          count: s.count,
        })) || [],
        issuesByLocation: (locationData as LocationData[])?.map(l => ({
          location: l.location,
          count: l.count,
        })) || [],
      };

      setData(analyticsData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center text-gray-500">
        {t('No data available')}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{t('Total Issues')}</p>
              <p className="text-2xl font-semibold text-gray-900">{data.totalIssues}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{t('Resolved')}</p>
              <p className="text-2xl font-semibold text-green-600">{data.resolvedIssues}</p>
            </div>
            <PieChart className="h-8 w-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{t('In Progress')}</p>
              <p className="text-2xl font-semibold text-blue-600">{data.inProgressIssues}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{t('Open')}</p>
              <p className="text-2xl font-semibold text-yellow-600">{data.openIssues}</p>
            </div>
            <Map className="h-8 w-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Distribution */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4">{t('Issues by Department')}</h3>
          <div className="space-y-2">
            {data.issuesByDepartment.map(({ department, count }) => (
              <div key={department} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{department}</span>
                <span className="text-sm font-medium text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4">{t('Issues by Priority')}</h3>
          <div className="space-y-2">
            {data.issuesByPriority.map(({ priority, count }) => (
              <div key={priority} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{t(priority)}</span>
                <span className="text-sm font-medium text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPanel; 