import { useState, useEffect } from 'react';

interface NairobiArea {
  type: 'Feature';
  properties: {
    name: string;
    code: string;
    population: number;
    area_km2: number;
    type: string;
  };
  geometry: {
    type: 'Polygon';
    coordinates: number[][][];
  };
}

interface GeoJsonData {
  type: 'FeatureCollection';
  features: NairobiArea[];
}

export function useGeoJson() {
  const [geoJsonData, setGeoJsonData] = useState<GeoJsonData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error] = useState<string | null>(null);

  useEffect(() => {
    // Return mock data for now since GeoJSON file is missing
    const mockGeoJsonData: GeoJsonData = {
      type: 'FeatureCollection',
      features: []
    };
    setGeoJsonData(mockGeoJsonData);
    setIsLoading(false);
  }, []);

  const getAreaByCode = (code: string): NairobiArea | null => {
    if (!geoJsonData) return null;
    return geoJsonData.features.find(area => area.properties.code === code) || null;
  };

  const getAreasByType = (type: string): NairobiArea[] => {
    if (!geoJsonData) return [];
    return geoJsonData.features.filter(area => area.properties.type === type);
  };

  const getAllAreas = (): NairobiArea[] => {
    if (!geoJsonData) return [];
    return geoJsonData.features;
  };

  const getAreaStats = () => {
    if (!geoJsonData) return null;
    
    const areas = geoJsonData.features;
    const totalPopulation = areas.reduce((sum, area) => sum + area.properties.population, 0);
    const totalArea = areas.reduce((sum, area) => sum + area.properties.area_km2, 0);
    
    const typeStats = areas.reduce((stats, area) => {
      const type = area.properties.type;
      if (!stats[type]) {
        stats[type] = { count: 0, population: 0, area: 0 };
      }
      stats[type].count++;
      stats[type].population += area.properties.population;
      stats[type].area += area.properties.area_km2;
      return stats;
    }, {} as Record<string, { count: number; population: number; area: number }>);

    return {
      totalAreas: areas.length,
      totalPopulation,
      totalArea,
      typeStats
    };
  };

  return {
    geoJsonData,
    isLoading,
    error,
    getAreaByCode,
    getAreasByType,
    getAllAreas,
    getAreaStats
  };
}
