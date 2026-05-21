import { useState } from 'react';
import { Package, Truck, AlertTriangle, Play, Pause, RotateCcw, MapPin, TrendingUp, Clock, Plus, Info, Calendar, User, Activity } from 'lucide-react';
import type { Bin, Location } from '../types';
import { NAIROBI_LOCATIONS, getLocationByName } from '../utils/locations';
import { getImportantMetadata } from '../utils/metadata';

interface MonitorBinsProps {
  bins: Bin[];
  onAddBin: (location: Location, fillLevel: number) => void;
  onEmptyBin: (binId: string) => void;
  onStartSimulation: () => void;
  onStopSimulation: () => void;
  onResetBins: () => void;
  isSimulationRunning: boolean;
}

export function MonitorBins({ 
  bins, 
  onAddBin,
  onEmptyBin, 
  onStartSimulation, 
  onStopSimulation, 
  onResetBins, 
  isSimulationRunning 
}: MonitorBinsProps) {
  const [showAddBinModal, setShowAddBinModal] = useState(false);
  const [selectedLocationName, setSelectedLocationName] = useState('');
  const [newBinFillLevel, setNewBinFillLevel] = useState(0);
  const [hoveredBin, setHoveredBin] = useState<string | null>(null);
  const [tappedBin, setTappedBin] = useState<string | null>(null);

  const handleAddBin = () => {
    const selectedLocation = getLocationByName(selectedLocationName);
    if (selectedLocation) {
      onAddBin(selectedLocation, newBinFillLevel);
      setSelectedLocationName('');
      setNewBinFillLevel(0);
      setShowAddBinModal(false);
    }
  };

  const stats = {
    total: bins.length,
    normal: bins.filter(b => b.status === 'normal').length,
    medium: bins.filter(b => b.status === 'medium').length,
    full: bins.filter(b => b.status === 'full').length,
    scheduled: bins.filter(b => b.status === 'scheduled').length,
    averageFill: bins.length > 0 ? Math.round(bins.reduce((acc, b) => acc + b.fillLevel, 0) / bins.length) : 0
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-title-sm text-gray-900 flex items-center gap-3">
            <div className="p-1 bg-primary-100 rounded-xl">
              <Package className="w-4 h-4 text-primary-600" />
            </div>
            Bin Status Monitor
          </h3>
          <p className="text-body-sm text-gray-500 mt-1">Monitor and manage waste bin levels across Nairobi</p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddBinModal(true)}
            className="btn btn-primary btn-sm"
          >
            <Plus className="w-3 h-3" />
            Add Bin
          </button>
          {!isSimulationRunning ? (
            <button
              onClick={onStartSimulation}
              className="btn btn-success btn-sm"
            >
              <Play className="w-3 h-3" />
              Start Simulation
            </button>
          ) : (
            <button
              onClick={onStopSimulation}
              className="btn btn-danger btn-sm"
            >
              <Pause className="w-3 h-3" />
              Stop Simulation
            </button>
          )}
          <button
            onClick={onResetBins}
            className="btn btn-secondary btn-sm"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Bins</p>
              <p className="text-xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-xl">
              <Package className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Normal</p>
              <p className="text-xl font-bold text-success-600">{stats.normal}</p>
            </div>
            <div className="p-3 bg-success-100 rounded-xl">
              <div className="w-6 h-6 bg-success-500 rounded-full"></div>
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Medium</p>
              <p className="text-xl font-bold text-warning-600">{stats.medium}</p>
            </div>
            <div className="p-3 bg-warning-100 rounded-xl">
              <div className="w-6 h-6 bg-warning-500 rounded-full"></div>
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Full</p>
              <p className="text-xl font-bold text-danger-600">{stats.full}</p>
            </div>
            <div className="p-3 bg-danger-100 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-danger-600" />
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Scheduled</p>
              <p className="text-xl font-bold text-primary-600">{stats.scheduled}</p>
            </div>
            <div className="p-3 bg-primary-100 rounded-xl">
              <Clock className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Avg Fill</p>
              <p className="text-xl font-bold text-gray-900">{stats.averageFill}%</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-xl">
              <TrendingUp className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {bins.map(bin => {
          const metadata = getImportantMetadata(bin.location.name);
          console.log('Bin location:', bin.location.name, 'Metadata:', metadata);
          
          return (
            <div key={bin.id} className="relative">
              <div 
                className={`card card-interactive bin-card-${bin.status}`}
                onMouseEnter={() => setHoveredBin(bin.id)}
                onMouseLeave={() => setHoveredBin(null)}
                onClick={() => setTappedBin(tappedBin === bin.id ? null : bin.id)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 text-lg">{bin.location.name}</h4>
                    <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                      <MapPin className="w-3 h-3" />
                      {bin.location.lat.toFixed(4)}, {bin.location.lng.toFixed(4)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`badge ${
                      bin.status === 'full' ? 'badge-danger' :
                      bin.status === 'medium' ? 'badge-warning' :
                      bin.status === 'scheduled' ? 'badge-primary' :
                      'badge-success'
                    }`}>
                      {bin.status}
                    </span>
                    <div className="p-1 bg-gray-100 rounded-full cursor-help" title="Click for area details">
                      <Info className="w-3 h-3 text-gray-500" />
                    </div>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Fill Level</span>
                    <span className={`font-bold text-lg ${
                      bin.fillLevel > 80 ? 'text-danger-600' : 
                      bin.fillLevel > 60 ? 'text-warning-600' : 'text-success-600'
                    }`}>
                      {bin.fillLevel}%
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className={`progress-fill ${
                        bin.fillLevel > 80 ? 'bg-danger-500' : 
                        bin.fillLevel > 60 ? 'bg-warning-500' : 'bg-success-500'
                      }`}
                      style={{ width: `${bin.fillLevel}%` }}
                    />
                  </div>
                </div>
                
                <div className="flex justify-between items-center text-xs text-gray-500 mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(bin.lastUpdated).toLocaleTimeString()}
                  </div>
                  {bin.fillLevel > 80 && (
                    <div className="flex items-center gap-1 text-danger-600">
                      <AlertTriangle className="w-4 h-4" />
                      Urgent
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => onEmptyBin(bin.id)}
                  className="btn btn-primary w-full"
                >
                  <Truck className="w-4 h-4" />
                  Empty Bin
                </button>
              </div>
              
              {/* Metadata Tooltip */}
              {(hoveredBin === bin.id || tappedBin === bin.id) && (
                <div className="absolute z-50 w-80 bg-white rounded-xl shadow-soft-lg border border-gray-200 p-4 -top-2 left-full ml-2 animate-fade-in">
                  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
                    <Info className="w-4 h-4 text-primary-600" />
                    <h5 className="font-semibold text-gray-900">Area Information</h5>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="text-gray-600">
                      Debug: Location = {bin.location.name}
                    </div>
                    <div className="text-gray-600">
                      Debug: Metadata = {metadata ? 'Found' : 'Not Found'}
                    </div>
                    {metadata ? (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Collection
                          </span>
                          <span className="font-medium text-gray-900">{metadata.collectionFrequency}</span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            Efficiency
                          </span>
                          <span className={`font-medium ${
                            metadata.collectionEfficiency > 80 ? 'text-success-600' :
                            metadata.collectionEfficiency > 60 ? 'text-warning-600' :
                            'text-danger-600'
                          }`}>
                            {metadata.collectionEfficiency}%
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Access</span>
                          <span className={`font-medium ${
                            metadata.accessibility === 'good' ? 'text-success-600' :
                            metadata.accessibility === 'moderate' ? 'text-warning-600' :
                            'text-danger-600'
                          }`}>
                            {metadata.accessibility}
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Health Risk</span>
                          <span className={`font-medium ${
                            metadata.healthRisk > 7 ? 'text-danger-600' :
                            metadata.healthRisk > 4 ? 'text-warning-600' :
                            'text-success-600'
                          }`}>
                            {metadata.healthRisk}/10
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Segregation</span>
                          <span className="font-medium text-gray-900">{metadata.segregationPractice}%</span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600 flex items-center gap-1">
                            <User className="w-3 h-3" />
                            Provider
                          </span>
                          <span className="font-medium text-gray-900 text-xs">{metadata.serviceProvider}</span>
                        </div>
                        
                        <div className="pt-2 border-t border-gray-100">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Next Collection</span>
                            <span className="font-medium text-primary-600">{metadata.nextCollection}</span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-gray-500 text-center py-2">
                        No metadata available for this location
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {bins.length === 0 && (
        <div className="card text-center py-12">
          <div className="p-4 bg-gray-100 rounded-2xl w-20 h-20 mx-auto mb-4 flex items-center justify-center">
            <Package className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No bins registered yet</h3>
          <p className="text-gray-500 mb-4">Start by adding your first waste bin location</p>
          <button
            onClick={() => setShowAddBinModal(true)}
            className="btn btn-primary"
          >
            <Plus className="w-4 h-4" />
            Add Your First Bin
          </button>
        </div>
      )}

      {showAddBinModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">Add New Bin</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <select
                  value={selectedLocationName}
                  onChange={(e) => setSelectedLocationName(e.target.value)}
                  className="input"
                >
                  <option value="">Select a location...</option>
                  {NAIROBI_LOCATIONS.map(location => (
                    <option key={location.name} value={location.name}>
                      {location.name} ({location.lat.toFixed(4)}, {location.lng.toFixed(4)})
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Initial Fill Level: {newBinFillLevel}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={newBinFillLevel}
                  onChange={(e) => setNewBinFillLevel(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
              <button
                onClick={() => setShowAddBinModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleAddBin}
                className="btn btn-primary"
              >
                <Plus className="w-4 h-4" />
                Add Bin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
