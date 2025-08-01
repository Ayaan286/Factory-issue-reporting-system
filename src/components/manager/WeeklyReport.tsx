import { useState, useEffect } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';

interface WeeklyStats {
  date: string;
  totalIssues: number;
  resolvedIssues: number;
  maintenanceTasks: number;
  completedTasks: number;
}

const WeeklyReport = () => {
  const [stats, setStats] = useState<WeeklyStats[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    fetchWeeklyStats();
  }, []);

  const fetchWeeklyStats = async () => {
    try {
      // Get the start of the current week
      const now = new Date();
      const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
      startOfWeek.setHours(0, 0, 0, 0);

      // Fetch issues for the week
      const { data: issues, error: issuesError } = await supabase
        .from('issues')
        .select('created_at, status')
        .gte('created_at', startOfWeek.toISOString());

      if (issuesError) throw issuesError;

      // Fetch maintenance tasks for the week
      const { data: tasks, error: tasksError } = await supabase
        .from('maintenance_tasks')
        .select('scheduled_date, status')
        .gte('scheduled_date', startOfWeek.toISOString());

      if (tasksError) throw tasksError;

      // Process data for each day of the week
      const weeklyStats: WeeklyStats[] = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(startOfWeek);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];

        const dayIssues = issues?.filter(issue => 
          issue.created_at.startsWith(dateStr)
        ) || [];

        const dayTasks = tasks?.filter(task => 
          task.scheduled_date.startsWith(dateStr)
        ) || [];

        return {
          date: date.toLocaleDateString('en-US', { weekday: 'short' }),
          totalIssues: dayIssues.length,
          resolvedIssues: dayIssues.filter(issue => issue.status === 'resolved').length,
          maintenanceTasks: dayTasks.length,
          completedTasks: dayTasks.filter(task => task.status === 'completed').length,
        };
      });

      setStats(weeklyStats);
    } catch (error) {
      console.error('Error fetching weekly stats:', error);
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

  const maxValue = Math.max(
    ...stats.map(day => Math.max(
      day.totalIssues,
      day.resolvedIssues,
      day.maintenanceTasks,
      day.completedTasks
    ))
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-6">{t('Weekly Overview')}</h2>
        
        {/* Simple Bar Chart */}
        <div className="space-y-4">
          {stats.map((day) => (
            <div key={day.date} className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>{day.date}</span>
                <span>{day.totalIssues} issues, {day.maintenanceTasks} tasks</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                <div className="flex h-full">
                  <div
                    className="bg-blue-500"
                    style={{ width: `${(day.totalIssues / maxValue) * 100}%` }}
                  />
                  <div
                    className="bg-green-500"
                    style={{ width: `${(day.resolvedIssues / maxValue) * 100}%` }}
                  />
                  <div
                    className="bg-yellow-500"
                    style={{ width: `${(day.maintenanceTasks / maxValue) * 100}%` }}
                  />
                  <div
                    className="bg-indigo-500"
                    style={{ width: `${(day.completedTasks / maxValue) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap gap-4">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2" />
            <span className="text-sm text-gray-600">{t('Total Issues')}</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2" />
            <span className="text-sm text-gray-600">{t('Resolved Issues')}</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2" />
            <span className="text-sm text-gray-600">{t('Maintenance Tasks')}</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-indigo-500 rounded-full mr-2" />
            <span className="text-sm text-gray-600">{t('Completed Tasks')}</span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-blue-800">{t('Total Issues This Week')}</h3>
            <p className="mt-2 text-3xl font-semibold text-blue-600">
              {stats.reduce((sum, day) => sum + day.totalIssues, 0)}
            </p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-green-800">{t('Resolved Issues')}</h3>
            <p className="mt-2 text-3xl font-semibold text-green-600">
              {stats.reduce((sum, day) => sum + day.resolvedIssues, 0)}
            </p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-yellow-800">{t('Maintenance Tasks')}</h3>
            <p className="mt-2 text-3xl font-semibold text-yellow-600">
              {stats.reduce((sum, day) => sum + day.maintenanceTasks, 0)}
            </p>
          </div>
          <div className="bg-indigo-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-indigo-800">{t('Completed Tasks')}</h3>
            <p className="mt-2 text-3xl font-semibold text-indigo-600">
              {stats.reduce((sum, day) => sum + day.completedTasks, 0)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyReport; 