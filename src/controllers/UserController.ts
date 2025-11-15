import { Request, Response } from 'express';
import * as UserService from '../services/UserService';
import { AppError } from '../utils/errors';

export async function registerUser(req: Request, res: Response): Promise<void> {
	try {
		const { name, email } = req.body;
		const user = await UserService.registerUser(name, email);
		res.status(201).json({
			success: true,
			data: user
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

