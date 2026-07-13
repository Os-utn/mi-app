const express = require('express');

const app = express();

app.get('/', (req, res) => {
  res.json({
    message: 'Hola desde mi-app',
    version: process.env.APP_VERSION || '1.0.0',
    commit: process.env.COMMIT_SHA || 'dev'
  });
});

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

console.log(`App version: ${process.env.APP_VERSION || '1.0.0'}`);

module.exports = app;
