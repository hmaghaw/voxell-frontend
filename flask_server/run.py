#!/usr/bin/env python3
"""
Production runner for Flask appointment API server
"""
import os
from app import app

if __name__ == '__main__':
    # Production configuration
    port = int(os.getenv('PORT', 8000))
    host = os.getenv('HOST', '0.0.0.0')
    
    print(f"Starting Elite Wellness Spa API server on {host}:{port}")
    
    # Run with production settings
    app.run(
        host=host,
        port=port,
        debug=False,
        threaded=True
    )