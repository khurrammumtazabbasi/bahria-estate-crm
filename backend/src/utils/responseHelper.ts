import { Request, Response } from 'express';
import { IUser } from '../models/User';

type RequestWithUser = Request & { user?: IUser };

/**
 * Ensures `req.user` is present on a protected route.
 * Sends 401 and returns null if missing.
 */
export const requireAuthUser = (req: Request, res: Response): IUser | null => {
  const user = (req as RequestWithUser).user;
  if (!user) {
    res.status(401).json({ success: false, message: 'Not authorized' });
    return null;
  }
  return user;
};

/**
 * Sends a standardized 500 JSON error response from a catch block.
 */
export const sendServerError = (
  res: Response,
  err: unknown,
  message: string,
  context?: string
): void => {
  const errorMsg = err instanceof Error ? err.message : 'Unknown error';
  if (context) {
    console.error(`Error in ${context}:`, errorMsg);
  }
  res.status(500).json({
    success: false,
    message,
    error: errorMsg
  });
};
