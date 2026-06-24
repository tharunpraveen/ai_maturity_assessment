const http = require('http');

async function test() {
  // 1. Login
  const res = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@sdlc.com', password: 'admin123' })
  });
  console.log('Login status:', res.status);
  const data = await res.json();
  const cookies = res.headers.get('set-cookie');
  console.log('Cookies:', cookies);

  // 2. Fetch assessments list to get an ID
  const res2 = await fetch('http://localhost:3000/api/assessments', {
    headers: { 'Cookie': cookies }
  });
  console.log('Assessments list status:', res2.status);
  const data2 = await res2.json();
  
  if (!data2.assessments || data2.assessments.length === 0) {
    console.log('No assessments found');
    return;
  }
  
  const id = data2.assessments[0].id;
  console.log('Fetching report ID:', id);

  // 3. Fetch specific assessment
  const res3 = await fetch(`http://localhost:3000/api/assessments/${id}`, {
    headers: { 'Cookie': cookies }
  });
  console.log('Specific assessment status:', res3.status);
  const data3 = await res3.json();
  console.log('Data:', data3.message || 'Success');
}

test().catch(console.error);
