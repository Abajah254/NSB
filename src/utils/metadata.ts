import wasteManagementData from '../data/waste-management-metadata.json';
import infrastructureData from '../data/infrastructure-metadata.json';
import socioEconomicData from '../data/socio-economic-metadata.json';
import environmentalData from '../data/environmental-metadata.json';
import operationalData from '../data/operational-metadata.json';

export interface WasteManagementMetadata {
  waste_generation_rate: number;
  collection_frequency: string;
  bin_capacity: number;
  optimal_bin_locations: number;
  collection_efficiency: number;
}

export interface InfrastructureMetadata {
  accessibility: string;
  traffic_density: string;
  distance_to_landfill: number;
}

export interface SocioEconomicMetadata {
  income_level: string;
  education_level: number;
  community_engagement: number;
  waste_segregation_practice: number;
}

export interface EnvironmentalMetadata {
  health_risk_index: number;
  environmental_impact: number;
  flood_risk: string;
  temperature_zone: string;
}

export interface OperationalMetadata {
  service_provider: string;
  last_collection_date: string;
  next_collection_date: string;
  special_instructions: string;
}

export interface AreaMetadata {
  waste: WasteManagementMetadata;
  infrastructure: InfrastructureMetadata;
  socioEconomic: SocioEconomicMetadata;
  environmental: EnvironmentalMetadata;
  operational: OperationalMetadata;
}

export function getAreaMetadata(areaCode: string): AreaMetadata | null {
  const waste = wasteManagementData[areaCode as keyof typeof wasteManagementData];
  const infrastructure = infrastructureData[areaCode as keyof typeof infrastructureData];
  const socioEconomic = socioEconomicData[areaCode as keyof typeof socioEconomicData];
  const environmental = environmentalData[areaCode as keyof typeof environmentalData];
  const operational = operationalData[areaCode as keyof typeof operationalData];

  if (!waste || !infrastructure || !socioEconomic || !environmental || !operational) {
    return null;
  }

  return {
    waste,
    infrastructure,
    socioEconomic,
    environmental,
    operational
  };
}

export function getImportantMetadata(locationName: string) {
  console.log('Looking for metadata for location:', locationName);
  
  // Create a mapping from location names to area codes
  const nameToCodeMap: { [key: string]: string } = {
    'Nairobi CBD': 'CBD',
    'Kibera': 'KIB',
    'Westlands': 'WES',
    'Eastleigh': 'EAS',
    'Karen': 'KAR',
    'Langata': 'LAN',
    'Kasarani': 'KAS',
    'Embakasi': 'EMB',
    'South B': 'SB',
    'South C': 'SC',
    'Parklands': 'PAR',
    'Kilimani': 'KLM',
    'Lavington': 'LAV',
    'Industrial Area': 'IND',
    'Buruburu': 'BUR',
    'Uthiru': 'UTH',
    'Dagoretti': 'DAG',
    'Kawangware': 'KAW',
    'Githurai': 'GIT',
    'Roysambu': 'ROY',
    'Zimmerman': 'ZIM',
    'Kahawa': 'KAH',
    'Muthaiga': 'MUT',
    'Gigiri': 'GIG',
    'Upper Hill': 'UPH'
  };

  // Try to find exact match first
  let areaCode: string | undefined = nameToCodeMap[locationName];
  console.log('Exact match result:', areaCode);
  
  // If no exact match, try partial matching
  if (!areaCode) {
    const mappedEntry = Object.entries(nameToCodeMap).find(([name]) => 
      locationName.toLowerCase().includes(name.toLowerCase()) || 
      name.toLowerCase().includes(locationName.toLowerCase())
    );
    areaCode = mappedEntry ? mappedEntry[1] : undefined;
    console.log('Partial match result:', areaCode, 'Entry:', mappedEntry);
  }

  if (!areaCode) {
    console.log('No area code found for:', locationName);
    return null;
  }

  const metadata = getAreaMetadata(areaCode);
  if (!metadata) {
    console.log('No metadata found for area code:', areaCode);
    return null;
  }

  console.log('Found metadata for:', areaCode);

  return {
    // Most important for quick overview
    collectionFrequency: metadata.waste.collection_frequency,
    collectionEfficiency: metadata.waste.collection_efficiency,
    accessibility: metadata.infrastructure.accessibility,
    healthRisk: metadata.environmental.health_risk_index,
    segregationPractice: metadata.socioEconomic.waste_segregation_practice,
    nextCollection: metadata.operational.next_collection_date,
    serviceProvider: metadata.operational.service_provider
  };
}
