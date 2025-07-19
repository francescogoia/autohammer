# German Postal Code Radius Filtering API

This API provides functionality for filtering car listings by German postal codes with radius search using the Geonames API.

## Environment Setup

Add the following environment variable to your `.env` file:

```bash
GEONAMES_USERNAME=your_geonames_username
```

**Note:** You can get a free Geonames username by registering at [geonames.org](http://www.geonames.org/login). The free account provides 30,000 credits per day.

## API Endpoints

### 1. Get Nearby Postal Codes

**POST** `/api/geocode/postal-codes/nearby`

Fetch all postal codes within a specified radius of a given German postal code.

#### Request Body
```json
{
  "postalCode": "85748",
  "radius": 15
}
```

#### Validation Rules
- `postalCode`: Must be a 5-digit German postal code (01001-99998)
- `radius`: Must be between 1 and 30 kilometers (inclusive)

#### Response
```json
{
  "success": true,
  "postalCode": "85748",
  "radius": 15,
  "postalCodes": [
    "80331", "80333", "80335", "85748", "85774", "85777"
  ],
  "count": 6
}
```

#### Error Response
```json
{
  "success": false,
  "message": "Invalid radius. Must be between 1 and 30 kilometers"
}
```

### 2. Filter Car Listings by Postal Code Radius

**GET** `/api/listings/cards?postalCode=85748&radius=15`

Filter car listings within a radius of a postal code. This endpoint automatically fetches nearby postal codes and filters listings accordingly.

#### Query Parameters
- `postalCode`: 5-digit German postal code
- `radius`: Radius in kilometers (1-30)
- All other existing filtering parameters (make, model, minYear, etc.) still work

#### Example Requests
```bash
# Basic radius filtering
GET /api/listings/cards?postalCode=85748&radius=20

# Combined with other filters
GET /api/listings/cards?postalCode=85748&radius=15&make=BMW&minYear=2018&sortBy=price_low_to_high

# With pagination
GET /api/listings/cards?postalCode=85748&radius=10&page=1&limit=12
```

### 3. Filter by Direct Postal Code List

**GET** `/api/listings/cards?postalCodes=85748,80331,80333`

Filter listings by providing a comma-separated list of postal codes directly.

#### Query Parameters
- `postalCodes`: Comma-separated list of postal codes

### 4. Validate Postal Code

**POST** `/api/geocode/postal-codes/validate`

Validate and get information about a German postal code.

#### Request Body
```json
{
  "postalCode": "85748"
}
```

#### Response
```json
{
  "success": true,
  "postalCode": "85748",
  "isValid": true,
  "formatted": "85748",
  "region": "Bayern, Baden-Württemberg"
}
```

### 5. Get Postal Code Details

**GET** `/api/geocode/postal-codes/85748`

Get detailed information including coordinates for a specific postal code.

#### Response
```json
{
  "success": true,
  "postalCode": "85748",
  "placeName": "Garching bei München",
  "latitude": 48.248962,
  "longitude": 11.651006,
  "adminName1": "Bayern",
  "adminName2": "Upper Bavaria",
  "adminName3": "Landkreis München"
}
```

### 6. Cache Management

#### Get Cache Statistics
**GET** `/api/geocode/cache/stats`

```json
{
  "success": true,
  "cache": {
    "memoryCache": {
      "totalEntries": 15,
      "validEntries": 12,
      "expiredEntries": 3
    },
    "persistentCache": {
      "totalEntries": 45,
      "validEntries": 40,
      "expiredEntries": 5,
      "totalRequests": 120,
      "hitRate": "62.5"
    },
    "combined": {
      "totalEntries": 60,
      "validEntries": 52
    }
  }
}
```

#### Clear Cache
**POST** `/api/geocode/cache/clear`

```json
{
  "success": true,
  "message": "Cache cleared successfully"
}
```

## Implementation Details

### Caching Strategy
The system uses a two-tier caching approach:

1. **Memory Cache**: Fast in-memory cache with 24-hour expiry
2. **Persistent Cache**: MongoDB collection with 30-day TTL for long-term storage

### Rate Limiting
- Geonames API has a rate limit of 30,000 requests per day for free accounts
- The system implements intelligent caching to minimize API calls
- Cache hit rates are tracked for monitoring

### Error Handling
- Invalid postal codes return 400 Bad Request
- Radius outside 1-30 km range returns 400 Bad Request
- Geonames API failures are handled gracefully with descriptive error messages
- Cache failures fall back to API calls

### Performance Considerations
- Postal code validation is done locally without API calls
- Aggressive caching reduces API dependency
- Memory cache provides sub-millisecond response times for frequently accessed data
- Database indexes optimize cache lookups

## Integration Examples

### Frontend Integration
```javascript
// Get nearby postal codes
const getNearbyPostalCodes = async (postalCode, radius) => {
  const response = await fetch('/api/geocode/postal-codes/nearby', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ postalCode, radius })
  });
  return response.json();
};

// Filter listings by radius
const getListingsNearby = async (postalCode, radius, filters = {}) => {
  const params = new URLSearchParams({
    postalCode,
    radius: radius.toString(),
    ...filters
  });
  
  const response = await fetch(`/api/listings/cards?${params}`);
  return response.json();
};
```

### Error Handling
```javascript
try {
  const result = await getNearbyPostalCodes('85748', 15);
  if (result.success) {
    console.log(`Found ${result.count} postal codes`);
  }
} catch (error) {
  console.error('Failed to fetch postal codes:', error.message);
}
```

## Testing

You can test the endpoints using curl:

```bash
# Test postal code validation
curl -X POST http://localhost:5001/api/geocode/postal-codes/validate \
  -H "Content-Type: application/json" \
  -d '{"postalCode": "85748"}'

# Test nearby postal codes
curl -X POST http://localhost:5001/api/geocode/postal-codes/nearby \
  -H "Content-Type: application/json" \
  -d '{"postalCode": "85748", "radius": 15}'

# Test filtering listings
curl "http://localhost:5001/api/listings/cards?postalCode=85748&radius=20"
```