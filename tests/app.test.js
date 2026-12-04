const request = require('supertest');
const app = require('../src/app.js');

describe('TaskForge API', () => {
  const testUser = {
    username:
`testuser_${Date.now()}`,
    password: 'testpassword123',
  };

  test('GET / returns health check message', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('TaskForge API is running');
  });

  test('POST /auth/signup creates a new user', async () => {
    const res = await request(app).post('/auth/signup').send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body.user.username).toBe(testUser.username);
  });

  test('POST /auth/signup rejects duplicate username', async () => {
    const res = await request(app).post('/auth/signup').send(testUser);
    expect(res.statusCode).toBe(409);
  });

  test('POST /auth/login succeeds with correct credentials', async () => {
    const res = await request(app).post('/auth/login').send(testUser);
    expect(res.statusCode).toBe(200);
    expect(res.body.accessToken).toBeDefined();
  });

  test('POST /auth/login fails with wrong password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ username: testUser.username, password: 'wrongpassword' });
    expect(res.statusCode).toBe(401);
  });

  test('GET /projects requires authentication', async () => {
    const res = await request(app).get('/projects');
    expect(res.statusCode).toBe(401);
  });
});
