import type { DatabaseData } from '../types';

class FileSystemSaver {
  private static instance: FileSystemSaver;

  static getInstance(): FileSystemSaver {
    if (!FileSystemSaver.instance) {
      FileSystemSaver.instance = new FileSystemSaver();
    }
    return FileSystemSaver.instance;
  }

  // Save data to datastore files (simulated - in real app would use Node.js API)
  async saveToFileSystem(data: DatabaseData): Promise<void> {
    try {
      // Create downloadable files that simulate file system saves
      this.savePersistentData(data);
      this.saveGeoJSONData(data);
      
      console.log('Data saved to datastore files');
    } catch (error) {
      console.error('Failed to save to file system:', error);
    }
  }

  // Save persistent data as downloadable file
  private savePersistentData(data: DatabaseData): void {
    const persistentData = {
      bins: data.bins,
      trucks: data.trucks,
      mwanainchiSubmissions: data.mwanainchiSubmissions,
      collectedToday: data.collectedToday,
      nextTruckId: data.nextTruckId,
      lastSaved: data.lastSaved,
      metadata: {
        version: "1.0",
        createdAt: new Date().toISOString(),
        description: "Persistent data storage for Nairobi Smart Bins system",
        lastModified: new Date().toISOString()
      }
    };

    const dataStr = JSON.stringify(persistentData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'persistent-data.json';
    link.style.display = 'none';
    document.body.appendChild(link);
    
    // Only trigger download if explicitly requested
    // link.click();
    
    // Store in sessionStorage for "file system" simulation
    sessionStorage.setItem('datastore-persistent-data', dataStr);
    
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Save GeoJSON data
  private saveGeoJSONData(data: DatabaseData): void {
    const geoJSONData = {
      type: "FeatureCollection",
      features: data.bins.map(bin => ({
        type: "Feature",
        properties: {
          id: bin.id,
          fillLevel: bin.fillLevel,
          status: bin.status,
          assignedTruckId: bin.assignedTruckId,
          lastUpdated: bin.lastUpdated
        },
        geometry: {
          type: "Point",
          coordinates: [bin.location.lng, bin.location.lat]
        }
      })),
      metadata: {
        version: "1.0",
        createdAt: new Date().toISOString(),
        description: "GeoJSON data for bins and locations",
        lastModified: new Date().toISOString(),
        featureCount: data.bins.length
      }
    };

    const dataStr = JSON.stringify(geoJSONData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'geojson-data.json';
    link.style.display = 'none';
    document.body.appendChild(link);
    
    // Store in sessionStorage for "file system" simulation
    sessionStorage.setItem('datastore-geojson-data', dataStr);
    
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Load data from "file system" (sessionStorage simulation)
  async loadFromFileSystem(): Promise<DatabaseData | null> {
    try {
      const persistentDataStr = sessionStorage.getItem('datastore-persistent-data');
      if (persistentDataStr) {
        const persistentData = JSON.parse(persistentDataStr);
        return {
          bins: persistentData.bins || [],
          trucks: persistentData.trucks || [],
          mwanainchiSubmissions: persistentData.mwanainchiSubmissions || [],
          collectedToday: persistentData.collectedToday || 0,
          nextTruckId: persistentData.nextTruckId || 5,
          lastSaved: persistentData.lastSaved || null
        };
      }
    } catch (error) {
      console.error('Failed to load from file system:', error);
    }
    return null;
  }

  // Download actual files to user's computer
  downloadDatastoreFiles(data: DatabaseData): void {
    // Download persistent-data.json
    this.savePersistentData(data);
    const persistentLink = document.createElement('a');
    persistentLink.href = 'data:application/json,' + encodeURIComponent(sessionStorage.getItem('datastore-persistent-data') || '{}');
    persistentLink.download = 'datastore/persistent-data.json';
    persistentLink.click();

    // Download geojson-data.json
    this.saveGeoJSONData(data);
    const geoLink = document.createElement('a');
    geoLink.href = 'data:application/json,' + encodeURIComponent(sessionStorage.getItem('datastore-geojson-data') || '{}');
    geoLink.download = 'datastore/geojson-data.json';
    geoLink.click();
  }

  // Show current datastore status
  getDatastoreStatus(): { persistent: boolean; geojson: boolean; lastSaved: string | null } {
    const persistentData = sessionStorage.getItem('datastore-persistent-data');
    const geoJSONData = sessionStorage.getItem('datastore-geojson-data');
    
    let lastSaved = null;
    if (persistentData) {
      try {
        const parsed = JSON.parse(persistentData);
        lastSaved = parsed.lastSaved || parsed.metadata?.lastModified || null;
      } catch (e) {
        // ignore
      }
    }

    return {
      persistent: !!persistentData,
      geojson: !!geoJSONData,
      lastSaved
    };
  }
}

export default FileSystemSaver;
