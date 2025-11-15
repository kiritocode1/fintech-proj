export class AppError extends Error {
	constructor(public statusCode: number, public message: string, public isOperational = true) {
		super(message);
		Object.setPrototypeOf(this, AppError.prototype);
		Error.captureStackTrace(this, this.constructor);
	}
}

export class NotFoundError extends AppError {
	constructor(message = "Resource not found") {
		super(404, message);
	}
}

export class ValidationError extends AppError {
	constructor(message = "Validation failed") {
		super(400, message);
	}
}

export class ConflictError extends AppError {
	constructor(message = "Resource already exists") {
		super(409, message);
	}
}
