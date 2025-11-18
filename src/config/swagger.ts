import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'VoiceOwl API',
      version: '1.0.0',
      description: 'API documentation for VoiceOwl application',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        Transcription: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Transcription ID',
            },
            audioUrl: {
              type: 'string',
              description: 'Audio file URL',
            },
            transcription: {
              type: 'string',
              description: 'Transcribed text',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
            },
            message: {
              type: 'string',
            },
            data: {
              type: 'object',
            },
            error: {
              type: 'string',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Transcription',
        description: 'Transcription endpoints',
      },
    ],
  },
  apis: ['./src/routes/**/*.ts', './src/server.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);

