import { useState } from 'react';
import { MapPin, CheckCircle, XCircle, Clock, User, Filter, Download } from 'lucide-react';
import type { MwanainchiSubmission } from '../types';

interface MwanainchiSpotProps {
  submissions: MwanainchiSubmission[];
  onUpdateStatus: (id: string, status: MwanainchiSubmission['status'], notes?: string) => void;
}

export function MwanainchiSpot({ submissions, onUpdateStatus }: MwanainchiSpotProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const filteredSubmissions = submissions.filter(submission => 
    filter === 'all' ? true : submission.status === filter
  );

  const getStatusColor = (status: MwanainchiSubmission['status']) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-50';
      case 'rejected': return 'text-red-600 bg-red-50';
      default: return 'text-yellow-600 bg-yellow-50';
    }
  };

  const getStatusIcon = (status: MwanainchiSubmission['status']) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const handleStatusUpdate = (id: string, status: MwanainchiSubmission['status']) => {
    const notes = status === 'rejected' ? prompt('Reason for rejection:') || undefined : undefined;
    onUpdateStatus(id, status, notes);
  };

  const exportSubmissions = () => {
    const dataStr = JSON.stringify(submissions, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mwanainchi_submissions_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <MapPin className="w-6 h-6 text-green-600" />
        <h2 className="text-xl font-bold text-gray-900">Mwanainchi Submissions</h2>
        <p className="text-gray-600">Manage user-submitted locations and reports</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card bg-blue-50 border-blue-200">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{submissions.length}</div>
            <div className="text-sm text-blue-800 font-medium">Total Submissions</div>
          </div>
        </div>
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {submissions.filter(s => s.status === 'pending').length}
            </div>
            <div className="text-sm text-yellow-800 font-medium">Pending Review</div>
          </div>
        </div>
        <div className="card bg-green-50 border-green-200">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {submissions.filter(s => s.status === 'approved').length}
            </div>
            <div className="text-sm text-green-800 font-medium">Approved</div>
          </div>
        </div>
        <div className="card bg-red-50 border-red-200">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {submissions.filter(s => s.status === 'rejected').length}
            </div>
            <div className="text-sm text-red-800 font-medium">Rejected</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-600" />
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value as 'all' | 'pending' | 'approved' | 'rejected')}
            className="input w-auto"
          >
            <option value="all">All Submissions</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        
        <button onClick={exportSubmissions} className="btn btn-secondary">
          <Download className="w-4 h-4 mr-2" />
          Export Data
        </button>
      </div>

      {/* Submissions Grid */}
      <div className="space-y-4">
        {filteredSubmissions.map(submission => (
          <div key={submission.id} className="card hover:shadow-lg transition-shadow cursor-pointer">
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-900">{submission.locationName}</h3>
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(submission.status)}`}>
                  {getStatusIcon(submission.status)}
                  {submission.status}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{submission.coordinates.lat.toFixed(4)}, {submission.coordinates.lng.toFixed(4)}</span>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="w-4 h-4" />
                  <span>{submission.submittedBy}</span>
                </div>
                
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>{new Date(submission.submittedAt).toLocaleDateString()}</span>
                </div>
              </div>
              
              {submission.notes && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">{submission.notes}</p>
                </div>
              )}
              
              {submission.status === 'pending' && (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleStatusUpdate(submission.id, 'approved')}
                    className="btn btn-primary flex-1"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(submission.id, 'rejected')}
                    className="btn btn-secondary flex-1"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredSubmissions.length === 0 && (
        <div className="text-center py-12">
          <MapPin className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions found</h3>
          <p className="text-gray-600">
            {filter === 'all' 
              ? 'No user submissions yet. Users can submit reports for future smart bin placement.'
              : `No ${filter} submissions found.`}
          </p>
        </div>
      )}
    </div>
  );
}
