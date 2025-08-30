const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Swagger definition
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Parent Management System API',
      version: '1.0.0',
      description: 'API documentation for the Parent Management System',
      contact: {
        name: 'API Support',
        email: 'support@example.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      },
    },
    servers: [
      {
        url: '/api',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    security: [{
      bearerAuth: []
    }],
    tags: [
      {
        name: 'Auth',
        description: 'Authentication operations'
      },
      {
        name: 'Parents',
        description: 'Operations related to parents'
      },
      {
        name: 'Teachers',
        description: 'Operations related to teachers'
      },
      {
        name: 'Children',
        description: 'Operations related to children'
      },
      {
        name: 'Admins',
        description: 'Operations related to administrators'
      },
      {
        name: 'Admin Dashboard',
        description: 'Operations related to admin dashboard analytics and statistics'
      },
      {
        name: 'Classes',
        description: 'Operations related to classes'
      },
      {
        name: 'Subjects',
        description: 'Operations related to subjects'
      },
      {
        name: 'Payments',
        description: 'Operations related to payment records'
      },
      {
        name: 'Attendance',
        description: 'Operations related to attendance records'
      },
      {
        name: 'Statistics',
        description: 'Operations related to monthly statistics'
      }
    ]
  },
  apis: ['./src/routes/*.js', './src/models/*.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

module.exports = {
  swaggerSpec,
  swaggerUi
};
