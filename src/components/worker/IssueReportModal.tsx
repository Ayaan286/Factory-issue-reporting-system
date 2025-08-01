import { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, MapPin, QrCode, Save, Send } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import LocationPicker from './LocationPicker';

interface IssueReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIssueSubmitted: () => void;
}

const IssueReportModal = ({ isOpen, onClose, onIssueSubmitted }: IssueReportModalProps) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [newIssue, setNewIssue] = useState({
    title: '',
    description: '',
    type: 'mechanical',
    urgency: 'medium',
    location: '',
    location_address: '',
    media_urls: [] as string[],
  });

  const handleSubmit = async (e: React.FormEvent, saveAsDraft: boolean = false) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { data, error } = await supabase
        .from(saveAsDraft ? 'drafts' : 'issues')
        .insert([
          {
            ...newIssue,
            reported_by: user?.id,
            status: saveAsDraft ? 'draft' : 'pending',
          },
        ])
        .select();

      if (error) throw error;

      onIssueSubmitted();
      onClose();
      setNewIssue({
        title: '',
        description: '',
        type: 'mechanical',
        urgency: 'medium',
        location: '',
        location_address: '',
        media_urls: [],
      });
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const uploadedUrls: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${user?.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('issue-media')
        .upload(filePath, file);

      if (uploadError) {
        console.error('Error uploading file:', uploadError);
        continue;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('issue-media')
        .getPublicUrl(filePath);

      uploadedUrls.push(publicUrl);
    }

    setNewIssue(prev => ({
      ...prev,
      media_urls: [...prev.media_urls, ...uploadedUrls],
    }));
  };

  const handleLocationSelect = (location: { lat: number; lng: number; address: string }) => {
    setNewIssue(prev => ({
      ...prev,
      location: `${location.lat},${location.lng}`,
      location_address: location.address,
    }));
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-6">Report Issue</h2>
          <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={newIssue.title}
                onChange={(e) => setNewIssue(prev => ({ ...prev, title: e.target.value }))}
                className="input"
                placeholder="Brief description of the issue"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={newIssue.description}
                onChange={(e) => setNewIssue(prev => ({ ...prev, description: e.target.value }))}
                className="input min-h-[100px]"
                placeholder="Detailed description of the issue"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Issue Type
                </label>
                <select
                  value={newIssue.type}
                  onChange={(e) => setNewIssue(prev => ({ ...prev, type: e.target.value }))}
                  className="input"
                >
                  <option value="mechanical">Mechanical</option>
                  <option value="electrical">Electrical</option>
                  <option value="software">Software</option>
                  <option value="safety">Safety</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Urgency Level
                </label>
                <select
                  value={newIssue.urgency}
                  onChange={(e) => setNewIssue(prev => ({ ...prev, urgency: e.target.value }))}
                  className="input"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <LocationPicker
              onLocationSelect={handleLocationSelect}
              initialLocation={newIssue.location}
            />

            <div className="flex gap-4">
              <label className="btn-outline flex-1 flex items-center justify-center cursor-pointer">
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Camera className="h-5 w-5 mr-2" />
                Add Photo/Video
              </label>
              <button
                type="button"
                className="btn-outline flex-1 flex items-center justify-center"
              >
                <QrCode className="h-5 w-5 mr-2" />
                Scan QR
              </button>
            </div>

            {error && (
              <div className="text-red-500 text-sm text-center">{error}</div>
            )}

            <div className="flex justify-end gap-4">
              <button
                type="button"
                className="btn-outline"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-outline flex items-center"
                onClick={(e) => handleSubmit(e, true)}
                disabled={isLoading}
              >
                <Save className="h-5 w-5 mr-2" />
                Save Draft
              </button>
              <button
                type="submit"
                className="btn-primary flex items-center"
                disabled={isLoading}
              >
                <Send className="h-5 w-5 mr-2" />
                {isLoading ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default IssueReportModal; 