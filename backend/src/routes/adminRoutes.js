import express from 'express';
import {
  getUsers,
  updateUserRole,
  toggleUserStatus,
  getActivityLogs,
  triggerManualScan
} from '../controllers/adminController.js';

import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';

const router = express.Router();

// Enforce authentication & Admin privilege across all administrative endpoints
router.use(protect);
router.use(authorize('admin'));

router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/status', toggleUserStatus);
router.get('/logs', getActivityLogs);
router.post('/trigger-scan', triggerManualScan);

export default router;
