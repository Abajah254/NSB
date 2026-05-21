import { Save, FolderOpen, Trash2, Download, Settings as SettingsIcon } from 'lucide-react';
import type { Bin, Truck } from '../types';

interface SettingsProps {
  bins: Bin[];
  trucks: Truck[];
  collectedToday: number;
  lastSaved: string | null;
  onSave: () => void;
  onLoad: () => void;
  onClear: () => void;
  onExport: () => void;
}

export function Settings({ 
  bins, 
  trucks, 
  collectedToday, 
  lastSaved, 
  onSave, 
  onLoad, 
  onClear, 
  onExport 
}: SettingsProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <SettingsIcon className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-bold text-gray-900">Settings & Database</h2>
      </div>

      {/* Database Overview */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Database Overview</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-xl font-bold text-blue-600">{bins.length}</div>
            <div className="text-sm text-blue-800 font-medium">Smart Bins</div>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-xl font-bold text-green-600">{trucks.length}</div>
            <div className="text-sm text-green-800 font-medium">Trucks</div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-xl font-bold text-purple-600">{collectedToday}</div>
            <div className="text-sm text-purple-800 font-medium">Collections Today</div>
          </div>
          
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-xl font-bold text-orange-600">
              {bins.filter(b => b.fillLevel >= 80).length}
            </div>
            <div className="text-sm text-orange-800 font-medium">Critical Bins</div>
          </div>
        </div>
      </div>

      {/* Database Management */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">💾 Database Management</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">Last Save</h4>
              <p className="text-sm text-gray-600">
                {lastSaved 
                  ? new Date(lastSaved).toLocaleString()
                  : 'No data saved yet'
                }
              </p>
            </div>
            <button onClick={onSave} className="btn btn-primary">
              <Save className="w-4 h-4 mr-2" />
              Save Now
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">Load Database</h4>
              <p className="text-sm text-gray-600">Restore previously saved data</p>
            </div>
            <button onClick={onLoad} className="btn btn-secondary">
              <FolderOpen className="w-4 h-4 mr-2" />
              Load Data
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">Export Data</h4>
              <p className="text-sm text-gray-600">Download all data as JSON file</p>
            </div>
            <button onClick={onExport} className="btn btn-secondary">
              <Download className="w-4 h-4 mr-2" />
              Export
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
            <div>
              <h4 className="font-medium text-red-900">Clear Database</h4>
              <p className="text-sm text-red-700">Delete all stored data (cannot be undone)</p>
            </div>
            <button 
              onClick={() => {
                if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
                  onClear();
                }
              }} 
              className="btn btn-secondary text-red-600 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All
            </button>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">ℹ️ System Information</h3>
        
        <div className="space-y-3">
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Application</span>
            <span className="font-medium text-gray-900">Nairobi Smart Bins</span>
          </div>
          
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Version</span>
            <span className="font-medium text-gray-900">1.0.0</span>
          </div>
          
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Storage</span>
            <span className="font-medium text-gray-900">Local Browser Storage</span>
          </div>
          
          <div className="flex justify-between py-2 border-b border-gray-200">
            <span className="text-gray-600">Data Format</span>
            <span className="font-medium text-gray-900">GEOJSON/JSON</span>
          </div>
          
          <div className="flex justify-between py-2">
            <span className="text-gray-600">Last Updated</span>
            <span className="font-medium text-gray-900">
              {new Date().toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Quick Stats</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Bin Status Distribution</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Normal (0-49%)</span>
                <span className="font-medium text-green-600">
                  {bins.filter(b => b.fillLevel < 50).length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Medium (50-79%)</span>
                <span className="font-medium text-yellow-600">
                  {bins.filter(b => b.fillLevel >= 50 && b.fillLevel < 80).length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Full (80-100%)</span>
                <span className="font-medium text-red-600">
                  {bins.filter(b => b.fillLevel >= 80).length}
                </span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Truck Status</h4>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Available</span>
                <span className="font-medium text-green-600">
                  {trucks.filter(t => t.status === 'available').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Busy</span>
                <span className="font-medium text-orange-600">
                  {trucks.filter(t => t.status === 'busy').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Average Load</span>
                <span className="font-medium text-blue-600">
                  {trucks.length > 0 
                    ? Math.round(trucks.reduce((sum, t) => sum + t.assignedBins.length, 0) / trucks.length)
                    : 0
                  } bins
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Help & Support */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📚 Help & Support</h3>
        
        <div className="prose max-w-none text-gray-600">
          <p className="mb-4">
            The Nairobi Smart Bins system helps manage waste collection across the city. 
            All data is stored locally in your browser for privacy and security.
          </p>
          
          <div className="space-y-2">
            <p><strong>💾 Data Persistence:</strong> Your data is automatically saved to browser storage.</p>
            <p><strong>📱 Mobile Friendly:</strong> Works on all devices with modern browsers.</p>
            <p><strong>🔄 Real-time Updates:</strong> Changes are reflected immediately across all views.</p>
            <p><strong>🗺️ Interactive Maps:</strong> Visualize bins and trucks on live maps.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
