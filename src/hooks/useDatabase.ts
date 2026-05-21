import { useState, useEffect } from 'react';
import type { Bin, Truck, MwanainchiSubmission, DatabaseData } from '../types';
import SimplePersistence from '../services/simplePersistence';

const DATABASE_KEY = 'nairobiSmartBinsData';

export function useDatabase() {
  const [bins, setBins] = useState<Bin[]>([]);
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [collectedToday, setCollectedToday] = useState(0);
  const [nextTruckId, setNextTruckId] = useState(5);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [mwanainchiSubmissions, setMwanainchiSubmissions] = useState<MwanainchiSubmission[]>([]);
  
  const persistenceService = SimplePersistence.getInstance();

  const saveToDatabase = () => {
    try {
      const dataToSave: DatabaseData = {
        bins,
        trucks,
        collectedToday,
        nextTruckId,
        lastSaved: new Date().toISOString(),
        mwanainchiSubmissions
      };
      
      localStorage.setItem(DATABASE_KEY, JSON.stringify(dataToSave));
      setLastSaved(new Date().toISOString());
      return { success: true, message: 'Data saved successfully!' };
    } catch (error) {
      return { success: false, message: `Error saving data: ${error}` };
    }
  };

  const loadFromDatabase = () => {
    try {
      const savedData = localStorage.getItem(DATABASE_KEY);
      if (savedData) {
        const parsedData: DatabaseData = JSON.parse(savedData);
        
        setBins(parsedData.bins || []);
        setTrucks(parsedData.trucks || []);
        setCollectedToday(parsedData.collectedToday || 0);
        setNextTruckId(parsedData.nextTruckId || 5);
        setLastSaved(parsedData.lastSaved || null);
        setMwanainchiSubmissions(parsedData.mwanainchiSubmissions || []);
        
        return { success: true, message: 'Data loaded successfully!' };
      } else {
        return { success: true, message: 'No saved data found' };
      }
    } catch (error) {
      return { success: false, message: `Error loading data: ${error}` };
    }
  };

  const clearDatabase = () => {
    try {
      localStorage.removeItem(DATABASE_KEY);
      setBins([]);
      setTrucks([]);
      setCollectedToday(0);
      setNextTruckId(5);
      setLastSaved(null);
      setMwanainchiSubmissions([]);
      
      return { success: true, message: 'Database cleared successfully!' };
    } catch (error) {
      return { success: false, message: `Error clearing database: ${error}` };
    }
  };

  const exportData = () => {
    const dataToExport: DatabaseData = {
      bins,
      trucks,
      collectedToday,
      nextTruckId,
      lastSaved: lastSaved || new Date().toISOString(),
      mwanainchiSubmissions
    };
    persistenceService.exportForNodeScript(dataToExport);
  };

  const updateSubmissionStatus = (id: string, status: MwanainchiSubmission['status'], notes?: string) => {
    setMwanainchiSubmissions(prev => 
      prev.map(submission => 
        submission.id === id 
          ? { ...submission, status, notes }
          : submission
      )
    );
    return { success: true, message: 'Submission updated successfully!' };
  };

  // Load data on mount
  useEffect(() => {
    // Try to load from localStorage first (primary storage)
    const savedData = localStorage.getItem(DATABASE_KEY);
    if (savedData) {
      try {
        const parsedData: DatabaseData = JSON.parse(savedData);
        setBins(parsedData.bins || []);
        setTrucks(parsedData.trucks || []);
        setCollectedToday(parsedData.collectedToday || 0);
        setNextTruckId(parsedData.nextTruckId || 5);
        setLastSaved(parsedData.lastSaved || null);
        setMwanainchiSubmissions(parsedData.mwanainchiSubmissions || []);
        console.log('✅ Data loaded from localStorage on mount');
      } catch (error) {
        console.error('Failed to parse saved data:', error);
      }
    }
  }, []);

  // Remove auto-save - let user manually save
  // useEffect(() => {
  //   const dataToSave: DatabaseData = {
  //     bins,
  //     trucks,
  //     collectedToday,
  //     nextTruckId,
  //     lastSaved: new Date().toISOString(),
  //     mwanainchiSubmissions
  //   };
  //   
  //   localStorage.setItem(DATABASE_KEY, JSON.stringify(dataToSave));
  //   setLastSaved(new Date().toISOString());
  // }, [bins, trucks, collectedToday, nextTruckId, mwanainchiSubmissions]);

  return {
    bins,
    setBins,
    trucks,
    setTrucks,
    collectedToday,
    setCollectedToday,
    nextTruckId,
    setNextTruckId,
    lastSaved,
    saveToDatabase,
    loadFromDatabase,
    clearDatabase,
    exportData,
    mwanainchiSubmissions,
    setMwanainchiSubmissions,
    updateSubmissionStatus
  };
}
