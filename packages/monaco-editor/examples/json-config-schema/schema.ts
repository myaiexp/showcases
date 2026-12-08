// The JSON Schema the config file is checked against, written inline
export const SCHEMA = {
  type: 'object',
  description: 'Settings for a small web server',
  required: ['name', 'port'],
  additionalProperties: false,
  properties: {
    name: { type: 'string', description: 'The service name shown in logs' },
    port: { type: 'integer', minimum: 1024, maximum: 65535, description: 'Port to listen on (1024–65535)' },
    mode: { enum: ['development', 'staging', 'production'], description: 'Which settings profile to use' },
    cors: { type: 'boolean', default: false, description: 'Allow requests from other origins' },
    routes: {
      type: 'array',
      description: 'Paths the server answers',
      items: {
        type: 'object',
        required: ['path'],
        properties: {
          path: { type: 'string', pattern: '^/', description: 'Must start with /' },
          cache: { type: 'integer', description: 'Seconds to cache the response' },
        },
      },
    },
  },
};

export const START = `{
  "name": "showcase-api",
  "port": 80,
  "mode": "staging",
  "routes": [
    { "path": "/health", "cache": 0 },
    { "path": "items" }
  ]
}
`;
