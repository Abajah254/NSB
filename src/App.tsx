import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { MonitorBins } from './components/MonitorBins';
import { CollectionManagement } from './components/CollectionManagement';
import { TruckManagement } from './components/TruckManagement';
import { Analytics } from './components/Analytics';
import { MapView } from './components/MapView';
import { MwanainchiSpot } from './components/MwanainchiSpot';
import { Settings } from './components/Settings';
import { Login } from './components/Login';
import { MwananchiLogin } from './components/MwananchiLogin';
import { MwananchiUpload } from './components/MwananchiUpload';
import { useDatabase } from './hooks/useDatabase';
import type { Bin, Location, TabType, MwanainchiSubmission } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('map');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSimulationRunning, setIsSimulationRunning] = useState(false);
  const [simulationInterval, setSimulationInterval] = useState<number | null>(null);
  const [databaseMessage, setDatabaseMessage] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [userType, setUserType] = useState<'admin' | 'mwananchi' | null>(null);
  const [showMwananchiLogin, setShowMwananchiLogin] = useState(false);

  const {
    bins,
    setBins,
    trucks,
    setTrucks,
    collectedToday,
    setCollectedToday,
    lastSaved,
    saveToDatabase,
    loadFromDatabase,
    clearDatabase,
    exportData,
    mwanainchiSubmissions,
    setMwanainchiSubmissions,
    updateSubmissionStatus
  } = useDatabase();

  // Authentication functions
  const handleAdminLogin = (username: string, password: string) => {
    // Simple authentication for admin users
    if (username === 'admin' && password === 'admin123') {
      setCurrentUser(username);
      setUserType('admin');
      setIsAuthenticated(true);
      // Store session in localStorage
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('currentUser', username);
      localStorage.setItem('userType', 'admin');
    } else {
      alert('Invalid admin credentials. Use admin/admin123 for demo.');
    }
  };

  const handleMwananchiLogin = (username: string, password: string) => {
    // Simple authentication for mwananchi users
    if (username && password) {
      setCurrentUser(username);
      setUserType('mwananchi');
      setIsAuthenticated(true);
      // Store session in localStorage
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('currentUser', username);
      localStorage.setItem('userType', 'mwananchi');
    } else {
      alert('Please enter your name and phone number.');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserType(null);
    setIsAuthenticated(false);
    setShowMwananchiLogin(false);
    // Clear session from localStorage
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userType');
  };

  // Check for existing session on mount (disabled - always show login first)
  useEffect(() => {
    // Auto-login disabled - always show login screen first
    // To enable auto-login, uncomment the code below:
    /*
    const checkAuth = () => {
      const authStatus = localStorage.getItem('isAuthenticated');
      const user = localStorage.getItem('currentUser');
      const type = localStorage.getItem('userType');
      if (authStatus === 'true' && user && type) {
        setCurrentUser(user);
        setUserType(type as 'admin' | 'mwananchi');
        setIsAuthenticated(true);
      }
    };
    checkAuth();
    */
  }, []);

  // Truck management functions
  const handleAddTruck = (name: string, driver: string) => {
    const newTruck = {
      id: Date.now(),
      name,
      driver,
      status: 'available' as const,
      assignedBins: []
    };
    setTrucks(prev => [...prev, newTruck]);
    saveToDatabase();
  };

  const handleEditTruck = (truckId: number, name: string, driver: string) => {
    setTrucks(prev => prev.map(truck => 
      truck.id === truckId ? { ...truck, name, driver } : truck
    ));
    saveToDatabase();
  };

  const handleDeleteTruck = (truckId: number) => {
    setTrucks(prev => prev.filter(truck => truck.id !== truckId));
    saveToDatabase();
  };

  const handleUpdateTruckStatus = (truckId: number, status: 'available' | 'busy') => {
    setTrucks(prev => prev.map(truck => 
      truck.id === truckId ? { ...truck, status } : truck
    ));
    saveToDatabase();
  };

  // Collection management functions
  const handleAssignTruck = (truckId: number, binIds: string[]) => {
    setTrucks(prev => prev.map(truck => 
      truck.id === truckId 
        ? { ...truck, assignedBins: binIds, status: 'busy' }
        : truck
    ));
    
    setBins(prev => prev.map(bin => 
      binIds.includes(bin.id) 
        ? { ...bin, assignedTruckId: truckId, status: 'scheduled' }
        : bin
    ));
    
    saveToDatabase();
  };

  const handleUnassignTruck = (truckId: number, binId: string) => {
    setTrucks(trucks.map(truck => 
      truck.id === truckId 
        ? { ...truck, assignedBins: truck.assignedBins.filter(id => id !== binId) }
        : truck
    ));
    
    setBins(bins.map(bin => 
      bin.id === binId 
        ? { ...bin, assignedTruckId: undefined, status: getBinStatus(bin.fillLevel) }
        : bin
    ));
    
    saveToDatabase();
  };

  // Calculate bin status based on fill level
  const getBinStatus = (fillLevel: number): Bin['status'] => {
    if (fillLevel >= 80) return 'full';
    if (fillLevel >= 50) return 'medium';
    return 'normal';
  };

  // Add or update a bin
  const handleAddBin = (location: Location, fillLevel: number) => {
    const existingBinIndex = bins.findIndex(bin => bin.location.name === location.name);
    
    if (existingBinIndex >= 0) {
      // Update existing bin
      setBins(prev => prev.map((bin, index) => 
        index === existingBinIndex 
          ? { ...bin, fillLevel, status: getBinStatus(fillLevel), lastUpdated: new Date() }
          : bin
      ));
    } else {
      // Add new bin
      const newBin: Bin = {
        id: `BIN${Date.now()}`,
        location,
        fillLevel,
        status: getBinStatus(fillLevel),
        lastUpdated: new Date()
      };
      setBins(prev => [...prev, newBin]);
    }
    
    saveToDatabase();
  };

  const handleEmptyBin = (binId: string) => {
    // Find the bin to get its assigned truck
    const binToEmpty = bins.find(bin => bin.id === binId);
    
    // Reset the bin
    setBins(prev => prev.map(bin => 
      bin.id === binId 
        ? { ...bin, fillLevel: 0, status: 'normal', lastUpdated: new Date(), assignedTruckId: undefined }
        : bin
    ));
    
    // If the bin had an assigned truck, reset the truck
    if (binToEmpty?.assignedTruckId) {
      setTrucks(prev => prev.map(truck => 
        truck.id === binToEmpty.assignedTruckId 
          ? { ...truck, status: 'available', assignedBins: truck.assignedBins.filter(id => id !== binId) }
          : truck
      ));
    }
    
    setCollectedToday(prev => prev + 1);
    saveToDatabase();
  };

  // Simulation functions
  const handleStartSimulation = () => {
    setIsSimulationRunning(true);
    const interval = setInterval(() => {
      setBins(prev => prev.map(bin => ({
        ...bin,
        fillLevel: Math.min(100, bin.fillLevel + Math.floor(Math.random() * 5)),
        lastUpdated: new Date(),
        status: getBinStatus(Math.min(100, bin.fillLevel + Math.floor(Math.random() * 5)))
      })));
    }, 2000);
    setSimulationInterval(interval);
  };

  const handleStopSimulation = () => {
    setIsSimulationRunning(false);
    if (simulationInterval) {
      clearInterval(simulationInterval);
      setSimulationInterval(null);
    }
  };

  const handleResetBins = () => {
    setBins(prev => prev.map(bin => ({
      ...bin,
      fillLevel: 0,
      status: 'normal' as const,
      lastUpdated: new Date()
    })));
    saveToDatabase();
  };

  // Database functions
  const handleSave = () => {
    const result = saveToDatabase();
    setDatabaseMessage(result.message);
    setTimeout(() => setDatabaseMessage(''), 3000);
  };

  const handleLoad = () => {
    const result = loadFromDatabase();
    setDatabaseMessage(result.message);
    setTimeout(() => setDatabaseMessage(''), 3000);
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      const result = clearDatabase();
      setDatabaseMessage(result.message);
      setTimeout(() => setDatabaseMessage(''), 3000);
    }
  };

  const handleExport = () => {
    exportData();
    setDatabaseMessage('Data exported successfully!');
    setTimeout(() => setDatabaseMessage(''), 3000);
  };

  // Cleanup simulation on unmount
  useEffect(() => {
    return () => {
      if (simulationInterval) {
        clearInterval(simulationInterval);
      }
    };
  }, [simulationInterval]);

  return (
    <>
      {!isAuthenticated ? (
        showMwananchiLogin ? (
          <MwananchiLogin 
            onLogin={handleMwananchiLogin}
            onBackToAdmin={() => setShowMwananchiLogin(false)}
          />
        ) : (
          <Login 
            onLogin={handleAdminLogin}
            onMwananchiLogin={() => setShowMwananchiLogin(true)}
          />
        )
      ) : userType === 'mwananchi' ? (
        <MwananchiUpload 
          currentUser={currentUser || ''}
          onLogout={handleLogout}
          onAddSubmission={(submission) => {
            const newSubmission = {
              ...submission,
              id: Date.now().toString()
            };
            // Add the submission to the database
            setMwanainchiSubmissions((prev: MwanainchiSubmission[]) => [...prev, newSubmission]);
          }}
          submissions={mwanainchiSubmissions}
        />
      ) : (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
          {/* Mobile sidebar overlay */}
          {isMobileSidebarOpen && (
            <div 
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={() => setIsMobileSidebarOpen(false)}
            />
          )}
          
          <Sidebar 
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isCollapsed={isSidebarCollapsed}
            setIsCollapsed={setIsSidebarCollapsed}
            isMobileOpen={isMobileSidebarOpen}
            setIsMobileOpen={setIsMobileSidebarOpen}
          />
          
          <div className={`transition-all duration-300 ease-in-out ${
            isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-72'
          }`}>
            <TopBar
              totalTrucks={trucks.length}
              totalBins={bins.length}
              onSave={handleSave}
              onLoad={handleLoad}
              onClear={handleClear}
              onExport={handleExport}
              onRefresh={() => window.location.reload()}
              onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              onLogout={handleLogout}
              currentUser={currentUser}
              bins={bins}
              trucks={trucks}
              collectedToday={collectedToday}
              mwanainchiSubmissions={mwanainchiSubmissions}
            />
        
            <main className="h-[calc(100vh-4rem)] overflow-auto relative z-10">
              <div className="p-6 pt-20">
            {databaseMessage && (
              <div className={`notification mb-4 ${
                databaseMessage.includes('Error') ? 'notification-danger' :
                databaseMessage.includes('Success') ? 'notification-success' :
                'notification-info'
              }`}>
                {databaseMessage}
              </div>
            )}
            
            {activeTab === 'monitor' && (
              <MonitorBins
                bins={bins}
                onAddBin={handleAddBin}
                onEmptyBin={handleEmptyBin}
                onStartSimulation={handleStartSimulation}
                onStopSimulation={handleStopSimulation}
                onResetBins={handleResetBins}
                isSimulationRunning={isSimulationRunning}
              />
            )}
            
            {activeTab === 'collection' && (
              <CollectionManagement
                bins={bins}
                trucks={trucks}
                onAssignTruck={handleAssignTruck}
                onUnassignTruck={handleUnassignTruck}
                onEmptyBin={handleEmptyBin}
                collectedToday={collectedToday}
              />
            )}
            
            {activeTab === 'mwanainchi' && (
              <MwanainchiSpot 
                submissions={mwanainchiSubmissions}
                onUpdateStatus={updateSubmissionStatus}
              />
            )}
            
            {activeTab === 'trucks' && (
              <TruckManagement
                trucks={trucks}
                onAddTruck={handleAddTruck}
                onEditTruck={handleEditTruck}
                onDeleteTruck={handleDeleteTruck}
                onUpdateStatus={handleUpdateTruckStatus}
              />
            )}
            
            {activeTab === 'analytics' && (
              <Analytics 
                bins={bins}
                trucks={trucks}
                collectedToday={collectedToday}
                mwanainchiSubmissions={mwanainchiSubmissions}
              />
            )}
            
            {activeTab === 'map' && (
              <MapView
                bins={bins}
                trucks={trucks}
                onEmptyBin={handleEmptyBin}
                onAddBin={handleAddBin}
                onStartSimulation={handleStartSimulation}
                onStopSimulation={handleStopSimulation}
                isSimulationRunning={isSimulationRunning}
              />
            )}
            
            {activeTab === 'settings' && (
              <Settings
                bins={bins}
                trucks={trucks}
                collectedToday={collectedToday}
                lastSaved={lastSaved}
                onSave={handleSave}
                onLoad={handleLoad}
                onClear={handleClear}
                onExport={handleExport}
              />
            )}
          </div>
        </main>
      </div>
    </div>
      )}
    </>
  );
}

export default App;
