import { Request, Response, NextFunction } from 'express';

export function logger(req: Request, res: Response, next: NextFunction): void {
	const timestamp = new Date().toISOString();
	const method = req.method;
	const url = req.url;
	const ip = req.ip ?? req.socket.remoteAddress ?? 'unknown';

	console.log(`[${timestamp}] ${method} ${url} - IP: ${ip}`);

	next();
}

