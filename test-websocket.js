const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:3000/ws/transcription');

ws.on('open', () => {
  console.log('Connected to WebSocket server');
  
  // Send a test audio chunk
  setTimeout(() => {
    sendAudioChunk();
  }, 1000);
});

ws.on('message', (data) => {
  const message = JSON.parse(data.toString());
  console.log('Received:', JSON.stringify(message, null, 2));
  
  // Send more chunks to see progression
  if (message.type === 'partial') {
    setTimeout(() => {
      sendAudioChunk();
    }, 2000);
  }
});

ws.on('error', (error) => {
  console.error('WebSocket error:', error);
});

ws.on('close', () => {
  console.log('WebSocket connection closed');
  process.exit(0);
});

function sendAudioChunk() {
  const message = {
    type: 'audio_chunk',
    chunk: `mock_audio_chunk_${Date.now()}`,
  };
  
  console.log('Sending:', JSON.stringify(message, null, 2));
  ws.send(JSON.stringify(message));
}

// Send chunks every 2 seconds for 10 seconds
let chunkCount = 0;
const interval = setInterval(() => {
  chunkCount++;
  sendAudioChunk();
  
  if (chunkCount >= 5) {
    clearInterval(interval);
    setTimeout(() => {
      ws.close();
    }, 2000);
  }
}, 2000);

