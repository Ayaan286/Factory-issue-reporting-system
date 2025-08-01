import { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

interface FilterOptions {
  status: string[];
  priority: string[];
  dateRange: {
    start: string;
    end: string;
  };
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

const FilterPanel = () => {
  const [filters, setFilters] = useState<FilterOptions>({
    status: [],
    priority: [],
    dateRange: {
      start: '',
      end: '',
    },
    sortBy: 'created_at',
    sortOrder: 'desc',
  });

  const { t } = useLanguage();

  const handleStatusChange = (status: string) => {
    setFilters(prev => ({
      ...prev,
      status: prev.status.includes(status)
        ? prev.status.filter(s => s !== status)
        : [...prev.status, status],
    }));
  };

  const handlePriorityChange = (priority: string) => {
    setFilters(prev => ({
      ...prev,
      priority: prev.priority.includes(priority)
        ? prev.priority.filter(p => p !== priority)
        : [...prev.priority, priority],
    }));
  };

  const handleDateChange = (field: 'start' | 'end', value: string) => {
    setFilters(prev => ({
      ...prev,
      dateRange: {
        ...prev.dateRange,
        [field]: value,
      },
    }));
  };

  const handleSortChange = (field: string) => {
    setFilters(prev => ({
      ...prev,
      sortBy: field,
    }));
  };

  const handleSortOrderChange = (order: 'asc' | 'desc') => {
    setFilters(prev => ({
      ...prev,
      sortOrder: order,
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: [],
      priority: [],
      dateRange: {
        start: '',
        end: '',
      },
      sortBy: 'created_at',
      sortOrder: 'desc',
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">{t('Filters')}</h3>
        <button
          onClick={clearFilters}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          {t('Clear All')}
        </button>
      </div>

      {/* Status Filters */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-2">{t('Status')}</h4>
        <div className="space-y-2">
          {['pending', 'in-progress', 'resolved', 'closed'].map((status) => (
            <label key={status} className="flex items-center">
              <input
                type="checkbox"
                checked={filters.status.includes(status)}
                onChange={() => handleStatusChange(status)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-600">{t(status)}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Priority Filters */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-2">{t('Priority')}</h4>
        <div className="space-y-2">
          {['low', 'medium', 'high'].map((priority) => (
            <label key={priority} className="flex items-center">
              <input
                type="checkbox"
                checked={filters.priority.includes(priority)}
                onChange={() => handlePriorityChange(priority)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-600">{t(priority)}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Date Range */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-2">{t('Date Range')}</h4>
        <div className="space-y-2">
          <div>
            <label className="block text-sm text-gray-600 mb-1">{t('Start Date')}</label>
            <input
              type="date"
              value={filters.dateRange.start}
              onChange={(e) => handleDateChange('start', e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">{t('End Date')}</label>
            <input
              type="date"
              value={filters.dateRange.end}
              onChange={(e) => handleDateChange('end', e.target.value)}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Sorting */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-2">{t('Sort By')}</h4>
        <div className="space-y-2">
          <select
            value={filters.sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="created_at">{t('Date Created')}</option>
            <option value="priority">{t('Priority')}</option>
            <option value="status">{t('Status')}</option>
          </select>
          <div className="flex space-x-2">
            <button
              onClick={() => handleSortOrderChange('asc')}
              className={`flex-1 py-1 px-2 text-sm rounded ${
                filters.sortOrder === 'asc'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {t('Ascending')}
            </button>
            <button
              onClick={() => handleSortOrderChange('desc')}
              className={`flex-1 py-1 px-2 text-sm rounded ${
                filters.sortOrder === 'desc'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              {t('Descending')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel; 