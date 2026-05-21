import { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import { MapPin, Navigation, RefreshCw, ZoomIn, ZoomOut, Layers, Maximize2, Minimize2, Plus } from 'lucide-react';
import type { Bin, Truck, Location } from '../types';
import { NAIROBI_LOCATIONS } from '../utils/locations';
import { getImportantMetadata } from '../utils/metadata';
import environmentalData from '../data/environmental-metadata.json';
import infrastructureData from '../data/infrastructure-metadata.json';
import operationalData from '../data/operational-metadata.json';

interface MapViewProps {
  bins: Bin[];
  trucks: Truck[];
  onEmptyBin: (binId: string) => void;
  onAddBin?: (location: Location, fillLevel: number) => void;
  onStartSimulation?: () => void;
  onStopSimulation?: () => void;
  isSimulationRunning?: boolean;
}

type MapType = 'standard' | 'satellite' | 'terrain' | 'dark';

interface DisplayBin {
  id: string;
  location: Location;
  fillLevel: number;
  status: 'normal' | 'medium' | 'full' | 'scheduled';
  assignedTruckId: null;
  createdAt: string;
  lastEmptied: string;
  metadata: ReturnType<typeof getImportantMetadata>;
}

const MAP_TILE_PROVIDERS = {
  standard: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors'
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '© Esri'
  },
  terrain: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '© OpenTopoMap'
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '© CartoDB'
  },
};

// Helper function to get default operational metadata (outside component to avoid impure function during render)
function getDefaultOperationalMetadata() {
  return {
    serviceProvider: 'Nairobi Waste Services',
    lastCollectionDate: new Date().toISOString().split('T')[0],
    nextCollectionDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    specialInstructions: 'Standard collection procedures'
  };
}

export function MapView({ bins, trucks, onEmptyBin, onAddBin, onStartSimulation, onStopSimulation, isSimulationRunning }: MapViewProps) {
  const mapInstanceRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  
  const [mapType, setMapType] = useState<MapType>('standard');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showAddBinModal, setShowAddBinModal] = useState(false);
  const [selectedLocationName, setSelectedLocationName] = useState('');
  const [newBinFillLevel, setNewBinFillLevel] = useState(50);
  const [newlyAddedBin, setNewlyAddedBin] = useState<DisplayBin | null>(null);
  const [selectedBin, setSelectedBin] = useState<Bin | null>(null);

  // Function to get real metadata for individual bins
  const getBinMetadata = (bin: Bin) => {
    const locationName = bin.location.name;
    const envData = environmentalData[locationName as keyof typeof environmentalData];
    const infraData = infrastructureData[locationName as keyof typeof infrastructureData];
    const opData = operationalData[locationName as keyof typeof operationalData];

    return {
      environmental: envData ? {
        healthRiskIndex: envData.health_risk_index,
        environmentalImpact: envData.environmental_impact,
        floodRisk: envData.flood_risk,
        temperatureZone: envData.temperature_zone,
        temperature: envData.temperature_zone === 'warm' ? '28°C' : envData.temperature_zone === 'temperate' ? '22°C' : '25°C',
        humidity: envData.temperature_zone === 'warm' ? '65%' : envData.temperature_zone === 'temperate' ? '55%' : '60%',
        airQuality: envData.health_risk_index > 5 ? 'Moderate' : 'Good',
        windSpeed: envData.temperature_zone === 'warm' ? '12 km/h' : '8 km/h',
        visibility: 'Clear'
      } : {
        temperature: '25°C',
        humidity: '60%',
        airQuality: 'Good',
        windSpeed: '10 km/h',
        visibility: 'Clear'
      },
      infrastructure: infraData ? {
        roadCondition: infraData.accessibility === 'good' ? 'Paved' : infraData.accessibility === 'poor' ? 'Unpaved' : 'Partially Paved',
        accessibility: infraData.accessibility,
        nearbyLandmarks: ['Shopping Center', 'School', 'Hospital'],
        trafficFlow: infraData.traffic_density === 'high' ? 'Heavy' : infraData.traffic_density === 'medium' ? 'Moderate' : 'Light',
        distanceFromRoad: `${infraData.distance_to_landfill}m`
      } : {
        roadCondition: 'Paved',
        accessibility: 'Good',
        nearbyLandmarks: ['Shopping Center', 'School'],
        trafficFlow: 'Moderate',
        distanceFromRoad: '20m'
      },
      operational: opData ? {
        serviceProvider: opData.service_provider,
        lastCollectionDate: opData.last_collection_date,
        nextCollectionDate: opData.next_collection_date,
        specialInstructions: opData.special_instructions
      } : getDefaultOperationalMetadata()
    };
  };
  
  
  // Nairobi center coordinates
  const nairobiCenter: [number, number] = useMemo(() => [-1.2921, 36.8219], []);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Initialize map
    const map = L.map(mapContainerRef.current).setView(nairobiCenter, 12);

    // Add initial tile layer
    const tileLayer = L.tileLayer(MAP_TILE_PROVIDERS[mapType].url, {
      attribution: MAP_TILE_PROVIDERS[mapType].attribution
    }).addTo(map);

    tileLayerRef.current = tileLayer;
    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [mapType, nairobiCenter]);

  // Update tile layer when map type changes
  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;

    mapInstanceRef.current.removeLayer(tileLayerRef.current);
    
    const newTileLayer = L.tileLayer(MAP_TILE_PROVIDERS[mapType].url, {
      attribution: MAP_TILE_PROVIDERS[mapType].attribution
    }).addTo(mapInstanceRef.current);
    
    tileLayerRef.current = newTileLayer;
  }, [mapType]);

  
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Add bin markers
    bins.forEach(bin => {
      const color = bin.fillLevel >= 80 ? '#ef4444' : bin.fillLevel >= 50 ? '#f59e0b' : '#10b981';
      
      const binMarker = L.marker([bin.location.lat, bin.location.lng], { 
        icon: L.divIcon({
          html: `
            <div style="
              background: ${color};
              color: white;
              border-radius: 50%;
              width: 40px;
              height: 40px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
              font-size: 12px;
              border: 2px solid white;
              box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            ">
              ${bin.fillLevel}%
            </div>
          `,
          className: 'bin-marker',
          iconSize: [40, 40]
        })
      });

      // Find assigned truck name if any
      const assignedTruck = bin.assignedTruckId ? trucks.find(t => t.id === bin.assignedTruckId) : null;

      // Add popup and click handler
      binMarker.bindPopup(`
        <div style="min-width: 200px;">
          <h4 style="margin: 0 0 8px 0; font-weight: bold;">${bin.location.name}</h4>
          <p style="margin: 4px 0; font-size: 14px;">Fill Level: <strong>${bin.fillLevel}%</strong></p>
          <p style="margin: 4px 0; font-size: 14px;">Status: <strong>${bin.status}</strong></p>
          ${assignedTruck ? `<p style="margin: 4px 0; font-size: 14px;">Assigned to: <strong>${assignedTruck.name}</strong></p>` : ''}
          <button 
            onclick="window.emptyBin('${bin.id}')"
            style="
              background: #10b981;
              color: white;
              border: none;
              padding: 6px 12px;
              border-radius: 4px;
              cursor: pointer;
              margin-top: 8px;
              font-size: 12px;
            "
          >
            Empty Bin
          </button>
          <button 
            onclick="window.showBinDetails('${bin.id}')"
            style="
              background: #3b82f6;
              color: white;
              border: none;
              padding: 6px 12px;
              border-radius: 4px;
              cursor: pointer;
              margin-top: 8px;
              margin-left: 4px;
              font-size: 12px;
            "
          >
            View Details
          </button>
        </div>
      `);

      // Add click handler to show bin details
      binMarker.on('click', () => {
        setSelectedBin(bin);
      });

      markersRef.current.push(binMarker);
    });

    // Add truck markers - only show trucks when they have assigned bins
    trucks.filter(truck => truck.status === 'busy' && truck.assignedBins.length > 0).forEach(truck => {
      // Find the first assigned bin to position the truck side by side
      const assignedBin = bins.find(bin => truck.assignedBins.includes(bin.id));
      if (!assignedBin) return; // Skip if no valid bin found

      // Position truck side by side with the bin (much larger offset to the right)
      const truckLat = assignedBin.location.lat;
      const truckLng = assignedBin.location.lng + 0.008; // Much larger offset to the right

      const truckMarker = L.marker([truckLat, truckLng], { 
        icon: L.divIcon({
          html: `
            <div style="
              background: #3b82f6;
              color: white;
              border-radius: 50%;
              width: 35px;
              height: 35px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
              font-size: 16px;
              border: 2px solid white;
              box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            ">
              🚚
            </div>
          `,
          className: 'custom-marker',
          iconSize: [35, 35],
          iconAnchor: [17, 17]
        })
      });

      // Add popup with bin names
      const assignedBinNames = truck.assignedBins
        .map(binId => bins.find(b => b.id === binId)?.location.name)
        .filter(Boolean);
      const assignedBinsInfo = assignedBinNames.length > 0 
        ? `<p style="margin: 4px 0; font-size: 14px;">Assigned to Bins: <strong>${assignedBinNames.join(', ')}</strong></p>`
        : '<p style="margin: 4px 0; font-size: 14px;">Status: <strong>Available</strong></p>';
      
      truckMarker.bindPopup(`
        <div style="min-width: 200px;">
          <h4 style="margin: 0 0 8px 0; font-weight: bold;">${truck.name}</h4>
          <p style="margin: 4px 0; font-size: 14px;">Driver: <strong>${truck.driver}</strong></p>
          <p style="margin: 4px 0; font-size: 14px;">Status: <strong>${truck.status}</strong></p>
          ${assignedBinsInfo}
        </div>
      `);

      markersRef.current.push(truckMarker);
    });

    // Add all markers to the map
    if (mapInstanceRef.current) {
      markersRef.current.forEach(marker => marker.addTo(mapInstanceRef.current!));
    }

    // Make emptyBin function available globally
    (window as unknown as Record<string, (binId: string) => void>).emptyBin = onEmptyBin;

  }, [bins, trucks, onEmptyBin, mapType, nairobiCenter]);

  // Handle map resize when fullscreen changes
  useEffect(() => {
    if (mapInstanceRef.current) {
      // Force a resize after a short delay to ensure proper rendering
      setTimeout(() => {
        mapInstanceRef.current?.invalidateSize();
      }, 200);
    }
  }, [isFullscreen]);

  // Handle ESC key to exit fullscreen
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isFullscreen) {
        if (document.fullscreenElement) {
          document.exitFullscreen();
        }
        setIsFullscreen(false);
      }
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    if (isFullscreen) {
      document.addEventListener('keydown', handleEsc);
    }

    // Listen for fullscreen changes
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isFullscreen]);

  const handleRefresh = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.invalidateSize();
    }
  };

  const handleCenterMap = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(nairobiCenter, 12);
    }
  };

  const handleZoomIn = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
    }
  };

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        // Enter fullscreen using browser API
        const mapElement = mapContainerRef.current;
        if (mapElement) {
          await mapElement.requestFullscreen();
          setIsFullscreen(true);
        }
      } else {
        // Exit fullscreen
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
      // Fallback to CSS-based fullscreen if browser API fails
      setIsFullscreen(!isFullscreen);
    }
  };

  const handleAddBin = () => {
    if (selectedLocationName && onAddBin) {
      const selectedLocation = NAIROBI_LOCATIONS.find(loc => loc.name === selectedLocationName);
      if (selectedLocation) {
        // Call the parent onAddBin function
        onAddBin(selectedLocation, newBinFillLevel);
        
        // Create display object for metadata (not the actual bin object)
        const metadata = getImportantMetadata(selectedLocation.name);
        const displayBin: DisplayBin = {
          id: `bin-${Date.now()}`,
          location: selectedLocation,
          fillLevel: newBinFillLevel,
          status: newBinFillLevel >= 80 ? 'full' : newBinFillLevel >= 50 ? 'medium' : 'normal',
          assignedTruckId: null,
          createdAt: new Date().toISOString(),
          lastEmptied: new Date().toISOString(),
          metadata
        };
        
        setNewlyAddedBin(displayBin);
        setShowAddBinModal(false);
        setSelectedLocationName('');
        setNewBinFillLevel(50);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <MapPin className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-bold text-gray-900">Live Map View</h2>
        {onAddBin && (
          <button
            onClick={() => setShowAddBinModal(true)}
            className="btn btn-primary"
            title="Add Bin"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Bin
          </button>
        )}
      </div>

      {/* Map Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Normal Bins</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span>Medium</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Full</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Trucks</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {onStartSimulation && !isSimulationRunning && (
            <button
              onClick={onStartSimulation}
              className="btn btn-primary btn-sm"
              title="Start Simulation"
            >
              ▶️ Start
            </button>
          )}
          {onStopSimulation && isSimulationRunning && (
            <button
              onClick={onStopSimulation}
              className="btn btn-secondary btn-sm"
              title="Stop Simulation"
            >
              ⏸️ Stop
            </button>
          )}
          <button
            onClick={handleRefresh}
            className="btn btn-secondary btn-sm"
            title="Refresh Map"
          >
            <RefreshCw className="w-3 h-3" />
          </button>
          <button
            onClick={handleCenterMap}
            className="btn btn-secondary btn-sm"
            title="Center Map"
          >
            <Navigation className="w-3 h-3" />
          </button>
          <button
            onClick={handleZoomIn}
            className="btn btn-secondary btn-sm"
            title="Zoom In"
          >
            <ZoomIn className="w-3 h-3" />
          </button>
          <button
            onClick={handleZoomOut}
            className="btn btn-secondary btn-sm"
            title="Zoom Out"
          >
            <ZoomOut className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Advanced Controls */}
      <div className="flex flex-wrap items-center gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
        {/* Map Type Selector */}
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Map Type:</span>
          <select
            value={mapType}
            onChange={(e) => setMapType(e.target.value as MapType)}
            className="input text-xs px-2 py-1"
          >
            <option value="standard">Standard</option>
            <option value="satellite">Satellite</option>
            <option value="terrain">Terrain</option>
            <option value="dark">Dark</option>
          </select>
        </div>

              </div>

      {/* Map Container */}
      <div className="card p-4">
        <div className="relative" style={{ minHeight: '400px' }}>
          <div 
            ref={mapContainerRef} 
            className="w-full h-96 lg:h-[500px] rounded-lg overflow-hidden"
            style={{ minHeight: '400px' }}
          />
          {/* Fullscreen Toggle Button - Overlay on Map */}
          <button
            onClick={handleToggleFullscreen}
            className="absolute top-4 right-4 bg-white hover:bg-gray-100 text-gray-700 p-3 rounded-lg shadow-xl transition-all duration-200 hover:shadow-2xl z-[1000] border-2 border-gray-300"
            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Bin Metadata Summary */}
      <div className="card p-4">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Bin Status Overview</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Normal Bins */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <h4 className="font-semibold text-green-800">Normal Bins</h4>
              <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-bold">
                {bins.filter(b => b.fillLevel < 50).length}
              </span>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>Fill Level: &lt; 50%</p>
              <p>Status: Operational</p>
              <p>Action: Routine monitoring</p>
            </div>
          </div>

          {/* Medium Bins */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
              <h4 className="font-semibold text-yellow-800">Medium Bins</h4>
              <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm font-bold">
                {bins.filter(b => b.fillLevel >= 50 && b.fillLevel < 80).length}
              </span>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>Fill Level: 50-80%</p>
              <p>Status: Attention needed</p>
              <p>Action: Schedule collection</p>
            </div>
          </div>

          {/* Critical Bins */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              <h4 className="font-semibold text-red-800">Critical Bins</h4>
              <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-sm font-bold">
                {bins.filter(b => b.fillLevel >= 80).length}
              </span>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>Fill Level: &gt; 80%</p>
              <p>Status: Urgent</p>
              <p>Action: Immediate collection</p>
            </div>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          <p>Total Bins: <span className="font-bold">{bins.length}</span> | 
             Available Trucks: <span className="font-bold">{trucks.length}</span> |
             Last Updated: <span className="font-bold">{new Date().toLocaleTimeString()}</span></p>
        </div>
      </div>

      {/* Selected Bin Metadata */}
      {selectedBin && (
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2 rounded-xl ${
              selectedBin.fillLevel >= 80 ? 'bg-red-100' : 
              selectedBin.fillLevel >= 50 ? 'bg-yellow-100' : 'bg-green-100'
            }`}>
              <div className={`w-4 h-4 rounded-full ${
                selectedBin.fillLevel >= 80 ? 'bg-red-600' : 
                selectedBin.fillLevel >= 50 ? 'bg-yellow-600' : 'bg-green-600'
              }`}></div>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Bin Details</h3>
              <p className="text-sm text-gray-600">Location: {selectedBin.location.name}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900">Bin Information</h4>
              <div className="space-y-1 text-sm">
                <p><span className="text-gray-600">ID:</span> {selectedBin.id}</p>
                <p><span className="text-gray-600">Location:</span> {selectedBin.location.name}</p>
                <p><span className="text-gray-600">Coordinates:</span> {selectedBin.location.lat.toFixed(4)}, {selectedBin.location.lng.toFixed(4)}</p>
                <p><span className="text-gray-600">Fill Level:</span> <span className={`font-bold ${
                  selectedBin.fillLevel >= 80 ? 'text-red-600' : 
                  selectedBin.fillLevel >= 50 ? 'text-yellow-600' : 'text-green-600'
                }`}>{selectedBin.fillLevel}%</span></p>
                <p><span className="text-gray-600">Status:</span> <span className={`font-bold capitalize ${
                  selectedBin.status === 'full' ? 'text-red-600' : 
                  selectedBin.status === 'medium' ? 'text-yellow-600' : 'text-green-600'
                }`}>{selectedBin.status}</span></p>
                <p><span className="text-gray-600">Last Updated:</span> {new Date(selectedBin.lastUpdated).toLocaleString()}</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900">Environmental Data</h4>
              <div className="space-y-1 text-sm">
                <p><span className="text-gray-600">Temperature:</span> {getBinMetadata(selectedBin).environmental.temperature}</p>
                <p><span className="text-gray-600">Humidity:</span> {getBinMetadata(selectedBin).environmental.humidity}</p>
                <p><span className="text-gray-600">Air Quality:</span> {getBinMetadata(selectedBin).environmental.airQuality}</p>
                <p><span className="text-gray-600">Wind Speed:</span> {getBinMetadata(selectedBin).environmental.windSpeed}</p>
                <p><span className="text-gray-600">Visibility:</span> {getBinMetadata(selectedBin).environmental.visibility}</p>
                <p><span className="text-gray-600">Health Risk Index:</span> {getBinMetadata(selectedBin).environmental.healthRiskIndex}</p>
                <p><span className="text-gray-600">Flood Risk:</span> {getBinMetadata(selectedBin).environmental.floodRisk}</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900">Infrastructure Data</h4>
              <div className="space-y-1 text-sm">
                <p><span className="text-gray-600">Road Condition:</span> {getBinMetadata(selectedBin).infrastructure.roadCondition}</p>
                <p><span className="text-gray-600">Accessibility:</span> {getBinMetadata(selectedBin).infrastructure.accessibility}</p>
                <p><span className="text-gray-600">Traffic Flow:</span> {getBinMetadata(selectedBin).infrastructure.trafficFlow}</p>
                <p><span className="text-gray-600">Distance from Landfill:</span> {getBinMetadata(selectedBin).infrastructure.distanceFromRoad}</p>
                <p><span className="text-gray-600">Nearby Landmarks:</span> {getBinMetadata(selectedBin).infrastructure.nearbyLandmarks.join(', ')}</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900">Operational Data</h4>
              <div className="space-y-1 text-sm">
                <p><span className="text-gray-600">Service Provider:</span> {getBinMetadata(selectedBin).operational.serviceProvider}</p>
                <p><span className="text-gray-600">Last Collection:</span> {getBinMetadata(selectedBin).operational.lastCollectionDate}</p>
                <p><span className="text-gray-600">Next Collection:</span> {getBinMetadata(selectedBin).operational.nextCollectionDate}</p>
                <p><span className="text-gray-600">Special Instructions:</span> {getBinMetadata(selectedBin).operational.specialInstructions}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => onEmptyBin(selectedBin.id)}
              className="btn btn-primary"
            >
              Empty Bin
            </button>
            <button
              onClick={() => setSelectedBin(null)}
              className="btn btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Newly Added Bin Metadata */}
      {newlyAddedBin && (
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-100 rounded-xl">
              <Plus className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">New Bin Added</h3>
              <p className="text-sm text-gray-600">Location: {newlyAddedBin.location.name}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900">Bin Information</h4>
              <div className="space-y-1 text-sm">
                <p><span className="text-gray-600">ID:</span> {newlyAddedBin.id}</p>
                <p><span className="text-gray-600">Location:</span> {newlyAddedBin.location.name}</p>
                <p><span className="text-gray-600">Coordinates:</span> {newlyAddedBin.location.lat.toFixed(4)}, {newlyAddedBin.location.lng.toFixed(4)}</p>
                <p><span className="text-gray-600">Fill Level:</span> <span className={`font-bold ${
                  newlyAddedBin.fillLevel >= 80 ? 'text-red-600' : 
                  newlyAddedBin.fillLevel >= 50 ? 'text-yellow-600' : 'text-green-600'
                }`}>{newlyAddedBin.fillLevel}%</span></p>
                <p><span className="text-gray-600">Status:</span> <span className={`font-bold capitalize ${
                  newlyAddedBin.status === 'full' ? 'text-red-600' : 
                  newlyAddedBin.status === 'medium' ? 'text-yellow-600' : 'text-green-600'
                }`}>{newlyAddedBin.status}</span></p>
              </div>
            </div>
            
            {newlyAddedBin.metadata && (
              <div className="space-y-2">
                <h4 className="font-semibold text-gray-900">Collection Data</h4>
                <div className="space-y-1 text-sm">
                  {newlyAddedBin.metadata.collectionFrequency && (
                    <p><span className="text-gray-600">Frequency:</span> {newlyAddedBin.metadata.collectionFrequency}</p>
                  )}
                  {newlyAddedBin.metadata.collectionEfficiency && (
                    <p><span className="text-gray-600">Efficiency:</span> {newlyAddedBin.metadata.collectionEfficiency}%</p>
                  )}
                  {newlyAddedBin.metadata.accessibility && (
                    <p><span className="text-gray-600">Accessibility:</span> {newlyAddedBin.metadata.accessibility}</p>
                  )}
                  {newlyAddedBin.metadata.healthRisk && (
                    <p><span className="text-gray-600">Health Risk:</span> {newlyAddedBin.metadata.healthRisk}</p>
                  )}
                  {newlyAddedBin.metadata.segregationPractice && (
                    <p><span className="text-gray-600">Segregation:</span> {newlyAddedBin.metadata.segregationPractice}%</p>
                  )}
                  {newlyAddedBin.metadata.nextCollection && (
                    <p><span className="text-gray-600">Next Collection:</span> {newlyAddedBin.metadata.nextCollection}</p>
                  )}
                  {newlyAddedBin.metadata.serviceProvider && (
                    <p><span className="text-gray-600">Provider:</span> {newlyAddedBin.metadata.serviceProvider}</p>
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => setNewlyAddedBin(null)}
              className="btn btn-secondary"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Add Bin Modal */}
      {showAddBinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-xl p-6 w-96 max-w-full mx-4">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Add New Bin</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <select
                  value={selectedLocationName}
                  onChange={(e) => setSelectedLocationName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a location...</option>
                  {NAIROBI_LOCATIONS.map(location => (
                    <option key={location.name} value={location.name}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Fill Level (%)</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={newBinFillLevel}
                  onChange={(e) => setNewBinFillLevel(Number(e.target.value))}
                  className="w-full"
                />
                <div className="text-center text-sm text-gray-600 mt-1">{newBinFillLevel}%</div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleAddBin}
                className="btn btn-primary flex-1"
              >
                Add Bin
              </button>
              <button
                onClick={() => {
                  setShowAddBinModal(false);
                  setSelectedLocationName('');
                  setNewBinFillLevel(50);
                }}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
