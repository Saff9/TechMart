import express from 'express';
import { registerUser ,loginUser,logoutUser, refreshAccessToken, forgotPassword, resetPassword, changePassword} from '../controllers/user.controller.js';
import { registerValidator } from '../validators/user.validator.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();


router.post('/register', registerValidator, registerUser);
router.post('/login', loginUser);
router.post('/refresh', refreshAccessToken);
router.post('/logout',protect, logoutUser);
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword/:resetToken', resetPassword);
router.put('/change-password', protect, changePassword);

export default router;
