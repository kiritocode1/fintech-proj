import { Transaction, TransactionType, Summary } from "../types";
import { ValidationError, NotFoundError } from "../utils/errors";
import * as TransactionModel from "../models/TransactionModel";

export async function createTransaction(userId: string, type: TransactionType, category: string, amount: number, date: string, description?: string): Promise<Transaction> {
	if (!userId || !type || !category || !amount || !date) {
		throw new ValidationError("Missing required fields");
	}

	if (amount <= 0) {
		throw new ValidationError("Amount must be greater than 0");
	}

	if (type !== "income" && type !== "expense") {
		throw new ValidationError("Type must be either income or expense");
	}

	const newTransaction: Transaction = {
		id: `trans_${Date.now()}_${Math.random().toString(36).substring(7)}`,
		userId,
		type,
		category,
		amount,
		date,
		...(description !== undefined && { description }),
	};

	return await TransactionModel.createTransaction(newTransaction);
}

export async function getTransactionById(id: string): Promise<Transaction> {
	const transaction = await TransactionModel.getTransactionById(id);
	if (!transaction) {
		throw new NotFoundError("Transaction not found");
	}
	return transaction;
}

export async function getAllTransactions(userId?: string): Promise<Transaction[]> {
	if (userId) {
		return await TransactionModel.getTransactionsByUserId(userId);
	}
	return await TransactionModel.getAllTransactions();
}

export async function updateTransaction(id: string, updates: Partial<Omit<Transaction, "id" | "userId">>): Promise<Transaction> {
	if (updates.amount !== undefined && updates.amount <= 0) {
		throw new ValidationError("Amount must be greater than 0");
	}

	const transaction = await TransactionModel.updateTransaction(id, updates);
	if (!transaction) {
		throw new NotFoundError("Transaction not found");
	}
	return transaction;
}

export async function deleteTransaction(id: string): Promise<void> {
	const deleted = await TransactionModel.deleteTransaction(id);
	if (!deleted) {
		throw new NotFoundError("Transaction not found");
	}
}

export async function getSummary(userId?: string): Promise<Summary> {
	const transactions = await getAllTransactions(userId);

	const totalIncome = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0);

	const totalExpenses = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);

	return {
		totalIncome,
		totalExpenses,
		balance: totalIncome - totalExpenses,
		transactionCount: transactions.length,
	};
}
