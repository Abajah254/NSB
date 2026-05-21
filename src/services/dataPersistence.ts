import type { Bin, Truck, MwanainchiSubmission, DatabaseData } from '../types';
import FileSystemSaver from './fileSystemSaver';

class DataPersistenceService {
  private static instance: DataPersistenceService;
  private readonly GEOJSON_DATA_FILE = '/datastore/geojson-data.json';
  private fileSystemSaver = FileSystemSaver.getInstance();

  static getInstance(): DataPersistenceService {
    if (!DataPersistenceService.instance) {
      DataPersistenceService.instance = new DataPersistenceService();
    }
    return DataPersistenceService.instance;
  }

  // Load data from persistent files
  async loadData(): Promise<DatabaseData | null> {
    try {
      // Try to load from "file system" first
      const fileSystemData = await this.fileSystemSaver.loadFromFileSystem();
      if (fileSystemData) {
        return fileSystemData;
      }

      // Fallback to localStorage if file loading fails
      return this.loadFromLocalStorage();
    } catch (error) {
      console.warn('Could not load persistent data, falling back to localStorage:', error);
      return this.loadFromLocalStorage();
    }
  }

  // Save data to persistent files (simulated - in real app would use backend API)
  async saveData(data: DatabaseData): Promise<void> {
    try {
      // Save to localStorage as backup
      this.saveToLocalStorage(data);

      // Save to "file system" (sessionStorage simulation)
      await this.fileSystemSaver.saveToFileSystem(data);

      console.log('Data saved to localStorage and datastore');
    } catch (error) {
      console.error('Failed to save data:', error);
      // Always try to save to localStorage as fallback
      this.saveToLocalStorage(data);
    }
  }

  // Load GeoJSON data
  async loadGeoJSON(): Promise<any> {
    try {
      const geoResponse = await fetch(this.GEOJSON_DATA_FILE);
      if (geoResponse.ok) {
        return await geoResponse.json();
      }
    } catch (error) {
      console.warn('Could not load GeoJSON data:', error);
    }
    return null;
  }

  // Save GeoJSON data
  async saveGeoJSON(_data: any): Promise<void> {
    try {
      // In a real application, this would save to server
      console.log('GeoJSON data saved');
    } catch (error) {
      console.error('Failed to save GeoJSON data:', error);
    }
  }

  // Export data to downloadable JSON file
  exportData(data: DatabaseData): void {
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nairobi-smart-bins-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  // Import data from uploaded JSON file
  async importData(file: File): Promise<DatabaseData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          resolve(data);
        } catch (error) {
          reject(new Error('Invalid JSON file'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  // localStorage fallback methods
  private saveToLocalStorage(data: DatabaseData): void {
    try {
      localStorage.setItem('nairobiSmartBinsData', JSON.stringify(data));
      console.log('Data saved to localStorage');
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }

  private loadFromLocalStorage(): DatabaseData | null {
    try {
      const savedData = localStorage.getItem('nairobiSmartBinsData');
      if (savedData) {
        return JSON.parse(savedData);
      }
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
    }
    return null;
  }

  // Create backup
  createBackup(data: DatabaseData): void {
    const backupData = {
      ...data,
      backupDate: new Date().toISOString(),
      backupVersion: '1.0'
    };
    
    const backupStr = JSON.stringify(backupData, null, 2);
    const backupBlob = new Blob([backupStr], { type: 'application/json' });
    const url = URL.createObjectURL(backupBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  // Download actual datastore files
  downloadDatastoreFiles(data: DatabaseData): void {
    this.fileSystemSaver.downloadDatastoreFiles(data);
  }

  // Get datastore status
  getDatastoreStatus() {
    return this.fileSystemSaver.getDatastoreStatus();
  }
}

export default DataPersistenceService;
