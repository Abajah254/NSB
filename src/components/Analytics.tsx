import { BarChart3, TrendingUp, Activity, Truck as TruckIcon, AlertTriangle } from 'lucide-react';
import type { Bin, Truck, MwanainchiSubmission } from '../types';

interface AnalyticsProps {
  bins: Bin[];
  trucks: Truck[];
  collectedToday: number;
  mwanainchiSubmissions: MwanainchiSubmission[];
}

export function Analytics({ bins, trucks, collectedToday, mwanainchiSubmissions }: AnalyticsProps) {
  // Calculate real metrics from data
  const totalBins = bins.length;
  const criticalBins = bins.filter(bin => bin.fillLevel >= 80).length;
  const normalBins = bins.filter(bin => bin.fillLevel < 50).length;
  const mediumBins = bins.filter(bin => bin.fillLevel >= 50 && bin.fillLevel < 80).length;
  
  const totalTrucks = trucks.length;
  const availableTrucks = trucks.filter(truck => truck.status === 'available').length;
  const busyTrucks = trucks.filter(truck => truck.status === 'busy').length;
  const fleetUtilization = totalTrucks > 0 ? Math.round((busyTrucks / totalTrucks) * 100) : 0;
  
  const pendingSubmissions = mwanainchiSubmissions.filter(sub => sub.status === 'pending').length;
  const approvedSubmissions = mwanainchiSubmissions.filter(sub => sub.status === 'approved').length;
  
  // Calculate average fill level
  const avgFillLevel = totalBins > 0 
    ? Math.round(bins.reduce((sum, bin) => sum + bin.fillLevel, 0) / totalBins)
    : 0;

  // Get location-based metrics
  const locationStats = bins.reduce((acc, bin) => {
    const location = bin.location.name;
    if (!acc[location]) {
      acc[location] = { count: 0, totalFill: 0, critical: 0 };
    }
    acc[location].count++;
    acc[location].totalFill += bin.fillLevel;
    if (bin.fillLevel >= 80) acc[location].critical++;
    return acc;
  }, {} as Record<string, { count: number; totalFill: number; critical: number }>);

  // Find best and worst performing locations
  const locationPerformance = Object.entries(locationStats).map(([name, stats]) => ({
    name,
    avgFill: Math.round(stats.totalFill / stats.count),
    criticalCount: stats.critical,
    binCount: stats.count
  }));

  const bestLocation = locationPerformance.length > 0 
    ? locationPerformance.reduce((best, current) => current.avgFill < best.avgFill ? current : best)
    : null;

  const worstLocation = locationPerformance.length > 0
    ? locationPerformance.reduce((worst, current) => current.avgFill > worst.avgFill ? current : worst)
    : null;

  
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Collections Today</p>
              <p className="text-2xl font-bold text-gray-900">{collectedToday}</p>
              <div className="flex items-center gap-1 text-sm text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span>Live tracking</span>
              </div>
            </div>
            <div className="text-blue-600">
              <Activity className="w-8 h-8" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Fleet Utilization</p>
              <p className="text-2xl font-bold text-gray-900">{fleetUtilization}%</p>
              <div className="flex items-center gap-1 text-sm text-green-600">
                <TruckIcon className="w-4 h-4" />
                <span>{busyTrucks}/{totalTrucks} trucks active</span>
              </div>
            </div>
            <div className="text-green-600">
              <TruckIcon className="w-8 h-8" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Average Fill Level</p>
              <p className="text-2xl font-bold text-gray-900">{avgFillLevel}%</p>
              <div className="flex items-center gap-1 text-sm text-orange-600">
                <BarChart3 className="w-4 h-4" />
                <span>{criticalBins} critical bins</span>
              </div>
            </div>
            <div className="text-orange-600">
              <BarChart3 className="w-8 h-8" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Reports</p>
              <p className="text-2xl font-bold text-gray-900">{pendingSubmissions}</p>
              <div className="flex items-center gap-1 text-sm text-blue-600">
                <AlertTriangle className="w-4 h-4" />
                <span>{approvedSubmissions} approved</span>
              </div>
            </div>
            <div className="text-blue-600">
              <AlertTriangle className="w-8 h-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Bin Status Distribution</h3>
          <div className="h-64 flex items-center justify-center">
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Normal (0-50%)</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-4">
                    <div 
                      className="bg-green-500 h-4 rounded-full" 
                      style={{ width: `${totalBins > 0 ? (normalBins / totalBins) * 100 : 0}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">{normalBins}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Medium (50-80%)</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-4">
                    <div 
                      className="bg-yellow-500 h-4 rounded-full" 
                      style={{ width: `${totalBins > 0 ? (mediumBins / totalBins) * 100 : 0}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">{mediumBins}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Critical (80-100%)</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-4">
                    <div 
                      className="bg-red-500 h-4 rounded-full" 
                      style={{ width: `${totalBins > 0 ? (criticalBins / totalBins) * 100 : 0}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">{criticalBins}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Fleet Status</h3>
          <div className="h-64 flex items-center justify-center">
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Available Trucks</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-4">
                    <div 
                      className="bg-green-500 h-4 rounded-full" 
                      style={{ width: `${totalTrucks > 0 ? (availableTrucks / totalTrucks) * 100 : 0}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">{availableTrucks}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Busy Trucks</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-4">
                    <div 
                      className="bg-blue-500 h-4 rounded-full" 
                      style={{ width: `${totalTrucks > 0 ? (busyTrucks / totalTrucks) * 100 : 0}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">{busyTrucks}</span>
                </div>
              </div>
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Total Fleet Size</p>
                <p className="text-xl font-bold text-gray-900">{totalTrucks} trucks</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Location Analysis */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📍 Location Analysis</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {bestLocation && (
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">Best Performing</h4>
              <p className="text-2xl font-bold text-green-600">{bestLocation.name}</p>
              <p className="text-sm text-green-700">{bestLocation.avgFill}% avg fill level</p>
              <p className="text-xs text-green-600">{bestLocation.binCount} bins</p>
            </div>
          )}
          
          {worstLocation && (
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <h4 className="font-medium text-red-900 mb-2">Needs Attention</h4>
              <p className="text-2xl font-bold text-red-600">{worstLocation.name}</p>
              <p className="text-sm text-red-700">{worstLocation.avgFill}% avg fill level</p>
              <p className="text-xs text-red-600">{worstLocation.criticalCount} critical bins</p>
            </div>
          )}
          
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Total Coverage</h4>
            <p className="text-2xl font-bold text-blue-600">{locationPerformance.length}</p>
            <p className="text-sm text-blue-700">Active locations</p>
            <p className="text-xs text-blue-600">{totalBins} total bins</p>
          </div>
        </div>
      </div>
    </div>
  );
}
