// Node script using native fetch to test API logic natively
async function runTest() {
    console.log("🚀 Starting System Integration Test...");
    const API_URL = 'http://localhost:5000/api';

    try {
        // 1. Register Donor
        console.log("📝 Registering Test Donor...");
        const dRes = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: "Auto Test Donor",
                email: `autodonor_${Date.now()}@test.com`,
                password: "Password@123",
                contactNumber: "9998887777",
                role: "Donor",
                location: "TestCity"
            })
        });
        const dData = await dRes.json();
        if (!dRes.ok) throw new Error(JSON.stringify(dData));
        const donorToken = dData.token;
        console.log("✅ Donor Registered!");

        // 2. Register NGO
        console.log("📝 Registering Test NGO...");
        const nRes = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: "Auto Test NGO",
                email: `autongo_${Date.now()}@test.com`,
                password: "Password@123",
                contactNumber: "9998886666",
                role: "NGO",
                location: "TestCity",
                organizationName: "Test Org",
                registrationNumber: "123456"
            })
        });
        const nData = await nRes.json();
        if (!nRes.ok) throw new Error(JSON.stringify(nData));
        const ngoToken = nData.token;
        console.log("✅ NGO Registered!");

        // 3. Post Food (Donor)
        console.log("🍲 Posting Food Item...");
        const foodRes = await fetch(`${API_URL}/food`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${donorToken}`
            },
            body: JSON.stringify({
                title: "Integration Test Pizza",
                quantity: 5,
                location: "Test Location",
                description: "Fresh pizza from automated test",
                foodType: "cooked"
            })
        });
        const foodData = await foodRes.json();
        if (!foodRes.ok) throw new Error(JSON.stringify(foodData));
        const foodId = foodData.food._id;
        console.log(`✅ Food Posted! ID: ${foodId}`);

        // 4. Get Foods (NGO)
        console.log("🔍 Fetching Available Foods for NGO...");
        const getFoodsRes = await fetch(`${API_URL}/food`, {
            headers: { 'Authorization': `Bearer ${ngoToken}` }
        });
        const getFoodsData = await getFoodsRes.json();
        if (!getFoodsRes.ok) throw new Error(JSON.stringify(getFoodsData));

        const foundFood = getFoodsData.find(f => f._id === foodId);
        if (foundFood && foundFood.status === 'Available') {
            console.log("✅ Food successfully retrieved from NGO dashboard endpoint!");
        } else {
            console.error("❌ ERROR: Food not found or not available in NGO fetch.");
            process.exit(1);
        }

        // 5. Accept Food (NGO)
        console.log("🤝 Accepting Food Item...");
        const acceptRes = await fetch(`${API_URL}/food/${foodId}/accept`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${ngoToken}`
            },
            body: JSON.stringify({ action: "accept" })
        });
        const acceptData = await acceptRes.json();
        if (!acceptRes.ok) throw new Error(JSON.stringify(acceptData));
        console.log(`✅ Food Accepted! Status: ${acceptData.food.status}`);

        console.log("🎉 ALL INTEGRATION TESTS PASSED PERFECTLY!");
    } catch (error) {
        console.error("❌ TEST FAILED:", error.message);
    }
}

runTest();
