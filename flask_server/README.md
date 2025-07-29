# Flask Appointment API Server

A Python Flask backend for the Elite Wellness Spa appointment management system.

## Features

- **Appointment Search API**: `/api/appointments/search`
- **Health Check**: `/api/health`
- **Demo Data**: `/api/appointments/demo`
- **CORS Support**: Enabled for frontend integration
- **PostgreSQL Integration**: Direct database queries
- **Error Handling**: Comprehensive error responses
- **Date Validation**: Proper date range validation

## API Endpoints

### GET /api/appointments/search

Search appointments by date range and filters.

**Query Parameters:**
- `startDate` (required): Start date in YYYY-MM-DD format
- `endDate` (required): End date in YYYY-MM-DD format
- `businessId` (optional): Business ID (defaults to "1")
- `viewType` (optional): Calendar view type (day/week/month)
- `status` (optional): Filter by appointment status
- `serviceId` (optional): Filter by service ID

**Example Request:**
```
GET /api/appointments/search?startDate=2025-07-15&endDate=2025-07-21&businessId=1&viewType=week
```

**Response Format:**
```json
{
  "success": true,
  "data": [
    {
      "appointmentId": 23,
      "startTime": "2025-07-15T13:00:00.000Z",
      "endTime": "2025-07-15T14:30:00.000Z",
      "status": "scheduled",
      "notes": "First time client",
      "callTranscript": "Customer conversation...",
      "customer": {
        "customerId": 15,
        "firstName": "Sarah",
        "lastName": "Johnson",
        "customerPhone": "+1234567890",
        "email": "sarah@example.com"
      },
      "service": {
        "serviceId": 5,
        "name": "Facial Treatment",
        "description": "Rejuvenating facial treatment",
        "price": "85.00",
        "durationMinutes": 90
      }
    }
  ],
  "metadata": {
    "totalCount": 1,
    "dateRange": {
      "start": "2025-07-15",
      "end": "2025-07-21"
    },
    "viewType": "week",
    "businessId": "1"
  }
}
```

### GET /api/health

Health check endpoint to verify server and database status.

### GET /api/appointments/demo

Returns sample appointment data for testing purposes.

## Setup Instructions

### 1. Install Dependencies
```bash
cd flask_server
pip install -r requirements.txt
```

### 2. Environment Variables
Set these environment variables:
```bash
export PGHOST=your_postgres_host
export PGDATABASE=your_database_name
export PGUSER=your_username
export PGPASSWORD=your_password
export PGPORT=5432
export PORT=8000
export FLASK_ENV=development
```

### 3. Run Development Server
```bash
python app.py
```

### 4. Run Production Server
```bash
python run.py
```

## Database Schema

The API expects these PostgreSQL tables:
- `appointment`: Appointment records with start_time, end_time, status, etc.
- `customer`: Customer information
- `service`: Service details

## Status Codes

- `200`: Success
- `400`: Bad Request (invalid parameters)
- `500`: Internal Server Error

## Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": {}
  }
}
```

## Testing

Test the API endpoints:

```bash
# Health check
curl http://localhost:8000/api/health

# Demo data
curl http://localhost:8000/api/appointments/demo

# Search appointments
curl "http://localhost:8000/api/appointments/search?startDate=2025-07-15&endDate=2025-07-21&businessId=1"
```