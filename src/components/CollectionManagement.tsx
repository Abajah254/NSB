import { useState } from 'react';
import { Truck as TruckIcon, MapPin, Clock, AlertTriangle, CheckCircle, Plus, Calendar, Users, Route } from 'lucide-react';
import type { Bin, Truck } from '../types';

interface CollectionManagementProps {
  bins: Bin[];
  trucks: Truck[];
  onAssignTruck: (truckId: number, binIds: string[]) => void;
  onUnassignTruck: (truckId: number, binId: string) => void;
  onEmptyBin: (binId: string) => void;
  collectedToday: number;
}

export function CollectionManagement({ 
  bins, 
  trucks, 
  onAssignTruck, 
  onUnassignTruck, 
  onEmptyBin, 
  collectedToday 
}: CollectionManagementProps) {
  const [selectedTruck, setSelectedTruck] = useState<number | null>(null);
  const [selectedBins, setSelectedBins] = useState<string[]>([]);

  // Filter bins that need collection (full or scheduled)
  const urgentBins = bins.filter(bin => bin.fillLevel >= 80 || bin.status === 'scheduled');
  const availableTrucks = trucks.filter(truck => truck.status === 'available');

  const handleAssignBins = () => {
    if (selectedTruck && selectedBins.length > 0) {
      onAssignTruck(selectedTruck, selectedBins);
      setSelectedTruck(null);
      setSelectedBins([]);
    }
  };

  const handleBinSelection = (binId: string) => {
    setSelectedBins(prev => 
      prev.includes(binId) 
        ? prev.filter(id => id !== binId)
        : [...prev, binId]
    );
  };

  const getUrgencyLevel = (fillLevel: number) => {
    if (fillLevel >= 90) return { color: 'danger', text: 'Critical', icon: AlertTriangle };
    if (fillLevel >= 80) return { color: 'warning', text: 'Urgent', icon: AlertTriangle };
    if (fillLevel >= 60) return { color: 'primary', text: 'Soon', icon: Clock };
    return { color: 'success', text: 'Normal', icon: CheckCircle };
  };

  const stats = {
    urgentBins: urgentBins.length,
    availableTrucks: availableTrucks.length,
    collectionsToday: collectedToday,
    totalBins: bins.length
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="p-2 bg-primary-100 rounded-xl">
              <TruckIcon className="w-6 h-6 text-primary-600" />
            </div>
            Collection Management
          </h3>
          <p className="text-gray-500 mt-1">Optimize waste collection routes and schedules</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Urgent Collections</p>
              <p className="text-2xl font-bold text-danger-600">{stats.urgentBins}</p>
            </div>
            <div className="p-3 bg-danger-100 rounded-xl">
              <AlertTriangle className="w-6 h-6 text-danger-600" />
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Available Trucks</p>
              <p className="text-2xl font-bold text-success-600">{stats.availableTrucks}</p>
            </div>
            <div className="p-3 bg-success-100 rounded-xl">
              <TruckIcon className="w-6 h-6 text-success-600" />
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Collected Today</p>
              <p className="text-2xl font-bold text-primary-600">{stats.collectionsToday}</p>
            </div>
            <div className="p-3 bg-primary-100 rounded-xl">
              <CheckCircle className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Bins</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalBins}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-xl">
              <Route className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary-100 rounded-xl">
            <Plus className="w-5 h-5 text-primary-600" />
          </div>
          <h4 className="text-lg font-semibold text-gray-900">Assign Collections</h4>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Truck</label>
            <select 
              value={selectedTruck || ''} 
              onChange={(e) => setSelectedTruck(Number(e.target.value))}
              className="input"
            >
              <option value="">Choose truck...</option>
              {availableTrucks.map(truck => (
                <option key={truck.id} value={truck.id}>
                  {truck.name} - {truck.driver}
                </option>
              ))}
            </select>
          </div>
          
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Urgent Bins</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-40 overflow-y-auto p-3 bg-gray-50 rounded-xl">
              {urgentBins.map(bin => {
                const urgency = getUrgencyLevel(bin.fillLevel);
                return (
                  <label key={bin.id} className="flex items-center gap-3 cursor-pointer p-2 bg-white rounded-lg border border-gray-200 hover:border-primary-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedBins.includes(bin.id)}
                      onChange={() => handleBinSelection(bin.id)}
                      className="rounded text-primary-600 focus:ring-primary-500"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">{bin.location.name}</div>
                      <div className="flex items-center gap-2">
                        <span className={`badge badge-${urgency.color}`}>
                          {urgency.text}
                        </span>
                        <span className="text-xs text-gray-500">{bin.fillLevel}%</span>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
        
        <button
          onClick={handleAssignBins}
          disabled={!selectedTruck || selectedBins.length === 0}
          className="btn btn-primary mt-6"
        >
          <Plus className="w-4 h-4" />
          Assign {selectedBins.length} bins to truck
        </button>
      </div>

      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary-100 rounded-xl">
            <Route className="w-5 h-5 text-primary-600" />
          </div>
          <h4 className="text-lg font-semibold text-gray-900">Active Collections</h4>
        </div>
        
        <div className="space-y-4">
          {trucks.filter(truck => truck.assignedBins.length > 0).map(truck => (
            <div key={truck.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-soft transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h5 className="font-semibold text-gray-900">{truck.name}</h5>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Users className="w-4 h-4" />
                    {truck.driver}
                  </div>
                </div>
                <span className="badge badge-warning">
                  {truck.assignedBins.length} bins assigned
                </span>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {truck.assignedBins.map(binId => {
                  const bin = bins.find(b => b.id === binId);
                  if (!bin) return null;
                  
                  const urgency = getUrgencyLevel(bin.fillLevel);
                  return (
                    <div key={binId} className={`badge badge-${urgency.color} flex items-center gap-1`}>
                      <MapPin className="w-3 h-3" />
                      {bin.location.name}
                      <button
                        onClick={() => onUnassignTruck(truck.id, bin.id)}
                        className="ml-1 hover:text-danger-600 transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => truck.assignedBins.forEach(binId => onEmptyBin(binId))}
                  className="btn btn-success btn-sm"
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark All Collected
                </button>
              </div>
            </div>
          ))}
          
          {trucks.filter(truck => truck.assignedBins.length > 0).length === 0 && (
            <div className="card text-center py-12">
              <div className="p-4 bg-gray-100 rounded-2xl w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <Calendar className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Collections</h3>
              <p className="text-gray-500">Assign trucks to bins to start collections</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
