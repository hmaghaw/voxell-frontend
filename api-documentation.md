# Calendar API Documentation

## Endpoint
`GET https://coffeehome.ca/api/appointments/search`

## Request Parameters

### Required Parameters:
- `startDate` (string): Start date in YYYY-MM-DD format
- `endDate` (string): End date in YYYY-MM-DD format  
- `businessId` (string): Business identifier

### Optional Parameters:
- `viewType` (string): "day" | "week" | "month"
- `status` (string): Filter by appointment status
- `serviceId` (string): Filter by specific service

## Example Requests by View Type

### Daily View
```
GET /api/appointments/search?startDate=2025-07-15&endDate=2025-07-15&businessId=1&viewType=day
```

### Weekly View  
```
GET /api/appointments/search?startDate=2025-07-14&endDate=2025-07-20&businessId=1&viewType=week
```

### Monthly View
```
GET /api/appointments/search?startDate=2025-07-01&endDate=2025-07-31&businessId=1&viewType=month
```

## Expected Response Format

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
      "callTranscript": "Customer: Hi, I'd like to book...",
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
    "totalCount": 7,
    "dateRange": {
      "start": "2025-07-15",
      "end": "2025-07-21"
    },
    "viewType": "week",
    "businessId": "1"
  }
}
```

## Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "INVALID_DATE_RANGE",
    "message": "Start date cannot be after end date",
    "details": {
      "startDate": "2025-07-15",
      "endDate": "2025-07-10"
    }
  }
}
```

## Calendar Navigation Logic

### When User Clicks "Next":
- **Daily**: Add 1 day to current date
- **Weekly**: Add 7 days to start date  
- **Monthly**: Move to next month

### When User Clicks "Previous":
- **Daily**: Subtract 1 day from current date
- **Weekly**: Subtract 7 days from start date
- **Monthly**: Move to previous month

## Performance Considerations

1. **Caching**: Consider caching responses for 5-10 minutes
2. **Pagination**: For large datasets, implement pagination
3. **Rate Limiting**: Implement rate limiting to prevent abuse
4. **Compression**: Use gzip compression for large responses

## Sample Test Data

For testing your API, here are realistic appointments:

```json
[
  {
    "appointmentId": 23,
    "startTime": "2025-07-15T13:00:00.000Z",
    "endTime": "2025-07-15T14:30:00.000Z", 
    "status": "scheduled",
    "customer": {
      "firstName": "Sarah",
      "lastName": "Johnson",
      "customerPhone": "+1234567890"
    },
    "service": {
      "name": "Facial Treatment",
      "price": "85.00",
      "durationMinutes": 90
    }
  },
  {
    "appointmentId": 24,
    "startTime": "2025-07-16T17:00:00.000Z",
    "endTime": "2025-07-16T18:30:00.000Z",
    "status": "confirmed", 
    "customer": {
      "firstName": "Michael",
      "lastName": "Brown",
      "customerPhone": "+1234567891"
    },
    "service": {
      "name": "Deep Tissue Massage",
      "price": "120.00",
      "durationMinutes": 60
    }
  }
]
```