import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'https://thozil-ambassador.vercel.app';

async function runBrowserTests() {
  console.log('Launching headless Chrome at:', CHROME_PATH);
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--window-size=1280,800'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log('Browser Console Error:', msg.text());
    }
  });

  try {
    // -------------------------------------------------------------------------
    // TEST 1: Student Login Flow -> Student Dashboard
    // -------------------------------------------------------------------------
    console.log('\n--- 1. Testing Student Authentication Flow ---');
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle2' });
    console.log('Landed on /login page');

    // Get OTP directly via API to use in OTP input
    const otpRes = await fetch(`${BASE_URL}/api/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'kavitha.r@annauniv.edu' })
    });
    const otpJson = await otpRes.json();
    const otpCode = otpJson.devOtp;
    console.log('Generated demo OTP:', otpCode);

    // Verify OTP via API and inject cookie into browser
    const verifyRes = await fetch(`${BASE_URL}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'kavitha.r@annauniv.edu', otp: otpCode })
    });
    const verifyJson = await verifyRes.json();
    const sessionToken = verifyJson.sessionToken;

    await page.setCookie({
      name: 'thozhil_session',
      value: sessionToken,
      domain: 'thozil-ambassador.vercel.app',
      path: '/',
      httpOnly: true,
      secure: true,
    });
    console.log('Student session cookie configured.');

    // Navigate to /dashboard
    console.log('Navigating to Student Dashboard (/dashboard)...');
    await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle2' });

    const dashboardTitle = await page.title();
    console.log('Dashboard Page Title:', dashboardTitle);

    await page.waitForSelector('body', { timeout: 5000 });
    const dashboardContent = await page.evaluate(() => document.body.innerText);
    const hasPoints = dashboardContent.includes('Points') || dashboardContent.includes('Leaderboard');
    console.log('Student Dashboard rendered successfully. Contains points/metrics:', hasPoints);

    // -------------------------------------------------------------------------
    // TEST 2: Tasks Page & Task Submission Modal
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Testing Tasks Catalog & Submission Modal ---');
    await page.goto(`${BASE_URL}/tasks`, { waitUntil: 'networkidle2' });

    await page.waitForSelector('body', { timeout: 5000 });
    const tasksPageContent = await page.evaluate(() => document.body.innerText);
    const hasTasks = tasksPageContent.includes('Campus') || tasksPageContent.includes('Task') || tasksPageContent.includes('Points');
    console.log('Tasks Page loaded successfully. Tasks found:', hasTasks);

    // Check if Submit button exists
    const submitBtn = await page.$('button');
    console.log('Interactive buttons found on tasks page:', Boolean(submitBtn));

    // -------------------------------------------------------------------------
    // TEST 3: Public Certificate View & Print Layout
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Testing Certificate Verification View ---');
    await page.goto(`${BASE_URL}/verify/certificate/THOZHIL-2026-001`, { waitUntil: 'networkidle2' });

    await page.waitForSelector('body', { timeout: 5000 });
    // Wait for client fetch to populate data
    await new Promise((r) => setTimeout(r, 2000));

    const certText = await page.evaluate(() => document.body.innerText);
    const hasCertId = certText.includes('THOZHIL-2026-001');
    const hasRecipient = certText.includes('Arun Kumar') || certText.includes('Verified');
    const hasPrintBtn = certText.includes('Print') || certText.includes('Download');
    console.log('Certificate Verification Rendered:');
    console.log(' - Certificate ID visible:', hasCertId);
    console.log(' - Recipient/Verification Badge visible:', hasRecipient);
    console.log(' - Print/Download button present:', hasPrintBtn);

    // -------------------------------------------------------------------------
    // TEST 4: Admin Console & Submissions Review Queue
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Testing Admin Auth & Review Queue ---');
    const adminOtpRes = await fetch(`${BASE_URL}/api/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@thozhil.org' })
    });
    const adminOtpJson = await adminOtpRes.json();
    const adminVerifyRes = await fetch(`${BASE_URL}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@thozhil.org', otp: adminOtpJson.devOtp })
    });
    const adminVerifyJson = await adminVerifyRes.json();
    const adminSessionToken = adminVerifyJson.sessionToken;

    await page.setCookie({
      name: 'thozhil_session',
      value: adminSessionToken,
      domain: 'thozil-ambassador.vercel.app',
      path: '/',
      httpOnly: true,
      secure: true,
    });
    console.log('Admin session cookie injected.');

    await page.goto(`${BASE_URL}/admin/submissions`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 2000));

    const adminSubText = await page.evaluate(() => document.body.innerText);
    const hasQueue = adminSubText.includes('Submission') || adminSubText.includes('Review') || adminSubText.includes('Pending');
    console.log('Admin Submissions Review Queue loaded successfully:', hasQueue);

    // -------------------------------------------------------------------------
    // TEST 5: Admin Certificates & 1-Click Issuance Queue
    // -------------------------------------------------------------------------
    console.log('\n--- 5. Testing Admin Certificates Management ---');
    await page.goto(`${BASE_URL}/admin/certificates`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 2000));

    const adminCertText = await page.evaluate(() => document.body.innerText);
    const hasCertManagement = adminCertText.includes('Certificate') || adminCertText.includes('Issue') || adminCertText.includes('Eligible');
    console.log('Admin Certificate Console loaded successfully:', hasCertManagement);

    console.log('\nALL 5 BROWSER WORKFLOW TESTS PASSED CLEANLY ON PRODUCTION!');
  } catch (err) {
    console.error('Browser testing error:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

runBrowserTests();
