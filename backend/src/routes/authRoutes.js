import express from 'express';
import {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  updateDetails,
  updatePassword,
  registerEmployee
} from '../controllers/authController.js';

import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/rbac.js';
import { validate } from '../middleware/validate.js';
import { authValidators } from '../utils/validators.js';

const router = express.Router();

router.post('/register', validate(authValidators.register), register);
router.post('/login', validate(authValidators.login), login);
router.post('/forgotpassword', validate(authValidators.forgotPassword), forgotPassword);
router.put('/resetpassword/:resettoken', validate(authValidators.resetPassword), resetPassword);

// Protected routes
router.use(protect);
router.get('/me', getMe);
router.put('/updatedetails', updateDetails);
router.put('/updatepassword', validate(authValidators.updatePassword), updatePassword);
router.post('/register-employee', authorize('MAIN_FARMER', 'SUPER_ADMIN'), validate(authValidators.registerEmployee), registerEmployee);

export default router;
