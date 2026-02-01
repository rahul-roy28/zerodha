
const testRegister = async () => {
    const email = `debug_${Date.now()}@example.com`;
    console.log(`Attempting to register with ${email}...`);

    try {
        const res = await fetch('http://localhost:5000/api/v1/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Debug User',
                email: email,
                password: 'password123'
            })
        });

        const data = await res.json();
        console.log(`Status: ${res.status}`);
        console.log('Response:', JSON.stringify(data, null, 2));
    } catch (err) {
        console.error('Network/Script Error:', err);
    }
};

testRegister();
