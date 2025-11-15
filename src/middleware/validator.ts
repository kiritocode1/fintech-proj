import { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../utils/errors';
import { TransactionType } from '../types';

export function validateTransaction(req: Request, res: Response, next: NextFunction): void {
	const { type, category, amount, date, userId } = req.body;

	if (!userId) {
		throw new ValidationError('userId is required');
	}

	if (!type) {
		throw new ValidationError('type is required');
	}

	if (type !== 'income' && type !== 'expense') {
		throw new ValidationError('type must be either "income" or "expense"');
	}

	if (!category) {
		throw new ValidationError('category is required');
	}

	if (amount === undefined || amount === null) {
		throw new ValidationError('amount is required');
	}

	if (typeof amount !== 'number' || amount <= 0) {
		throw new ValidationError('amount must be a positive number');
	}

	if (!date) {
		throw new ValidationError('date is required');
	}

	if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(date)) {
		throw new ValidationError('date must be in YYYY-MM-DD format');
	}

	next();
}

