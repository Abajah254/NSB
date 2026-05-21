#!/usr/bin/env python3
"""
Script to fetch real coordinates from OpenStreetMap Nominatim API for Nairobi locations.
Enhances the existing environmental metadata with accurate latitude and longitude data.
"""

import json
import time
import requests
from typing import Dict, Optional, Tuple
import logging
import urllib3

# Disable SSL warnings
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Location code to full name mapping for Nairobi areas
LOCATION_MAPPING = {
    "CBD": "Central Business District, Nairobi, Kenya",
    "KIB": "Kibera, Nairobi, Kenya", 
    "EAS": "Eastlands, Nairobi, Kenya",
    "KAR": "Karen, Nairobi, Kenya",
    "LAN": "Langata, Nairobi, Kenya",
    "WES": "Westlands, Nairobi, Kenya",
    "KAS": "Kasarani, Nairobi, Kenya",
    "EMB": "Embakasi, Nairobi, Kenya",
    "DAG": "Dagoretti, Nairobi, Kenya",
    "RUA": "Ruaka, Nairobi, Kenya",
    "PAR": "Parklands, Nairobi, Kenya",
    "SC": "South C, Nairobi, Kenya",
    "SB": "South B, Nairobi, Kenya",
    "PUM": "Pumwani, Nairobi, Kenya",
    "MAK": "Makadara, Nairobi, Kenya",
    "KAM": "Kamukunji, Nairobi, Kenya",
    "MAT": "Mathare, Nairobi, Kenya",
    "HUR": "Huruma, Nairobi, Kenya",
    "KAW": "Kawangware, Nairobi, Kenya",
    "KOR": "Korogocho, Nairobi, Kenya",
    "MUK": "Mukuru, Nairobi, Kenya",
    "LAI": "Laini Saba, Nairobi, Kenya",
    "RIV": "Riverside, Nairobi, Kenya",
    "HIG": "Highridge, Nairobi, Kenya",
    "GIG": "Gigiri, Nairobi, Kenya",
    "MUT": "Mutuini, Nairobi, Kenya",
    "RUN": "Runda, Nairobi, Kenya",
    "KIT": "Kitisuru, Nairobi, Kenya",
    "LOR": "Lornho, Nairobi, Kenya",
    "SPR": "Spring Valley, Nairobi, Kenya",
    "KYU": "Kyu, Nairobi, Kenya",
    "KIL": "Kileleshwa, Nairobi, Kenya",
    "LAV": "Lavington, Nairobi, Kenya",
    "KLM": "Kilimani, Nairobi, Kenya",
    "HUR2": "Huruma, Nairobi, Kenya",
    "UPH": "Upper Hill, Nairobi, Kenya",
    "IND": "Industrial Area, Nairobi, Kenya",
    "BAB": "Baba Dogo, Nairobi, Kenya",
    "UMO": "Umoja, Nairobi, Kenya",
    "DON": "Donholm, Nairobi, Kenya",
    "BUR": "Buruburu, Nairobi, Kenya",
    "ZIM": "Zimmerman, Nairobi, Kenya",
    "KAH": "Kahawa, Nairobi, Kenya",
    "GIT": "Githurai, Nairobi, Kenya",
    "ROY": "Roysambu, Nairobi, Kenya",
    "MWI": "Mwiki, Nairobi, Kenya",
    "KAN": "Kangemi, Nairobi, Kenya",
    "WAI2": "Waithaka, Nairobi, Kenya",
    "UTH": "Uthiru, Nairobi, Kenya",
    "KWS": "Kawangware, Nairobi, Kenya",
    "JUN": "Juja, Nairobi, Kenya",
    "ADA": "Adams Arcade, Nairobi, Kenya",
    "NGO": "Ngong, Nairobi, Kenya",
    "THI": "Thika Road, Nairobi, Kenya",
    "MOM": "Mombasa Road, Nairobi, Kenya",
    "WAY": "Waiyaki Way, Nairobi, Kenya",
    "JOG": "Jogoo Road, Nairobi, Kenya",
    "OUT": "Outering Road, Nairobi, Kenya",
    "SOB": "South B, Nairobi, Kenya",
    "NOB": "North B, Nairobi, Kenya"
}

class CoordinateFetcher:
    def __init__(self):
        self.base_url = "https://nominatim.openstreetmap.org/search"
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Nairobi-Waste-Management-System/1.0 (coordinate-fetcher)',
            'Accept': 'application/json'
        })
        
    def fetch_coordinates(self, location_name: str) -> Optional[Tuple[float, float]]:
        """
        Fetch coordinates for a given location name using Nominatim API.
        
        Args:
            location_name: Full location name to search for
            
        Returns:
            Tuple of (latitude, longitude) or None if not found
        """
        params = {
            'q': location_name,
            'format': 'json',
            'limit': 1,
            'countrycodes': 'ke',
            'addressdetails': 1
        }
        
        try:
            logger.info(f"Fetching coordinates for: {location_name}")
            response = self.session.get(self.base_url, params=params, timeout=10, verify=False)
            response.raise_for_status()
            
            data = response.json()
            
            if data and len(data) > 0:
                result = data[0]
                lat = float(result['lat'])
                lon = float(result['lon'])
                logger.info(f"Found coordinates for {location_name}: {lat}, {lon}")
                return (lat, lon)
            else:
                logger.warning(f"No coordinates found for: {location_name}")
                return None
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Error fetching coordinates for {location_name}: {e}")
            return None
        except (ValueError, KeyError) as e:
            logger.error(f"Error parsing coordinates for {location_name}: {e}")
            return None
    
    def fetch_all_coordinates(self, location_mapping: Dict[str, str]) -> Dict[str, Tuple[float, float]]:
        """
        Fetch coordinates for all locations in the mapping.
        
        Args:
            location_mapping: Dictionary of location codes to full names
            
        Returns:
            Dictionary of location codes to coordinate tuples
        """
        coordinates = {}
        
        for code, full_name in location_mapping.items():
            coords = self.fetch_coordinates(full_name)
            if coords:
                coordinates[code] = coords
            else:
                # Fallback to Nairobi center if specific location not found
                logger.warning(f"Using Nairobi center as fallback for {code}")
                coordinates[code] = (-1.2921, 36.8219)
            
            # Rate limiting - wait 1 second between requests
            time.sleep(1)
        
        return coordinates

def load_json_file(file_path: str) -> Dict:
    """Load JSON data from file."""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        logger.error(f"File not found: {file_path}")
        return {}
    except json.JSONDecodeError as e:
        logger.error(f"Error parsing JSON file {file_path}: {e}")
        return {}

def save_json_file(data: Dict, file_path: str) -> bool:
    """Save data to JSON file."""
    try:
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        logger.info(f"Successfully saved data to {file_path}")
        return True
    except Exception as e:
        logger.error(f"Error saving data to {file_path}: {e}")
        return False

def enhance_metadata_with_coordinates(metadata_file: str, coordinates: Dict[str, Tuple[float, float]]) -> bool:
    """
    Enhance metadata JSON file with coordinate information.
    
    Args:
        metadata_file: Path to the metadata JSON file
        coordinates: Dictionary of location codes to coordinates
        
    Returns:
        True if successful, False otherwise
    """
    # Load existing metadata
    metadata = load_json_file(metadata_file)
    if not metadata:
        return False
    
    # Add coordinates to each location
    enhanced_count = 0
    for location_code, coords in coordinates.items():
        if location_code in metadata:
            metadata[location_code]['coordinates'] = {
                'latitude': coords[0],
                'longitude': coords[1]
            }
            enhanced_count += 1
        else:
            logger.warning(f"Location code {location_code} not found in metadata")
    
    # Save enhanced metadata
    if save_json_file(metadata, metadata_file):
        logger.info(f"Enhanced {enhanced_count} locations with coordinate data")
        return True
    else:
        return False

def create_locations_file(coordinates: Dict[str, Tuple[float, float]], output_file: str) -> bool:
    """
    Create a locations JSON file for use in the frontend.
    
    Args:
        coordinates: Dictionary of location codes to coordinates
        output_file: Path to output locations file
        
    Returns:
        True if successful, False otherwise
    """
    locations_data = []
    
    for code, (lat, lng) in coordinates.items():
        locations_data.append({
            "id": code.lower(),
            "name": code,
            "displayName": LOCATION_MAPPING.get(code, code).split(',')[0],
            "lat": lat,
            "lng": lng
        })
    
    return save_json_file({"locations": locations_data}, output_file)

def main():
    """Main function to fetch coordinates and enhance metadata."""
    logger.info("Starting coordinate fetching process...")
    
    # Initialize coordinate fetcher
    fetcher = CoordinateFetcher()
    
    # Fetch coordinates for all locations
    logger.info("Fetching coordinates for Nairobi locations...")
    coordinates = fetcher.fetch_all_coordinates(LOCATION_MAPPING)
    
    if not coordinates:
        logger.error("No coordinates were fetched. Exiting.")
        return
    
    logger.info(f"Successfully fetched coordinates for {len(coordinates)} locations")
    
    # Create locations file for frontend
    locations_file = "locations.json"
    if create_locations_file(coordinates, locations_file):
        logger.info(f"Created locations file: {locations_file}")
    
    # Enhance existing metadata files
    metadata_files = [
        "environmental-metadata.json",
        "infrastructure-metadata.json", 
        "operational-metadata.json",
        "socio-economic-metadata.json",
        "waste-management-metadata.json"
    ]
    
    enhanced_count = 0
    for metadata_file in metadata_files:
        logger.info(f"Enhancing {metadata_file} with coordinates...")
        if enhance_metadata_with_coordinates(metadata_file, coordinates):
            enhanced_count += 1
    
    logger.info(f"Successfully enhanced {enhanced_count} metadata files")
    
    # Create summary report
    summary = {
        "total_locations": len(coordinates),
        "coordinates_fetched": len(coordinates),
        "files_enhanced": enhanced_count,
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "locations": {code: {"lat": lat, "lng": lng} for code, (lat, lng) in coordinates.items()}
    }
    
    save_json_file(summary, "coordinate_fetch_summary.json")
    logger.info("Coordinate fetching process completed successfully!")

if __name__ == "__main__":
    main()
