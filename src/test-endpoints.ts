import "dotenv/config";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

interface TestResult {
	endpoint: string;
	method: string;
	status: number;
	success: boolean;
	data: unknown;
	error?: string;
}

async function testEndpoint(method: string, endpoint: string, body?: unknown): Promise<TestResult> {
	try {
		const options: RequestInit = {
			method,
			headers: { "Content-Type": "application/json" },
		};

		if (body) {
			options.body = JSON.stringify(body);
		}

		const response = await fetch(`${BASE_URL}${endpoint}`, options);
		const data = await response.json();

		const result: TestResult = {
			endpoint,
			method,
			status: response.status,
			success: response.ok,
			data,
		};

		if (!response.ok && data && typeof data === "object" && "message" in data) {
			result.error = data.message as string;
		}

		return result;
	} catch (error) {
		return {
			endpoint,
			method,
			status: 0,
			success: false,
			data: null,
			error: error instanceof Error ? error.message : "Unknown error",
		};
	}
}

function printResult(result: TestResult): void {
	const statusColor = result.success ? "\x1b[32m" : "\x1b[31m";
	const resetColor = "\x1b[0m";
	const methodColor = "\x1b[36m";

	console.log(`\n${methodColor}${result.method}${resetColor} ${result.endpoint} - ${statusColor}${result.status}${resetColor}`);
	if (result.error) {
		console.log(`  Error: ${result.error}`);
	}
	console.log(`  Response:`, JSON.stringify(result.data, null, 2));
}

async function runTests(): Promise<void> {
	console.log(`\n🧪 Testing FinEdge API at ${BASE_URL}\n`);
	console.log("=".repeat(60));

	let createdUserId = "";
	let createdTransactionId = "";

	// 1. Health Check
	console.log("\n1️⃣  Health Check");
	const healthResult = await testEndpoint("GET", "/health");
	printResult(healthResult);

	// 2. Create User
	console.log("\n2️⃣  Create User");
	const userResult = await testEndpoint("POST", "/users", {
		name: "John Doe",
		email: `john.doe.${Date.now()}@example.com`,
	});
	printResult(userResult);
	if (userResult.success && userResult.data && typeof userResult.data === "object") {
		const data = userResult.data as { data?: { id?: string } };
		createdUserId = data.data?.id ?? "";
	}

	if (!createdUserId) {
		console.log("\n⚠️  Could not create user, skipping user-dependent tests");
		return;
	}

	// 3. Create Income Transaction
	console.log("\n3️⃣  Create Income Transaction");
	const incomeResult = await testEndpoint("POST", "/transactions", {
		userId: createdUserId,
		type: "income",
		category: "Salary",
		amount: 5000.0,
		date: new Date().toISOString().split("T")[0],
		description: "Monthly salary",
	});
	printResult(incomeResult);
	if (incomeResult.success && incomeResult.data && typeof incomeResult.data === "object") {
		const data = incomeResult.data as { data?: { id?: string } };
		createdTransactionId = data.data?.id ?? "";
	}

	// 4. Create Expense Transaction
	console.log("\n4️⃣  Create Expense Transaction");
	const expenseResult = await testEndpoint("POST", "/transactions", {
		userId: createdUserId,
		type: "expense",
		category: "Food",
		amount: 50.0,
		date: new Date().toISOString().split("T")[0],
		description: "Lunch at restaurant",
	});
	printResult(expenseResult);

	// 5. Create Another Expense
	console.log("\n5️⃣  Create Another Expense Transaction");
	await testEndpoint("POST", "/transactions", {
		userId: createdUserId,
		type: "expense",
		category: "Transport",
		amount: 30.0,
		date: new Date().toISOString().split("T")[0],
	});

	// 6. Get All Transactions
	console.log("\n6️⃣  Get All Transactions");
	const allTransResult = await testEndpoint("GET", "/transactions");
	printResult(allTransResult);

	// 7. Get Transactions by User ID
	console.log("\n7️⃣  Get Transactions by User ID");
	const userTransResult = await testEndpoint("GET", `/transactions?userId=${createdUserId}`);
	printResult(userTransResult);

	// 8. Get Single Transaction
	if (createdTransactionId) {
		console.log("\n8️⃣  Get Single Transaction");
		const singleTransResult = await testEndpoint("GET", `/transactions/${createdTransactionId}`);
		printResult(singleTransResult);

		// 9. Update Transaction
		console.log("\n9️⃣  Update Transaction");
		const updateResult = await testEndpoint("PATCH", `/transactions/${createdTransactionId}`, {
			category: "Updated Category",
			amount: 75.0,
			description: "Updated description",
		});
		printResult(updateResult);
	}

	// 10. Get Summary (All Users)
	console.log("\n🔟 Get Summary (All Users)");
	const summaryAllResult = await testEndpoint("GET", "/summary");
	printResult(summaryAllResult);

	// 11. Get Summary (Specific User)
	console.log("\n1️⃣1️⃣  Get Summary (Specific User)");
	const summaryUserResult = await testEndpoint("GET", `/summary?userId=${createdUserId}`);
	printResult(summaryUserResult);

	// 12. Delete Transaction
	if (createdTransactionId) {
		console.log("\n1️⃣2️⃣  Delete Transaction");
		const deleteResult = await testEndpoint("DELETE", `/transactions/${createdTransactionId}`);
		printResult(deleteResult);

		// 13. Verify Deletion
		console.log("\n1️⃣3️⃣  Verify Transaction Deletion");
		const verifyDeleteResult = await testEndpoint("GET", `/transactions/${createdTransactionId}`);
		printResult(verifyDeleteResult);
	}

	console.log("\n" + "=".repeat(60));
	console.log("\n✅ All tests completed!\n");
}

// Run tests
runTests().catch((error) => {
	console.error("Test execution failed:", error);
	process.exit(1);
});
