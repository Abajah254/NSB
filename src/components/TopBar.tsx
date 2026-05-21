import { useState } from 'react';
import { Database, Download, RefreshCw, Bell, User, Save, Upload, AlertCircle, CheckCircle, Trash2, Menu } from 'lucide-react';
import type { Bin, Truck, MwanainchiSubmission } from '../types';

interface TopBarProps {
  totalTrucks: number;
  totalBins: number;
  onSave: () => void;
  onLoad: () => void;
  onClear: () => void;
  onExport: () => void;
  onRefresh: () => void;
  onToggleMobileSidebar?: () => void;
  onLogout?: () => void;
  currentUser?: string | null;
  bins?: Bin[];
  trucks?: Truck[];
  collectedToday?: number;
  mwanainchiSubmissions?: MwanainchiSubmission[];
}

export function TopBar({ 
  totalTrucks, 
  totalBins, 
  onSave, 
  onLoad, 
  onClear, 
  onExport, 
  onRefresh,
  onToggleMobileSidebar,
  onLogout,
  currentUser,
  bins = [],
  trucks = [],
  collectedToday = 0,
  mwanainchiSubmissions = []
}: TopBarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Generate real notifications from data
  type NotificationType = 'warning' | 'success' | 'info';

  const generateNotifications = () => {
    const notifs: Array<{ id: string; type: NotificationType; message: string; time: string }> = [];
    
    // Critical bins
    const criticalBins = bins.filter(bin => bin.fillLevel >= 80);
    criticalBins.forEach(bin => {
      notifs.push({
        id: `critical-${bin.id}`,
        type: 'warning',
        message: `Bin at ${bin.location.name} is ${bin.fillLevel}% full`,
        time: 'Just now'
      });
    });

    // Collections today
    if (collectedToday > 0) {
      notifs.push({
        id: 'collections-today',
        type: 'success' as const,
        message: `${collectedToday} bins collected today`,
        time: 'Today'
      });
    }

    // Pending submissions
    const pendingSubmissions = mwanainchiSubmissions.filter(s => s.status === 'pending');
    pendingSubmissions.slice(-3).forEach(submission => {
      notifs.push({
        id: `submission-${submission.id}`,
        type: 'warning' as const,
        message: `Report from ${submission.submittedBy} at ${submission.locationName}`,
        time: new Date(submission.submittedAt).toLocaleString()
      });
    });

    // Available trucks
    const availableTrucks = trucks.filter(t => t.status === 'available');
    if (availableTrucks.length > 0) {
      notifs.push({
        id: 'available-trucks',
        type: 'info' as const,
        message: `${availableTrucks.length} trucks available`,
        time: 'Now'
      });
    }

    return notifs.slice(0, 5); // Show latest 5
  };

  const realNotifications = generateNotifications();

  const handleSave = async () => {
    setIsSaving(true);
    try {
      onSave();
    } finally {
      setTimeout(() => setIsSaving(false), 1000);
    }
  };

  const handleLoad = async () => {
    setIsLoading(true);
    try {
      onLoad();
    } finally {
      setTimeout(() => setIsLoading(false), 1000);
    }
  };

  return (
    <header className="glass border-b border-gray-200/50 shadow-soft fixed top-0 right-0 left-0 z-40">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            {/* Mobile hamburger menu */}
            <button
              onClick={onToggleMobileSidebar}
              className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-4">
              <div className="stat-card px-2 py-1">
                <div className="flex items-center gap-1">
                  <Database className="w-3 h-3 text-success-600" />
                  <span className="text-xs font-medium text-gray-700">localStorage</span>
                  <CheckCircle className="w-3 h-3 text-success-500" />
                </div>
              </div>
              
              <div className="stat-card px-2 py-1">
                <div className="flex items-center gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <div className="w-1 h-1 bg-primary-500 rounded-full"></div>
                    <span className="font-medium text-gray-700">{totalBins}</span>
                    <span className="text-gray-500">Bins</span>
                  </div>
                  <div className="w-px h-3 bg-gray-300"></div>
                  <div className="flex items-center gap-1">
                    <div className="w-1 h-1 bg-success-500 rounded-full"></div>
                    <span className="font-medium text-gray-700">{totalTrucks}</span>
                    <span className="text-gray-500">Trucks</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="btn btn-success btn-sm"
              >
                {isSaving ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-3 h-3" />
                    Save
                  </>
                )}
              </button>
              
              <button
                onClick={handleLoad}
                disabled={isLoading}
                className="btn btn-primary btn-sm"
              >
                {isLoading ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Loading...
                  </>
                ) : (
                  <>
                    <Upload className="w-3 h-3" />
                    Load
                  </>
                )}
              </button>
              
              <button
                onClick={onClear}
                className="btn btn-danger btn-sm"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
              
              <button
                onClick={onExport}
                className="btn btn-secondary btn-sm"
              >
                <Download className="w-3 h-3" />
                Export
              </button>
              
              <button
                onClick={onRefresh}
                className="btn btn-ghost btn-sm"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
            
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full animate-pulse"></span>
              </button>
              
              {showNotifications && (
                <div className="dropdown right-0 mt-2 w-80">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <h3 className="font-semibold text-gray-900">Notifications</h3>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {realNotifications.map(notification => (
                      <div key={notification.id} className="dropdown-item border-b border-gray-50 last:border-0">
                        <div className="flex items-start gap-3">
                          <div className={`p-1 rounded-full ${
                            notification.type === 'success' ? 'bg-success-100 text-success-600' :
                            notification.type === 'warning' ? 'bg-warning-100 text-warning-600' :
                            'bg-primary-100 text-primary-600'
                          }`}>
                            {notification.type === 'success' ? <CheckCircle className="w-4 h-4" /> :
                             notification.type === 'warning' ? <AlertCircle className="w-4 h-4" /> :
                             <Bell className="w-4 h-4" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-900">{notification.message}</p>
                            <p className="text-xs text-gray-500">{notification.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-soft">
                <User className="w-4 h-4 text-white" />
              </div>
              {currentUser && (
                <div className="hidden sm:block">
                  <p className="text-xs font-medium text-gray-900">{currentUser}</p>
                  <button
                    onClick={onLogout}
                    className="text-xs text-danger-600 hover:text-danger-500"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
