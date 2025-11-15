import { Request, Response } from 'express';
import * as TransactionService from '../services/TransactionService';
import { AppError } from '../utils/errors';

export async function createTransaction(req: Request, res: Response): Promise<void> {
	try {
		const { userId, type, category, amount, date, description } = req.body;
		const transaction = await TransactionService.createTransaction(
			userId,
			type,
			category,
			amount,
			date,
			description
		);
		res.status(201).json({
			success: true,
			data: transaction
		});
	} catch (error) {
		if (error instanceof AppError) {
			res.status(error.statusCode).json({
				success: false,
				message: error.message
			});
			return;
		}
		throw error;
	}
}

export async function getTransaction(req: Request, res: Response): Promise<void> {
	try {
		const { id } = req.params;
		const transaction = await TransactionService.getTransactionById(id);
		res.status(200).json({
			success: true,
			data: transaction
		});
	} catch (error) {
		if (error instanceof AppError) {
			res.status(error.statusCode).json({
				success: false,
				message: error.message
			});
			return;
		}
		throw error;
	}
}

export async function getAllTransactions(req: Request, res: Response): Promise<void> {
	try {
		const userId = req.query.userId as string | undefined;
		const transactions = await TransactionService.getAllTransactions(userId);
		res.status(200).json({
			success: true,
			data: transactions
		});
	} catch (error) {
		if (error instanceof AppError) {
			res.status(error.statusCode).json({
				success: false,
				message: error.message
			});
			return;
		}
		throw error;
	}
}

export async function updateTransaction(req: Request, res: Response): Promise<void> {
	try {
		const { id } = req.params;
		const updates = req.body;
		const transaction = await TransactionService.updateTransaction(id, updates);
		res.status(200).json({
			success: true,
			data: transaction
		});
	} catch (error) {
		if (error instanceof AppError) {
			res.status(error.statusCode).json({
				success: false,
				message: error.message
			});
			return;
		}
		throw error;
	}
}

export async function deleteTransaction(req: Request, res: Response): Promise<void> {
	try {
		const { id } = req.params;
		await TransactionService.deleteTransaction(id);
		res.status(200).json({
			success: true,
			message: 'Transaction deleted successfully'
		});
	} catch (error) {
		if (error instanceof AppError) {
			res.status(error.statusCode).json({
				success: false,
				message: error.message
			});
			return;
		}
		throw error;
	}
}

