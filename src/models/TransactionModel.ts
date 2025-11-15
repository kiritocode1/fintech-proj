import { Transaction } from '../types';
import { readData, writeData } from './BaseModel';

export async function createTransaction(transaction: Transaction): Promise<Transaction> {
	const data = await readData();
	data.transactions.push(transaction);
	await writeData(data);
	return transaction;
}

export async function getTransactionById(id: string): Promise<Transaction | null> {
	const data = await readData();
	return data.transactions.find(t => t.id === id) ?? null;
}

export async function getTransactionsByUserId(userId: string): Promise<Transaction[]> {
	const data = await readData();
	return data.transactions.filter(t => t.userId === userId);
}

export async function getAllTransactions(): Promise<Transaction[]> {
	const data = await readData();
	return data.transactions;
}

export async function updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction | null> {
	const data = await readData();
	const index = data.transactions.findIndex(t => t.id === id);
	if (index === -1) {
		return null;
	}
	data.transactions[index] = { ...data.transactions[index]!, ...updates };
	await writeData(data);
	return data.transactions[index]!;
}

export async function deleteTransaction(id: string): Promise<boolean> {
	const data = await readData();
	const index = data.transactions.findIndex(t => t.id === id);
	if (index === -1) {
		return false;
	}
	data.transactions.splice(index, 1);
	await writeData(data);
	return true;
}

