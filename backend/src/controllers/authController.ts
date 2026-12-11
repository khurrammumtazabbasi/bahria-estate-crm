import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import User, { IUser } from '../models/User';
import { JwtUserPayload, LoginBody, RegisterBody } from '../types/auth.types';
import { hashPassword } from '../utils/password';
import { requireAuthUser, sendServerError } from '../utils/responseHelper';

// Generate JWT Token (expiry configured via JWT_EXPIRES in .env)
const generateToken = (user: IUser): string => {
  const secret = process.env.JWT_SECRET || '';
  const expiresIn = (process.env.JWT_EXPIRES || '1h') as SignOptions['expiresIn'];

  const payload: JwtUserPayload = {
    id: user._id.toString(),
    role: user.role,
    name: user.name,
    email: user.email
  };

  return jwt.sign(payload, secret, { expiresIn });
};

// Register a new user or agent account with hashed password
// POST /api/auth/register
export const registerUser = async (
  req: Request<Record<string, never>, unknown, RegisterBody>,
  res: Response
): Promise<void> => {
  try {
    const { name, email, password, role, branch, phone } = req.body;

    // Prevent duplicate email registrations
    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400).json({
        success: false,
        message: 'A user with this email address is already registered.'
      });
      return;
    }

    const hashedPassword = await hashPassword(password);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'user',
      branch: branch || 'Sector C Commercial, Bahria Town Lahore',
      phone: phone || ''
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully!',
      token,
      expiresIn: process.env.JWT_EXPIRES || '1h',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        branch: user.branch
      }
    });
  } catch (error) {
    sendServerError(res, error, 'Server error during registration.', 'registerUser');
  }
};

// Authenticate user/CEO, check active status, and return JWT token
// POST /api/auth/login
export const loginUser = async (
  req: Request<Record<string, never>, unknown, LoginBody>,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User does not exist with this email address.'
      });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact your Director / CEO.'
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
      return;
    }

    const token = generateToken(user);

    console.log(`[Auth] Login Success: ${user.name} (${user.role.toUpperCase()}) at ${new Date().toLocaleTimeString()}`);

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      expiresIn: process.env.JWT_EXPIRES || '1h',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        branch: user.branch
      }
    });
  } catch (error) {
    sendServerError(res, error, 'Server error during login.', 'loginUser');
  }
};

// Return currently logged-in user's profile (excluding password)
// GET /api/auth/me
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const user = await User.findById(authUser._id).select('-password');
    res.json({
      success: true,
      user
    });
  } catch (error) {
    sendServerError(res, error, 'Server error fetching profile.', 'getMe');
  }
};
