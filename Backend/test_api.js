async function testApi() {
  try {
    const payload = {
      identifier: '8110377734',
      password: '8110377734'
    };
    console.log('Sending payload:', payload);
    
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Login Response:', data);
  } catch (error) {
    console.error('Login Failed!', error);
  }
}

testApi();
