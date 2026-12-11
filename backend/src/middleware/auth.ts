import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';

type RequestWithUser = Request & { user?: IUser };

interface JwtPayload {
  id: string;
  role: string;
  name: string;
  email: string;
}

// Middleware: Verify Bearer JWT token, load active user from DB, and attach to req.user
export const protect = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  let token: string | undefined;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Extract token after "Bearer "
      token = req.headers.authorization.split(' ')[1];
      const secret = process.env.JWT_SECRET || '';
      const decoded = jwt.verify(token, secret) as JwtPayload;

      // Fetch fresh user record so deactivated/deleted accounts are blocked immediately
      const foundUser = await User.findById(decoded.id).select('-password');

      if (!foundUser) {
        res.status(401).json({
          success: false,
          message: 'User no longer exists in system.'
        });
        return;
      }

      if (!foundUser.isActive) {
        res.status(403).json({
          success: false,
          message: 'Your account has been deactivated. Contact CEO.'
        });
        return;
      }

      (req as RequestWithUser).user = foundUser;
      next();
      return;
    } catch (err) {
      const error = err as Error;
      console.error('JWT Verification Error:', error.message);

      if (error.name === 'TokenExpiredError') {
        res.status(401).json({
          success: false,
          code: 'TOKEN_EXPIRED',
          message: 'Your session has expired. Please log in again.'
        });
        return;
      }

      res.status(401).json({
        success: false,
        message: 'Invalid authorization token.'
      });
      return;
    }
  }

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Access denied! No authorization token provided.'
    });
  }
};

// Restrict route to Director / CEO only
export const adminOnly = (req: Request, res: Response, next: NextFunction): void => {
  const authReq = req as RequestWithUser;
  if (authReq.user && authReq.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access Forbidden: This feature is restricted to Agency CEO / Admin only!'
    });
  }
};
