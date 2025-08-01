import { useState, useEffect } from 'react';
import { X, Search, Calendar, UserPlus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../contexts/LanguageContext';

interface Worker {
  id: string;
  name: string;
  email: string;
  department: string;
  expertise: string[];
  pending_tasks: number;
}

interface AssignIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  issue: {
    id: string;
    title: string;
    type: string;
    urgency: string;
    department: string;
  };
  onAssign: () => void;
}

const AssignIssueModal = ({ isOpen, onClose, issue, onAssign }: AssignIssueModalProps) => {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [filteredWorkers, setFilteredWorkers] = useState<Worker[]>([]);
  const [selectedWorker, setSelectedWorker] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [comment, setComment] = useState('');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    if (isOpen) {
      console.log('Modal opened, fetching workers...');
      console.log('Modal props:', { isOpen, issue, onClose, onAssign });
      fetchWorkers();
      setDeadline(getDefaultDeadline());
    }
  }, [isOpen]);

  useEffect(() => {
    filterWorkers();
  }, [searchQuery, workers]);

  useEffect(() => {
    console.log('Modal state changed:', {
      isOpen,
      selectedWorker,
      loading,
      assigning,
      workersCount: workers.length,
      filteredWorkersCount: filteredWorkers.length
    });
  }, [isOpen, selectedWorker, loading, assigning, workers.length, filteredWorkers.length]);

  const fetchWorkers = async () => {
    try {
      setLoading(true);
      console.log('Fetching workers...');
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'worker');

      if (error) {
        console.error('Error fetching workers:', error);
        throw error;
      }

      console.log('Fetched workers:', data);

      // Get pending tasks count for each worker
      const workersWithTasks = await Promise.all(
        data.map(async (worker) => {
          const { count } = await supabase
            .from('issues')
            .select('*', { count: 'exact', head: true })
            .eq('assigned_to', worker.id)
            .eq('status', 'in_progress');

          return {
            ...worker,
            pending_tasks: count || 0
          };
        })
      );

      console.log('Workers with task counts:', workersWithTasks);
      setWorkers(workersWithTasks);
      setFilteredWorkers(workersWithTasks);
    } catch (error) {
      console.error('Error in fetchWorkers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterWorkers = () => {
    let filtered = workers;

    // Filter by department
    if (issue.department) {
      filtered = filtered.filter(worker => 
        worker.department === issue.department
      );
    }

    // Filter by expertise
    if (issue.type) {
      filtered = filtered.filter(worker => 
        worker.expertise?.includes(issue.type)
      );
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(worker =>
        worker.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        worker.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort by pending tasks
    filtered.sort((a, b) => a.pending_tasks - b.pending_tasks);

    setFilteredWorkers(filtered);
  };

  const getDefaultDeadline = () => {
    const today = new Date();
    let daysToAdd = 7; // Default

    switch (issue.urgency) {
      case 'high':
        daysToAdd = 2;
        break;
      case 'medium':
        daysToAdd = 5;
        break;
      case 'low':
        daysToAdd = 14;
        break;
    }

    const deadline = new Date(today.setDate(today.getDate() + daysToAdd));
    return deadline.toISOString().split('T')[0];
  };

  const handleAssign = async () => {
    if (!selectedWorker) {
      console.log('No worker selected');
      return;
    }

    try {
      setAssigning(true);
      console.log('Starting assignment process:', {
        issueId: issue.id,
        workerId: selectedWorker,
        comment,
        deadline: deadline || getDefaultDeadline()
      });

      const { error } = await supabase
        .from('issues')
        .update({
          assigned_to: selectedWorker,
          status: 'in_progress',
          assignment_comment: comment,
          deadline: deadline || getDefaultDeadline(),
          updated_at: new Date().toISOString()
        })
        .eq('id', issue.id);

      if (error) {
        console.error('Error from Supabase:', error);
        throw error;
      }

      console.log('Issue assigned successfully');
      onAssign();
      onClose();
    } catch (error) {
      console.error('Error in handleAssign:', error);
      alert('Failed to assign issue. Please try again.');
    } finally {
      setAssigning(false);
    }
  };

  if (!isOpen) {
    console.log('Modal not open, returning null');
    return null;
  }

  console.log('Rendering modal with:', {
    isOpen,
    selectedWorker,
    loading,
    assigning,
    workersCount: workers.length,
    filteredWorkersCount: filteredWorkers.length,
    issue
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Assign Issue</h2>
          <button 
            onClick={onClose} 
            className="text-gray-500 hover:text-gray-700"
            disabled={assigning}
            type="button"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="mb-4">
          <h3 className="font-medium mb-2">Issue Details</h3>
          <p className="text-gray-600">{issue.title}</p>
          <div className="flex gap-2 mt-1">
            <span className="text-sm text-gray-500">Type: {issue.type}</span>
            <span className="text-sm text-gray-500">Urgency: {issue.urgency}</span>
            <span className="text-sm text-gray-500">Department: {issue.department}</span>
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Search Workers
          </label>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={assigning}
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Worker
          </label>
          <select
            value={selectedWorker}
            onChange={(e) => setSelectedWorker(e.target.value)}
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            disabled={assigning}
          >
            <option value="">Select a worker...</option>
            {filteredWorkers.map((worker) => (
              <option key={worker.id} value={worker.id}>
                {worker.name} ({worker.email}) - {worker.pending_tasks} pending tasks
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Assignment Comment
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add any specific instructions or notes..."
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            rows={3}
            disabled={assigning}
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Deadline
          </label>
          <div className="relative">
            <input
              type="date"
              value={deadline || getDefaultDeadline()}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              disabled={assigning}
            />
            <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800"
            disabled={assigning}
            type="button"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={!selectedWorker || assigning}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            type="button"
          >
            {assigning ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Assigning...
              </>
            ) : (
              <>
                <UserPlus className="h-5 w-5" />
                Assign Issue
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignIssueModal; 