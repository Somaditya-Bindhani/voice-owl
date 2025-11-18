import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export const errorHandler = (
  err: Error | ZodError,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  if (err instanceof ZodError) {
    const errorMessages = err.issues.map((issue) => {
      const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
      return `${path}${issue.message}`;
    });
    
    return res.status(400).json({
      success: false,
      message: 'Invalid request',
      error: errorMessages.join(', '),
    });
  }

  console.error('Error:', err.message);

  return res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

export const notFoundHandler = (
  req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  return res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
};

