import express from 'express';
import {
  getAllUsers,
  getAgentsDropdown,
  createUser,
  updateUserStatus,
  deleteUser
} from '../controllers/userController';
import { protect, adminOnly } from '../middleware/auth';

const router = express.Router();

router.use(protect);

// Dropdown list of active agents
router.get('/dropdown', getAgentsDropdown);

// Admin-Only Routes for User Management
router.get('/', adminOnly, getAllUsers);
router.post('/', adminOnly, createUser);
router.put('/:id', adminOnly, updateUserStatus);
router.delete('/:id', adminOnly, deleteUser);

export default router;
