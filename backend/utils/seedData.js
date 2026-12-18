/**
 * Optional database seeder for local demonstration & testing.
 * Run manually via: npm run seed
 */

const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Vulnerability = require('../models/Vulnerability');
const Incident = require('../models/Incident');
const RiskAssessment = require('../models/RiskAssessment');
const ActivityLog = require('../models/ActivityLog');
const { calculateRisk } = require('./riskCalculator');

dotenv.config();

async function seed() {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      Vulnerability.deleteMany({}),
      Incident.deleteMany({}),
      RiskAssessment.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);

    const admin = await User.create({
      name: 'Prathamesh Dhage',
      email: 'admin@securetrack.demo',
      password: 'DemoPassword123!',
      role: 'Admin',
    });

    const analyst = await User.create({
      name: 'Rajendra Dhage',
      email: 'analyst@securetrack.demo',
      password: 'DemoPassword123!',
      role: 'Security Analyst',
    });

    const vulns = await Vulnerability.create([
      {
        title: 'Unauthenticated Remote Code Execution in Image Processor',
        description: 'Outdated parser library allows arbitrary command execution via crafted metadata.',
        category: 'Dependency / Supply Chain',
        severity: 'Critical',
        affectedAsset: 'media-worker-prod-02',
        cveId: 'CVE-2024-3094',
        status: 'Open',
        dateReported: new Date('2026-11-18'),
        assignedAnalyst: analyst._id,
        createdBy: admin._id,
      },
      {
        title: 'Missing Rate Limiting on Password Reset Endpoint',
        description: 'Allows automated brute-force enumeration of recovery tokens.',
        category: 'Authentication',
        severity: 'High',
        affectedAsset: 'auth-gateway-prod',
        cveId: '',
        status: 'In Progress',
        dateReported: new Date('2026-11-28'),
        assignedAnalyst: analyst._id,
        createdBy: admin._id,
      },
      {
        title: 'Permissive CORS Policy on Internal Reporting API',
        description: 'Wildcard origin header configured on staging analytics endpoint.',
        category: 'Misconfiguration',
        severity: 'Medium',
        affectedAsset: 'reports-api-stg',
        cveId: '',
        status: 'Open',
        dateReported: new Date('2026-12-03'),
        assignedAnalyst: admin._id,
        createdBy: analyst._id,
      },
      {
        title: 'TLS 1.1 Legacy Cipher Suite Enabled',
        description: 'Deprecated TLS protocol still accepted on legacy webhook listener.',
        category: 'Cryptography',
        severity: 'Low',
        affectedAsset: 'webhook-ingress-01',
        cveId: '',
        status: 'Resolved',
        dateReported: new Date('2026-10-21'),
        assignedAnalyst: analyst._id,
        createdBy: analyst._id,
      },
    ]);

    await Incident.create([
      {
        title: 'Credential Stuffing Spike on Customer Portal',
        description: 'Over 45,000 failed login attempts observed from distributed ASN blocks.',
        category: 'Unauthorized Access',
        severity: 'High',
        reportedDate: new Date('2026-12-10'),
        assignedAnalyst: analyst._id,
        status: 'Investigating',
        resolutionNotes: 'Enabled WAF rate-limiting rule and flagged suspicious IPs.',
        createdBy: admin._id,
      },
      {
        title: 'Spear-Phishing Email Targeting Finance Team',
        description: 'Spoofed invoice link sent to three finance mailboxes.',
        category: 'Phishing',
        severity: 'Critical',
        reportedDate: new Date('2026-11-15'),
        assignedAnalyst: analyst._id,
        status: 'Resolved',
        resolutionNotes: 'Quarantined emails, revoked active OAuth sessions, notified staff.',
        resolvedAt: new Date('2026-11-16'),
        createdBy: analyst._id,
      },
      {
        title: 'Anomalous Outbound S3 Bucket Sync',
        description: 'Unexpected archival transfer triggered by misconfigured IAM role.',
        category: 'Data Breach',
        severity: 'Medium',
        reportedDate: new Date('2026-10-12'),
        assignedAnalyst: admin._id,
        status: 'Closed',
        resolutionNotes: 'Rotated IAM keys and restricted S3 bucket policy to VPC endpoint.',
        resolvedAt: new Date('2026-10-13'),
        createdBy: admin._id,
      },
    ]);

    const r1 = calculateRisk(4, 5);
    const r2 = calculateRisk(3, 3);
    await RiskAssessment.create([
      {
        title: 'Public Media Worker RCE Exposure',
        assetName: 'media-worker-prod-02',
        ...r1,
        notes: 'Requires immediate library upgrade and container network isolation.',
        relatedVulnerability: vulns[0]._id,
        assessedBy: admin._id,
      },
      {
        title: 'Staging Reports CORS Exposure',
        assetName: 'reports-api-stg',
        ...r2,
        notes: 'Low external reachability; restrict allowed origins in next release.',
        relatedVulnerability: vulns[2]._id,
        assessedBy: analyst._id,
      },
    ]);

    await ActivityLog.create([
      {
        user: admin._id,
        userName: admin.name,
        userRole: admin.role,
        action: 'USER_LOGIN',
        entityType: 'Auth',
        entityId: admin._id,
        details: `${admin.name} (Admin) signed in`,
      },
      {
        user: analyst._id,
        userName: analyst.name,
        userRole: analyst.role,
        action: 'VULNERABILITY_CREATED',
        entityType: 'Vulnerability',
        entityId: vulns[0]._id,
        details: `Created Critical vulnerability "${vulns[0].title}" on ${vulns[0].affectedAsset}`,
      },
      {
        user: analyst._id,
        userName: analyst.name,
        userRole: analyst.role,
        action: 'INCIDENT_RESOLVED',
        entityType: 'Incident',
        details: 'Resolved incident "Spear-Phishing Email Targeting Finance Team"',
      },
    ]);

    console.log('Seeded demo SecureTrack data successfully.');
    console.log('Demo Admin:   admin@securetrack.demo / DemoPassword123!');
    console.log('Demo Analyst: analyst@securetrack.demo / DemoPassword123!');
    await mongoose.connection.close();
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
}

seed();
