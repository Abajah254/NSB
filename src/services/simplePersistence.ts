import type { DatabaseData } from '../types';

class SimplePersistence {
  private static instance: SimplePersistence;
  private lastSaveTime: string | null = null;

  static getInstance(): SimplePersistence {
    if (!SimplePersistence.instance) {
      SimplePersistence.instance = new SimplePersistence();
    }
    return SimplePersistence.instance;
  }

  // Save data with visible feedback
  async saveData(data: DatabaseData): Promise<void> {
    try {
      // 1. Save to localStorage (always works)
      localStorage.setItem('nairobiSmartBinsData', JSON.stringify(data));
      
      // 2. Create downloadable files
      this.createDownloadableFiles(data);
      
      // 3. Update save time
      this.lastSaveTime = new Date().toISOString();
      
      // 4. Show console feedback
      console.log('✅ Data saved successfully!');
      console.log(`📊 Bins: ${data.bins.length}, Trucks: ${data.trucks.length}, Submissions: ${data.mwanainchiSubmissions.length}`);
      console.log(`⏰ Saved at: ${this.lastSaveTime}`);
      
      // 5. Show browser notification if possible
      this.showSaveNotification();
      
    } catch (error) {
      console.error('❌ Failed to save data:', error);
    }
  }

  // Load data from localStorage
  loadData(): DatabaseData | null {
    try {
      const savedData = localStorage.getItem('nairobiSmartBinsData');
      if (savedData) {
        const data = JSON.parse(savedData);
        console.log('✅ Data loaded from localStorage');
        console.log(`📊 Bins: ${data.bins?.length || 0}, Trucks: ${data.trucks?.length || 0}`);
        return data;
      }
    } catch (error) {
      console.error('❌ Failed to load data:', error);
    }
    return null;
  }

  // Create downloadable JSON files
  private createDownloadableFiles(data: DatabaseData): void {
    // Create persistent-data.json
    const persistentData = {
      bins: data.bins,
      trucks: data.trucks,
      mwanainchiSubmissions: data.mwanainchiSubmissions,
      collectedToday: data.collectedToday,
      nextTruckId: data.nextTruckId,
      lastSaved: new Date().toISOString(),
      metadata: {
        version: "1.0",
        createdAt: new Date().toISOString(),
        description: "Persistent data storage for Nairobi Smart Bins system",
        lastModified: new Date().toISOString()
      }
    };

    this.prepareFileForDownload(persistentData, 'persistent-data.json');

    // Create geojson-data.json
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

    this.prepareFileForDownload(geoJSONData, 'geojson-data.json');
  }

  // Prepare file for download (without triggering download)
  private prepareFileForDownload(data: any, filename: string): void {
    const dataStr = JSON.stringify(data, null, 2);
    // Store in sessionStorage for potential manual download
    sessionStorage.setItem(`backup-${filename}`, dataStr);
    console.log(`📁 File prepared: ${filename} (stored in sessionStorage)`);
  }

  // Download file helper (kept for manual downloads)
  downloadFile(data: any, filename: string): void {
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Show save notification
  private showSaveNotification(): void {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #10b981;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 14px;
      font-weight: 500;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      z-index: 9999;
      transition: opacity 0.3s ease;
    `;
    notification.textContent = '✅ Data saved successfully!';
    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.opacity = '0';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }

  // Get last save time
  getLastSaveTime(): string | null {
    return this.lastSaveTime;
  }

  // Force save current data
  forceSave(): void {
    const currentData = this.loadData();
    if (currentData) {
      this.saveData(currentData);
    }
  }

  // Export data for Node.js script
  exportForNodeScript(data: DatabaseData): void {
    this.downloadFile(data, 'browser-export.json');
    console.log('📁 Export file created: browser-export.json');
    console.log('💡 Run: node save-data.js to save to datastore files');
  }

  // Method to manually download backup files
  downloadBackupFiles(): void {
    const persistentData = sessionStorage.getItem('backup-persistent-data.json');
    const geoJSONData = sessionStorage.getItem('backup-geojson-data.json');
    
    if (persistentData) {
      const data = JSON.parse(persistentData);
      this.downloadFile(data, 'persistent-data.json');
    }
    
    if (geoJSONData) {
      const data = JSON.parse(geoJSONData);
      this.downloadFile(data, 'geojson-data.json');
    }
  }
}

export default SimplePersistence;
