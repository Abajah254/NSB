// Node.js script to save data to datastore files
const fs = require('fs');
const path = require('path');

// Read data from localStorage export file
const saveDataToFiles = () => {
  try {
    // Look for exported data file in the project
    const dataDir = path.join(__dirname, 'datastore');
    
    // Ensure datastore directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Read from browser export (you need to export from browser first)
    const exportFile = path.join(__dirname, 'browser-export.json');
    
    if (fs.existsSync(exportFile)) {
      const data = JSON.parse(fs.readFileSync(exportFile, 'utf8'));
      
      // Save to persistent-data.json
      const persistentData = {
        bins: data.bins || [],
        trucks: data.trucks || [],
        mwanainchiSubmissions: data.mwanainchiSubmissions || [],
        collectedToday: data.collectedToday || 0,
        nextTruckId: data.nextTruckId || 5,
        lastSaved: new Date().toISOString(),
        metadata: {
          version: "1.0",
          createdAt: new Date().toISOString(),
          description: "Persistent data storage for Nairobi Smart Bins system",
          lastModified: new Date().toISOString()
        }
      };
      
      fs.writeFileSync(
        path.join(dataDir, 'persistent-data.json'),
        JSON.stringify(persistentData, null, 2)
      );

      // Save to geojson-data.json
      const geoJSONData = {
        type: "FeatureCollection",
        features: (data.bins || []).map(bin => ({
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
          featureCount: (data.bins || []).length
        }
      };
      
      fs.writeFileSync(
        path.join(dataDir, 'geojson-data.json'),
        JSON.stringify(geoJSONData, null, 2)
      );

      console.log('✅ Data saved to datastore files successfully!');
      console.log(`📁 Files updated in: ${dataDir}`);
      console.log(`📊 Bins saved: ${persistentData.bins.length}`);
      console.log(`🚚 Trucks saved: ${persistentData.trucks.length}`);
      
      // Clean up export file
      fs.unlinkSync(exportFile);
      console.log('🧹 Temporary export file removed');
      
    } else {
      console.log('❌ No browser export file found. Please export data from browser first.');
      console.log('💡 Use the Export button in the app to create browser-export.json');
    }
    
  } catch (error) {
    console.error('❌ Error saving data:', error.message);
  }
};

// Run the save function
saveDataToFiles();
