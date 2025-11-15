import { Request, Response } from 'express';
import * as TransactionService from '../services/TransactionService';
import { cacheService } from '../utils/cache';
import { AppError } from '../utils/errors';
import { Summary } from '../types';

const CACHE_TTL = 60; // 60 seconds

export async function getSummary(req: Request, res: Response): Promise<void> {
	try {
		const userId = req.query.userId as string | undefined;
		const cacheKey = `summary_${userId ?? 'all'}`;

		const cached = cacheService.get<Summary>(cacheKey);
		if (cached) {
			res.status(200).json({
				success: true,
				data: cached,
				cached: true
			});
			return;
		}

		const summary = await TransactionService.getSummary(userId);
		cacheService.set(cacheKey, summary, CACHE_TTL);

		res.status(200).json({
			success: true,
			data: summary,
			cached: false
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

