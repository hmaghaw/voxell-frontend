#!/usr/bin/env python3
"""
Production runner for Flask appointment API server
"""
import os
from app import app

if __name__ == '__main__':
    # Configuration - use port 5000 to match frontend expectations
    port = int(os.getenv('PORT', 5000))
    host = os.getenv('HOST', '0.0.0.0')
    
    print(f"Starting Elite Wellness Spa API server on {host}:{port}")
    
    # Run with production settings
    app.run(
        host=host,
        port=port,
        debug=False,
        threaded=True
    )