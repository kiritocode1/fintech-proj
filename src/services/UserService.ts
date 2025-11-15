import { User } from '../types';
import { ConflictError, ValidationError } from '../utils/errors';
import * as UserModel from '../models/UserModel';

export async function registerUser(name: string, email: string): Promise<User> {
	if (!name || !email) {
		throw new ValidationError('Name and email are required');
	}

	const existingUser = await UserModel.getUserByEmail(email);
	if (existingUser) {
		throw new ConflictError('User with this email already exists');
	}

	const newUser: User = {
		id: `user_${Date.now()}_${Math.random().toString(36).substring(7)}`,
		name,
		email,
		createdAt: new Date().toISOString()
	};

	return await UserModel.createUser(newUser);
}

