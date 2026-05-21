import { useState } from 'react';
import { Camera, MapPin, Navigation, CheckCircle, AlertCircle } from 'lucide-react';
import type { MwanainchiSubmission } from '../types';
import { NAIROBI_LOCATIONS, getLocationByName } from '../utils/locations';

interface MwananchiUploadProps {
  currentUser: string;
  onLogout: () => void;
  onAddSubmission: (submission: Omit<MwanainchiSubmission, 'id'>) => void;
  submissions: MwanainchiSubmission[];
}

export function MwananchiUpload({ currentUser, onLogout, onAddSubmission, submissions }: MwananchiUploadProps) {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [selectedLocationName, setSelectedLocationName] = useState('');
  const [description, setDescription] = useState('');
  const [coordinates, setCoordinates] = useState({ lat: -1.2921, lng: 36.8219 }); // Default Nairobi coordinates
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleLocationChange = (locationName: string) => {
    setSelectedLocationName(locationName);
    const selectedLocation = getLocationByName(locationName);
    if (selectedLocation) {
      setCoordinates({
        lat: selectedLocation.lat,
        lng: selectedLocation.lng
      });
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCoordinates(newCoords);
          // Clear selected location since we're using current coordinates
          setSelectedLocationName('');
        },
        () => {
          alert('Unable to get your location. Please select from the dropdown.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLocationName || !description) {
      alert('Please fill in all fields.');
      return;
    }

    setIsUploading(true);
    
    try {
      // Simulate submission process
      setTimeout(() => {
        const newSubmission = {
          locationName: selectedLocationName,
          coordinates,
          photo: 'https://images.unsplash.com/photo-1593941167888-229675a6dfff?w=400', // Default waste management image
          notes: description,
          submittedBy: currentUser,
          submittedAt: new Date().toISOString(),
          status: 'pending' as const
        };

        onAddSubmission(newSubmission);
        setUploadSuccess(true);
        setIsUploading(false);
        
        // Reset form
        setSelectedLocationName('');
        setDescription('');
        setShowUploadForm(false);
        
        // Hide success message after 3 seconds
        setTimeout(() => setUploadSuccess(false), 3000);
      }, 1000);
    } catch (error) {
      console.error('Error submitting report:', error);
      alert('Error submitting report. Please try again.');
      setIsUploading(false);
    }
  };

  const getStatusColor = (status: MwanainchiSubmission['status']) => {
    switch (status) {
      case 'approved': return 'text-success-600 bg-success-100';
      case 'rejected': return 'text-danger-600 bg-danger-100';
      default: return 'text-warning-600 bg-warning-100';
    }
  };

  const getStatusIcon = (status: MwanainchiSubmission['status']) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <AlertCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="glass border-b border-gray-200/50 shadow-soft">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-1 bg-success-100 rounded-xl">
                <Camera className="w-4 h-4 text-success-600" />
              </div>
              <div>
                <h2 className="text-xs font-bold text-gray-900">Mwananchi Spot</h2>
                <p className="text-xs text-gray-500">Citizen Reporting Portal</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs text-gray-600">Welcome,</span>
                <span className="text-xs font-medium text-gray-900">{currentUser}</span>
              </div>
              <button
                onClick={onLogout}
                className="btn btn-danger btn-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="p-4 sm:p-6">
        {/* Success Message */}
        {uploadSuccess && (
          <div className="notification notification-success mb-4">
            <CheckCircle className="w-4 h-4" />
            Your report has been submitted successfully!
          </div>
        )}

        {/* Upload Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="btn btn-success btn-sm"
          >
            <Camera className="w-3 h-3" />
            {showUploadForm ? 'Cancel' : 'Report Waste Issue'}
          </button>
        </div>

        {/* Upload Form */}
        {showUploadForm && (
          <div className="card mb-6">
            <h3 className="text-title-sm text-gray-900 mb-4">Report Waste Issue</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Location */}
              <div>
                <label className="block text-body-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedLocationName}
                    onChange={(e) => handleLocationChange(e.target.value)}
                    className="input flex-1"
                    required
                  >
                    <option value="">Select a location...</option>
                    {NAIROBI_LOCATIONS.map(location => (
                      <option key={location.name} value={location.name}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleGetCurrentLocation}
                    className="btn btn-secondary btn-sm"
                    title="Get current location"
                  >
                    <Navigation className="w-3 h-3" />
                  </button>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  Coordinates: {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-body-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input w-full"
                  rows={4}
                  placeholder="Describe the waste issue you observed..."
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isUploading}
                className="btn btn-success btn-sm"
              >
                {isUploading ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Submitting...
                  </>
                ) : (
                  'Submit Report'
                )}
              </button>
            </form>
          </div>
        )}

        {/* Submissions List */}
        <div>
          <h3 className="text-title-sm text-gray-900 mb-4">Your Reports</h3>
          {submissions.length === 0 ? (
            <div className="card text-center py-8">
              <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-body-sm text-gray-500">No reports yet. Click above to submit your first report!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {submissions
                .filter(submission => submission.submittedBy === currentUser)
                .map((submission) => (
                <div key={submission.id} className="card">
                  <div className="flex gap-4">
                    <img
                      src={submission.photo}
                      alt={submission.locationName}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-body-sm font-medium text-gray-900">{submission.locationName}</h4>
                          <p className="text-xs text-gray-500 mt-1">{submission.notes}</p>
                          <div className="flex items-center gap-1 mt-2">
                            <MapPin className="w-3 h-3 text-gray-400" />
                            <span className="text-xs text-gray-500">
                              {submission.coordinates.lat.toFixed(4)}, {submission.coordinates.lng.toFixed(4)}
                            </span>
                          </div>
                        </div>
                        <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(submission.status)}`}>
                          {getStatusIcon(submission.status)}
                          {submission.status}
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-gray-400">
                        Submitted {new Date(submission.submittedAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
