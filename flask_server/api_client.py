#!/usr/bin/env python3
"""
API client for external appointment management endpoints
"""
import requests
import json
import logging
from typing import Dict, List, Optional, Any

logger = logging.getLogger(__name__)

class AppointmentAPIClient:
    def __init__(self, base_url: str):
        self.base_url = base_url.rstrip('/')
        self.session = requests.Session()
        # Set headers for ngrok
        self.session.headers.update({
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'ngrok-skip-browser-warning': 'true'  # Skip ngrok browser warning
        })
    
    def get_services(self, business_id: int, language: str = "en") -> List[Dict[str, Any]]:
        """Get services for a business"""
        try:
            url = f"{self.base_url}/api/business/services"
            payload = {
                "business_id": business_id,
                "language": language
            }
            
            logger.info(f"Fetching services from {url} with payload: {payload}")
            response = self.session.post(url, json=payload, timeout=10)
            
            if response.status_code == 200:
                services = response.json()
                logger.info(f"Successfully fetched {len(services)} services")
                return services
            else:
                logger.error(f"API error {response.status_code}: {response.text}")
                return []
                
        except requests.exceptions.RequestException as e:
            logger.error(f"Request failed: {e}")
            return []
        except Exception as e:
            logger.error(f"Unexpected error: {e}")
            return []
    
    def get_businesses(self) -> List[Dict[str, Any]]:
        """Get all businesses - placeholder for future endpoint"""
        # For now, return a default business since we know business_id = 1 works
        return [
            {
                "business_id": 1,
                "name": "Elite Wellness Spa",
                "timezone": "America/New_York",
                "status": "active"
            }
        ]
    
    def get_customers(self, business_id: int) -> List[Dict[str, Any]]:
        """Get customers - placeholder for future endpoint"""
        return []
    
    def get_dashboard_metrics(self, business_id: int) -> Dict[str, str]:
        """Get dashboard metrics - calculated from services"""
        services = self.get_services(business_id)
        return {
            "appointmentsToday": "0",
            "upcomingAppointments": "0", 
            "totalCustomers": "0",
            "totalServices": str(len(services)),
            "monthlyRevenue": "0.00"
        }

# Global API client instance
api_client = AppointmentAPIClient("https://2b474c57fe64.ngrok-free.app")