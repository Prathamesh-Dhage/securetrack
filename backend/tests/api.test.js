const request = require('supertest');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_for_jest_suite';

const app = require('../server');
const connectDB = require('../config/db');
const User = require('../models/User');
const Vulnerability = require('../models/Vulnerability');
const Incident = require('../models/Incident');
const RiskAssessment = require('../models/RiskAssessment');
const ActivityLog = require('../models/ActivityLog');
const generateToken = require('../utils/generateToken');
const { errorHandler } = require('../middleware/errorMiddleware');

const TEST_MONGO_URI =
  process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/securetrack_test';

describe('SecureTrack REST API Integration Tests', () => {
  let adminToken;
  let analystToken;

  beforeAll(async () => {
    await connectDB(TEST_MONGO_URI);
  }, 15000);

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Vulnerability.deleteMany({}),
      Incident.deleteMany({}),
      RiskAssessment.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@securetrack.test',
      password: 'Password123',
      role: 'Admin',
    });
    adminToken = generateToken(admin);

    const analystRes = await request(app).post('/api/auth/register').send({
      name: 'Analyst User',
      email: 'analyst@securetrack.test',
      password: 'Password123',
      role: 'Security Analyst',
    });
    analystToken = analystRes.body.token;
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.connection.close();
    }
  }, 15000);

  test('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('Authentication: login works and protected routes reject missing tokens', async () => {
    const unauthRes = await request(app).get('/api/vulnerabilities');
    expect(unauthRes.statusCode).toBe(401);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'analyst@securetrack.test',
      password: 'Password123',
    });
    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.token).toBeTruthy();

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(meRes.statusCode).toBe(200);
    expect(meRes.body.user.email).toBe('analyst@securetrack.test');
  });

  test('Registration ignores a requested Admin role and rejects duplicate emails', async () => {
    const registration = {
      name: 'New User',
      email: 'new-user@securetrack.test',
      password: 'Password123',
    };

    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ ...registration, role: 'Admin' });

    expect(registerRes.statusCode).toBe(201);
    expect(registerRes.body.user.role).toBe('Security Analyst');
    const registeredUser = await User.findById(registerRes.body.user._id);
    expect(registeredUser.role).toBe('Security Analyst');

    const duplicateRes = await request(app)
      .post('/api/auth/register')
      .send(registration);
    expect(duplicateRes.statusCode).toBe(409);
  });

  test('Unexpected production errors return a generic message and are logged', () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const loggedError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const res = {
      statusCode: 200,
      status: jest.fn(function setStatus(statusCode) {
        this.statusCode = statusCode;
        return this;
      }),
      json: jest.fn(),
    };
    const error = new Error('Sensitive database details');

    try {
      process.env.NODE_ENV = 'production';
      errorHandler(error, {}, res, jest.fn());
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: 'Internal Server Error' });
      expect(loggedError).toHaveBeenCalledWith(error);
    } finally {
      process.env.NODE_ENV = originalNodeEnv;
      loggedError.mockRestore();
    }
  });

  test('Vulnerability CRUD, filtering, and RBAC delete enforcement', async () => {
    const createRes = await request(app)
      .post('/api/vulnerabilities')
      .set('Authorization', `Bearer ${analystToken}`)
      .send({
        title: 'SQL Injection in Login',
        description: 'Unsanitized query parameter in auth handler.',
        category: 'Injection',
        severity: 'Critical',
        affectedAsset: 'auth-api-01',
        cveId: 'CVE-2024-9999',
      });

    expect(createRes.statusCode).toBe(201);
    const vulnId = createRes.body.vulnerability._id;

    const listRes = await request(app)
      .get('/api/vulnerabilities?severity=Critical&search=SQL')
      .set('Authorization', `Bearer ${analystToken}`);
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.vulnerabilities).toHaveLength(1);

    const updateRes = await request(app)
      .put(`/api/vulnerabilities/${vulnId}`)
      .set('Authorization', `Bearer ${analystToken}`)
      .send({ status: 'Resolved' });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.vulnerability.status).toBe('Resolved');

    // Security Analyst cannot delete (403)
    const analystDeleteRes = await request(app)
      .delete(`/api/vulnerabilities/${vulnId}`)
      .set('Authorization', `Bearer ${analystToken}`);
    expect(analystDeleteRes.statusCode).toBe(403);

    // Admin can delete (200)
    const adminDeleteRes = await request(app)
      .delete(`/api/vulnerabilities/${vulnId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDeleteRes.statusCode).toBe(200);
  });

  test('Incidents, Risk Assessments, Dashboard Summary, and Activity Logs integrate with MongoDB', async () => {
    const incRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${analystToken}`)
      .send({
        title: 'Phishing Campaign Detected',
        description: 'Targeted credential harvesting emails reported by staff.',
        category: 'Phishing',
        severity: 'High',
      });
    expect(incRes.statusCode).toBe(201);
    const incidentId = incRes.body.incident._id;

    const resolveRes = await request(app)
      .put(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${analystToken}`)
      .send({
        status: 'Resolved',
        resolutionNotes: 'Blocked sender domain and reset affected passwords.',
      });
    expect(resolveRes.statusCode).toBe(200);
    expect(resolveRes.body.incident.resolvedAt).toBeTruthy();

    const riskRes = await request(app)
      .post('/api/risks')
      .set('Authorization', `Bearer ${analystToken}`)
      .send({
        title: 'Legacy VPN Gateway Exposure',
        assetName: 'vpn-edge-01',
        likelihood: 4,
        impact: 5,
      });
    expect(riskRes.statusCode).toBe(201);
    expect(riskRes.body.assessment.riskScore).toBe(20);
    expect(riskRes.body.assessment.riskLevel).toBe('Critical');

    const summaryRes = await request(app)
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${analystToken}`);
    expect(summaryRes.statusCode).toBe(200);
    expect(summaryRes.body.stats.resolvedIncidents).toBe(1);
    expect(summaryRes.body.stats.overallRiskScore).toBe(20);

    const logsRes = await request(app)
      .get('/api/activity-logs')
      .set('Authorization', `Bearer ${analystToken}`);
    expect(logsRes.statusCode).toBe(200);
    expect(logsRes.body.logs.some((l) => l.action === 'INCIDENT_RESOLVED')).toBe(true);
  });
});
