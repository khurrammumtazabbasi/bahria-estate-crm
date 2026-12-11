import { Request, Response } from 'express';
import User from '../models/User';
import { CreateUserBody, IdParams, UpdateUserBody } from '../types/user.types';
import { hashPassword } from '../utils/password';
import { requireAuthUser, sendServerError } from '../utils/responseHelper';

// Fetch all staff accounts for CEO management table (excluding passwords)
// GET /api/users (Admin Only)
export const getAllUsers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to retrieve users', 'getAllUsers');
  }
};

// Fetch active users list for lead/batch assignment dropdowns
// GET /api/users/dropdown
export const getAgentsDropdown = async (_req: Request, res: Response): Promise<void> => {
  try {
    const agents = await User.find({ isActive: true })
      .select('_id name email role branch')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: agents.length,
      data: agents
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to retrieve agent list', 'getAgentsDropdown');
  }
};

// Create a new agent or admin account (hashes password before saving)
// POST /api/users (Admin Only)
export const createUser = async (
  req: Request<Record<string, never>, unknown, CreateUserBody>,
  res: Response
): Promise<void> => {
  try {
    const { name, email, password, role, phone, branch } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        message: 'Name, email and password are required.'
      });
      return;
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({
        success: false,
        message: 'A user with this email already exists.'
      });
      return;
    }

    const hashedPassword = await hashPassword(password);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'user',
      phone: phone || '',
      branch: branch || 'Sector C Commercial, Bahria Town Lahore',
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: `Account for ${newUser.name} created successfully!`,
      data: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        branch: newUser.branch
      }
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to create user', 'createUser');
  }
};

// Update staff account status (active/inactive), role, branch, or phone
// PUT /api/users/:id (Admin Only)
export const updateUserStatus = async (
  req: Request<IdParams, unknown, UpdateUserBody>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const { isActive, role, branch, phone } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }

    // Protect CEO from accidentally deactivating themselves
    if (user._id.toString() === authUser._id.toString() && isActive === false) {
      res.status(400).json({
        success: false,
        message: 'CEO cannot deactivate their own executive account!'
      });
      return;
    }

    if (isActive !== undefined) user.isActive = isActive;
    if (role !== undefined) user.role = role;
    if (branch !== undefined) user.branch = branch;
    if (phone !== undefined) user.phone = phone;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to update user', 'updateUserStatus');
  }
};

// Permanently remove a staff member (blocks CEO from deleting their own account)
// DELETE /api/users/:id (Admin Only)
export const deleteUser = async (
  req: Request<IdParams>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }

    if (user._id.toString() === authUser._id.toString()) {
      res.status(400).json({
        success: false,
        message: 'CEO account cannot be deleted!'
      });
      return;
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User removed from system successfully'
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to delete user', 'deleteUser');
  }
};
