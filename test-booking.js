// Quick test script to verify booking works

async function testBooking() {
    console.log('Testing appointment booking...\n');

    const appointment = {
        date: '2025-11-27',
        time: '09:00 AM',
        patientName: 'Test Patient',
        patientPhone: '1234567890'
    };

    try {
        const response = await fetch('http://localhost:3000/api/appointments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(appointment)
        });

        const data = await response.json();

        if (response.ok) {
            console.log('✅ SUCCESS! Appointment booked:');
            console.log(JSON.stringify(data, null, 2));
        } else {
            console.log('❌ FAILED! Error response:');
            console.log(`Status: ${response.status}`);
            console.log(JSON.stringify(data, null, 2));
        }
    } catch (error) {
        console.log('❌ ERROR connecting to server:');
        console.log(error.message);
    }
}

testBooking();
