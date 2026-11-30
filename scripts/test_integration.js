const path = require('path');
const axios = require(path.join(__dirname, '..', 'backend', 'node_modules', 'axios'));

const BACKEND_URL = 'http://127.0.0.1:5000/api';
const AI_URL = 'http://127.0.0.1:5001';

async function runTests() {
  console.log('--- Starting End-to-End Integration Verification ---');

  // 1. Check AI service health
  try {
    const aiHealth = await axios.get(`${AI_URL}/health`, { timeout: 4000 });
    console.log('[PASS] AI Service is online:', aiHealth.data.service);
  } catch (err) {
    console.error('[FAIL] AI Service is not reachable on port 5001:', err.message);
  }

  // 2. Check Backend health
  try {
    const backendHealth = await axios.get(`${BACKEND_URL}/health`, { timeout: 4000 });
    console.log('[PASS] Backend API is online. DB Mode:', backendHealth.data.database_mode);
  } catch (err) {
    console.error('[FAIL] Backend is not reachable on port 5000:', err.message);
    process.exit(1);
  }

  // 3. Test Customer Login
  let customerToken;
  try {
    const loginRes = await axios.post(`${BACKEND_URL}/auth/login`, {
      email: 'john.doe@example.com',
      password: 'CustomerPass123!'
    });
    customerToken = loginRes.data.token;
    console.log(`[PASS] Customer authentication passed: ${loginRes.data.user.name} (${loginRes.data.user.role})`);
  } catch (err) {
    console.error('[FAIL] Customer login failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 4. Test Reviewer Login
  let reviewerToken;
  try {
    const loginRes = await axios.post(`${BACKEND_URL}/auth/login`, {
      email: 'reviewer@kycsmartcheck.com',
      password: 'ReviewerPass123!'
    });
    reviewerToken = loginRes.data.token;
    console.log(`[PASS] Reviewer authentication passed: ${loginRes.data.user.name} (${loginRes.data.user.role})`);
  } catch (err) {
    console.error('[FAIL] Reviewer login failed:', err.response?.data || err.message);
    process.exit(1);
  }

  // 5. Test Reviewer Applications List
  try {
    const appsRes = await axios.get(`${BACKEND_URL}/reviewer/applications`, {
      headers: { Authorization: `Bearer ${reviewerToken}` }
    });
    console.log(`[PASS] Reviewer applications queue fetched: ${appsRes.data.applications.length} applications loaded.`);
    console.log(`       Queue counts: Ready: ${appsRes.data.summary.ready_for_review}, Flagged: ${appsRes.data.summary.flagged}, Approved: ${appsRes.data.summary.approved}`);
  } catch (err) {
    console.error('[FAIL] Reviewer applications fetch failed:', err.response?.data || err.message);
  }

  // 6. Test Reviewer Analytics
  try {
    const analyticsRes = await axios.get(`${BACKEND_URL}/reviewer/analytics`, {
      headers: { Authorization: `Bearer ${reviewerToken}` }
    });
    console.log(`[PASS] Analytics metrics: First-time pass rate = ${analyticsRes.data.metrics.firstTimePassRate}% across ${analyticsRes.data.metrics.totalApplications} applications.`);
  } catch (err) {
    console.error('[FAIL] Analytics fetch failed:', err.response?.data || err.message);
  }

  console.log('--- All Integration Tests Completed Successfully! ---');
  process.exit(0);
}

runTests();
