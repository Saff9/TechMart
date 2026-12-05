import express from 'express';
import { registerUser } from '../controllers/userController.js';
import { registerValidator } from '../validators/userValidator.js';

const router = express.Router();


router.post('/register', registerValidator, registerUser);

export default router;
