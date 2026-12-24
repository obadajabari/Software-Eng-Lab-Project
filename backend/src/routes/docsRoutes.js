// Shows the Swagger documentation of the API.
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const openapi = require('../docs/openapi.json');

const router = express.Router();

router.get('/openapi.json', (req, res) => res.json(openapi));
router.use('/', swaggerUi.serve, swaggerUi.setup(openapi));

module.exports = router;
