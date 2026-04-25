const axios = require('axios');
const fs = require('fs');
const path = require('path');

const BASE_URL = process.argv[2] || 'http://localhost:5000';
const API_URL = `${BASE_URL}/api`;

const testUser = {
  email: `smoke_test_${Date.now()}@example.com`,
  password: 'Password123!',
  fullName: 'Smoke Test Bot'
};

let authToken = '';
let testPdfId = '';
let testSessionId = '';

async function runSmokeTest() {
  console.log(`🚀 Starting Final Smoke Test on ${BASE_URL}...\n`);

  try {
    // 1. Signup
    console.log('Step 1: Signing up new user...');
    const signupRes = await axios.post(`${API_URL}/auth/signup`, testUser);
    if (!signupRes.data.success) throw new Error('Signup failed');
    console.log('✅ Signup successful\n');

    // 2. Login
    console.log('Step 2: Logging in...');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    authToken = loginRes.data.data.token;
    if (!authToken) throw new Error('Login failed - no token');
    console.log('✅ Login successful\n');

    const authHeaders = { Authorization: `Bearer ${authToken}` };

    // 3. Create dummy PDF
    console.log('Step 3: Creating and uploading test PDF...');
    const dummyPdfPath = path.join(__dirname, 'test.pdf');
    // A minimal valid PDF structure for testing
    const pdfContent = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 595 842]/Parent 2 0 R/Resources<<>>/Contents 4 0 R>>endobj\n4 0 obj<</Length 50>>stream\nBT /F1 12 Tf 100 700 Td (Hello DocMind Smoke Test) Tj ET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n0000000215 00000 n\ntrailer<</Size 5/Root 1 0 R>>\nstartxref\n314\n%%EOF';
    fs.writeFileSync(dummyPdfPath, pdfContent);

    const FormData = require('form-data');
    const form = new FormData();
    form.append('pdf', fs.createReadStream(dummyPdfPath));

    const uploadRes = await axios.post(`${API_URL}/pdfs/upload`, form, {
      headers: { ...authHeaders, ...form.getHeaders() }
    });
    testPdfId = uploadRes.data.data.pdf.id;
    console.log(`✅ Upload successful (ID: ${testPdfId})\n`);

    // 4. Poll Status
    console.log('Step 4: Waiting for PDF processing...');
    let ready = false;
    for (let i = 0; i < 30; i++) {
      const statusRes = await axios.get(`${API_URL}/pdfs/${testPdfId}/status`, { headers: authHeaders });
      const status = statusRes.data.data.status;
      process.stdout.write(`Status: ${status}... \r`);
      if (status === 'ready') {
        ready = true;
        break;
      }
      if (status === 'error') throw new Error('PDF processing failed');
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    if (!ready) throw new Error('PDF processing timed out');
    console.log('\n✅ PDF is ready\n');

    // 5. Send Chat Message
    console.log('Step 5: Sending test question...');
    const chatRes = await axios.post(`${API_URL}/chat/ask`, {
      pdfId: testPdfId,
      question: 'What is this document about?'
    }, { headers: authHeaders });
    
    // Note: Since we implemented SSE, axios might handle this differently depending on version.
    // In this smoke test, we just check if the request was accepted.
    if (chatRes.status === 200) {
      console.log('✅ Chat request accepted (SSE started)\n');
    }

    // 6. Check sessions
    console.log('Step 6: Verifying chat session creation...');
    const sessionsRes = await axios.get(`${API_URL}/chat/sessions?pdfId=${testPdfId}`, { headers: authHeaders });
    if (sessionsRes.data.data.length > 0) {
      testSessionId = sessionsRes.data.data[0].id;
      console.log(`✅ Session found: ${testSessionId}\n`);
    } else {
      throw new Error('No session created');
    }

    // 7. Cleanup
    console.log('Step 7: Cleaning up test data...');
    await axios.delete(`${API_URL}/pdfs/${testPdfId}`, { headers: authHeaders });
    fs.unlinkSync(dummyPdfPath);
    console.log('✅ Cleanup successful\n');

    console.log('🎉 ALL TESTS PASSED SUCCESSFULLY!');
    process.exit(0);

  } catch (err) {
    console.error('\n❌ SMOKE TEST FAILED:');
    console.error(err.response?.data || err.message);
    process.exit(1);
  }
}

runSmokeTest();
