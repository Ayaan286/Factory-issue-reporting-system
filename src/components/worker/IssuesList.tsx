import React from 'react';
import { motion } from 'framer-motion';
import { Download, Eye } from 'lucide-react';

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

interface IssuesListProps {
  issues: Issue[];
  loading: boolean;
  onExport: () => void;
}

const IssuesList = ({ issues, loading, onExport }: IssuesListProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No issues reported yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">My Issues</h2>
        <button
          onClick={onExport}
          className="btn-outline flex items-center"
        >
          <Download className="h-5 w-5 mr-2" />
          Export
        </button>
      </div>
      {issues.map((issue) => (
        <motion.div
          key={issue.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h3 className="font-medium text-lg">{issue.title}</h3>
              <p className="text-gray-600 mt-1 line-clamp-2">{issue.description}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(issue.status)}`}>
                  {issue.status}
                </span>
                <span className={`px-2 py-1 text-xs rounded-full ${getUrgencyColor(issue.urgency)}`}>
                  {issue.urgency}
                </span>
                <span className="text-sm text-gray-500">
                  {new Date(issue.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
            <button className="btn-outline p-2">
              <Eye className="h-5 w-5" />
            </button>
          </div>
          {issue.media_urls.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {issue.media_urls.map((url, index) => (
                <img
                  key={index}
                  src={url}
                  alt={`Issue media ${index + 1}`}
                  className="h-20 w-20 object-cover rounded"
                />
              ))}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default IssuesList; 