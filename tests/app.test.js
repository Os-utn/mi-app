const assert = require('assert');
const request = require('supertest');
const app = require('../src/app');

describe('mi-app', () => {
  it('GET / responde 200 con mensaje', async () => {
    const res = await request(app).get('/');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.message, 'Hola desde mi-app');
  });

  it('GET /health responde ok', async () => {
    const res = await request(app).get('/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'ok');
  });

  it('GET /noexiste responde 404', async () => {
    const res = await request(app).get('/noexiste');
    assert.strictEqual(res.status, 404);
  });
});
