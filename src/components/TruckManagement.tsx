import { useState } from 'react';
import { Truck as TruckIcon, Plus, Edit2, Trash2, MapPin, Clock, CheckCircle, Users, Settings } from 'lucide-react';
import type { Truck } from '../types';

interface TruckManagementProps {
  trucks: Truck[];
  onAddTruck: (name: string, driver: string) => void;
  onEditTruck: (truckId: number, name: string, driver: string) => void;
  onDeleteTruck: (truckId: number) => void;
  onUpdateStatus: (truckId: number, status: 'available' | 'busy') => void;
}

export function TruckManagement({ 
  trucks, 
  onAddTruck, 
  onEditTruck, 
  onDeleteTruck, 
  onUpdateStatus 
}: TruckManagementProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTruck, setEditingTruck] = useState<Truck | null>(null);
  const [formData, setFormData] = useState({ name: '', driver: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTruck) {
      onEditTruck(editingTruck.id, formData.name, formData.driver);
      setEditingTruck(null);
    } else {
      onAddTruck(formData.name, formData.driver);
    }
    setFormData({ name: '', driver: '' });
    setShowAddForm(false);
  };

  const startEdit = (truck: Truck) => {
    setEditingTruck(truck);
    setFormData({ name: truck.name, driver: truck.driver });
    setShowAddForm(true);
  };

  const cancelEdit = () => {
    setEditingTruck(null);
    setFormData({ name: '', driver: '' });
    setShowAddForm(false);
  };

  const availableTrucks = trucks.filter(t => t.status === 'available');
  const busyTrucks = trucks.filter(t => t.status === 'busy');

  const stats = {
    totalTrucks: trucks.length,
    available: availableTrucks.length,
    busy: busyTrucks.length,
    totalBins: trucks.reduce((acc, truck) => acc + truck.assignedBins.length, 0)
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-3">
            <div className="p-2 bg-primary-100 rounded-xl">
              <TruckIcon className="w-6 h-6 text-primary-600" />
            </div>
            Truck Fleet Management
          </h3>
          <p className="text-gray-500 mt-1">Manage your waste collection fleet and drivers</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add Truck
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Trucks</p>
              <p className="text-xl font-bold text-gray-900">{stats.totalTrucks}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-xl">
              <TruckIcon className="w-6 h-6 text-gray-600" />
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Available</p>
              <p className="text-xl font-bold text-success-600">{stats.available}</p>
            </div>
            <div className="p-3 bg-success-100 rounded-xl">
              <CheckCircle className="w-6 h-6 text-success-600" />
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">On Duty</p>
              <p className="text-xl font-bold text-warning-600">{stats.busy}</p>
            </div>
            <div className="p-3 bg-warning-100 rounded-xl">
              <Clock className="w-6 h-6 text-warning-600" />
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Assignments</p>
              <p className="text-xl font-bold text-primary-600">{stats.totalBins}</p>
            </div>
            <div className="p-3 bg-primary-100 rounded-xl">
              <MapPin className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>
      </div>

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingTruck ? 'Edit Truck' : 'Add New Truck'}
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Truck Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Truck A-01"
                    className="input"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Driver Name</label>
                  <input
                    type="text"
                    value={formData.driver}
                    onChange={(e) => setFormData(prev => ({ ...prev, driver: e.target.value }))}
                    placeholder="e.g., John Doe"
                    className="input"
                    required
                  />
                </div>
              </div>
              
              <div className="flex gap-3 justify-end pt-4">
                <button type="button" onClick={cancelEdit} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTruck ? 'Update Truck' : 'Add Truck'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary-100 rounded-xl">
            <Settings className="w-5 h-5 text-primary-600" />
          </div>
          <h4 className="text-lg font-semibold text-gray-900">Fleet Status</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trucks.map(truck => (
            <div key={truck.id} className="card-interactive">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h5 className="font-semibold text-gray-900 text-lg">{truck.name}</h5>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                    <Users className="w-4 h-4" />
                    {truck.driver}
                  </div>
                </div>
                
                <span className={`badge ${
                  truck.status === 'available' ? 'badge-success' : 'badge-warning'
                }`}>
                  {truck.status === 'available' ? (
                    <CheckCircle className="w-3 h-3" />
                  ) : (
                    <Clock className="w-3 h-3" />
                  )}
                  {truck.status}
                </span>
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{truck.assignedBins.length} bins assigned</span>
                </div>
                
                {truck.assignedBins.length > 0 && (
                  <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
                    Currently servicing {truck.assignedBins.length} locations
                  </div>
                )}
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => onUpdateStatus(
                    truck.id, 
                    truck.status === 'available' ? 'busy' : 'available'
                  )}
                  className="btn btn-secondary btn-sm flex-1"
                >
                  {truck.status === 'available' ? 'Set Busy' : 'Set Available'}
                </button>
                
                <button
                  onClick={() => startEdit(truck)}
                  className="btn btn-ghost btn-sm"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => {
                    if (confirm(`Delete ${truck.name}?`)) {
                      onDeleteTruck(truck.id);
                    }
                  }}
                  className="btn btn-ghost btn-sm text-danger-600 hover:text-danger-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {trucks.length === 0 && (
          <div className="card text-center py-12">
            <div className="p-4 bg-gray-100 rounded-2xl w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <TruckIcon className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No trucks in fleet</h3>
            <p className="text-gray-500 mb-4">Add your first truck to get started</p>
            <button onClick={() => setShowAddForm(true)} className="btn btn-primary">
              <Plus className="w-4 h-4" />
              Add First Truck
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
