import { motion } from 'framer-motion';
import { Edit, Trash2 } from 'lucide-react';

interface Draft {
  id: string;
  title: string;
  description: string;
  urgency: string;
  location: string;
  media_urls: string[];
  created_at: string;
}

interface DraftsListProps {
  drafts: Draft[];
  onEdit: (draft: Draft) => void;
  onDelete: (draftId: string) => void;
}

const DraftsList = ({ drafts, onEdit, onDelete }: DraftsListProps) => {
  if (drafts.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No draft reports</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold mb-4">Drafts</h2>
      {drafts.map((draft) => (
        <motion.div
          key={draft.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h3 className="font-medium">{draft.title}</h3>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {draft.description}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-sm text-gray-500">
                  Last edited: {new Date(draft.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onEdit(draft)}
                className="btn-outline p-2"
              >
                <Edit className="h-5 w-5" />
              </button>
              <button
                onClick={() => onDelete(draft.id)}
                className="btn-outline p-2 text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          </div>
          {draft.media_urls.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {draft.media_urls.map((url, index) => (
                <img
                  key={index}
                  src={url}
                  alt={`Draft media ${index + 1}`}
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

export default DraftsList; 