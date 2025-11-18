# VoiceOwl API Server

A Node.js Express server with TypeScript, MongoDB, and Swagger documentation.

## Features

- Express.js with TypeScript
- MongoDB connection with Mongoose
- Service-Controller architecture
- API versioning (v1)
- Swagger/OpenAPI documentation
- TypeScript types and interfaces
- Error handling middleware
- CORS middleware

## Project Structure

```
src/
├── config/          # Configuration files (database, swagger)
├── controllers/     # Request handlers
├── middleware/      # Custom middleware
├── models/          # Mongoose models
├── routes/          # API routes with versioning
│   └── v1/          # API version 1 routes
├── services/        # Business logic
├── types/           # TypeScript type definitions
└── server.ts        # Application entry point
```

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/voiceowl
MONGODB_TEST_URI=mongodb://localhost:27017/voiceowl_test
API_VERSION=v1

# Azure Speech-to-Text (optional)
AZURE_SPEECH_KEY=your_azure_speech_key
AZURE_SPEECH_REGION=your_azure_region
```

3. Make sure MongoDB is running on your system.

## Running the Application

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm run build
npm start
```

## API Documentation

Once the server is running, access the Swagger documentation at:

```
http://localhost:3000/api-docs
```

## API Endpoints

### Transcription (v1)
- `GET /api/v1/transcription/recent` - Get transcriptions from the last 30 days
- `POST /api/v1/transcription` - Create a new transcription
- `POST /api/v1/transcription/azure-transcription` - Create transcription using Azure Speech-to-Text

### WebSocket Streaming
- `ws://localhost:3000/ws/transcription` - Real-time voice streaming transcription

### Azure Transcription Example

```bash
curl -X POST http://localhost:3000/api/v1/transcription/azure-transcription \
  -H "Content-Type: application/json" \
  -d '{
    "audioUrl": "https://example.com/sample.mp3",
    "language": "en-US"
  }'
```

**Supported Languages:** en-US, fr-FR, es-ES, de-DE, etc. (default: en-US)

**Note:** If Azure credentials are not provided, the service will use a mock transcription.

### WebSocket Streaming Example

Connect to the WebSocket endpoint and send audio chunks:

```javascript
const ws = new WebSocket('ws://localhost:3000/ws/transcription');

ws.onopen = () => {
  console.log('Connected to WebSocket');
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'partial') {
    console.log('Partial transcription:', data.text);
  }
};

// Send audio chunks
ws.send(JSON.stringify({
  type: 'audio_chunk',
  chunk: 'base64_encoded_audio_data'
}));
```

The server responds with partial transcription events:
```json
{
  "type": "partial",
  "text": "Hello world, this is a test",
  "sessionId": "session_1234567890_1",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

Session metadata is automatically stored in MongoDB.

## MongoDB Indexing

### Index for GET /transcriptions Query

For the `GET /transcriptions` endpoint that fetches transcriptions from the last 30 days, we use a **compound index on `createdAt`** field.

**Index Added:**
```javascript
TranscriptionSchema.index({ createdAt: -1 });
```

**Why this index is essential for 100M+ records:**

1. **Query Pattern**: The endpoint queries `{ createdAt: { $gte: thirtyDaysAgo } }` and sorts by `createdAt: -1` (descending).

2. **Without Index**: MongoDB would perform a full collection scan (O(n)), checking every document to find matches. With 100M+ records, this could take minutes.

3. **With Index**: 
   - The index on `createdAt` (descending) allows MongoDB to:
     - Quickly locate the date range using the index (O(log n))
     - Efficiently sort results since the index is already ordered
     - Use index-only queries when possible
   - Query time reduces from minutes to milliseconds

4. **Index Type**: A descending index (`-1`) is optimal because:
   - The query filters by date range (`$gte`)
   - Results are sorted descending (newest first)
   - MongoDB can traverse the index in order, avoiding an in-memory sort


## Scalability & System Design

To handle **10k+ concurrent requests**, the service would need the following architectural changes:

### 1. **Message Queues for Asynchronous Processing**
- Implement a job queue (e.g., Redis Bull, RabbitMQ, AWS SQS) to decouple transcription requests from processing
- API endpoints return immediately with a job ID, while transcription workers(with the worker module) process audio files asynchronously
- Prevents request timeouts and allows horizontal scaling of worker processes
- Enables retry mechanisms and priority queues for urgent transcriptions

### 2. **Caching Layer**
- Add Redis cache for frequently accessed transcriptions (cache by `audioUrl` hash or transcription ID)
- Cache GET `/transcriptions` results with TTL based on query parameters
- Reduces database load for read-heavy workloads
- Implement cache invalidation(cache eviction policy) strategies when new transcriptions are created

### 3. **Containerization & Autoscaling**
- Containerize the application with Docker and deploy on Kubernetes or cloud platforms (AWS ECS, Google Cloud Run)
- Implement horizontal pod autoscaling based on CPU/memory metrics and request queue depth
- Use load balancers (AWS ALB, Nginx) to distribute traffic across multiple instances
- Scale worker processes independently from API servers based on queue length

**Additional Considerations:**
- Database connection pooling and read replicas for MongoDB
- Rate limiting and request throttling to prevent abuse
- Monitoring and alerting (Prometheus, Grafana) for system health

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run lint` - Run ESLint

## Technologies Used

- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **Swagger** - API documentation
- **CORS** - Cross-origin resource sharing

## License

ISC

