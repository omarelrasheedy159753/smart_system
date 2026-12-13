import { Router } from 'express';
import multer from 'multer';
import { register, login, me, logout } from './auth.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { AppError } from '../../../shared/middleware/error.middleware.js';

const router = Router();

// Sign-up form is multipart: text fields + one national ID scan (image or PDF)
const idUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 20, fieldSize: 20000 },
}).single('national_id');

function acceptIdFile(req, res, next) {
  idUpload(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      return next(new AppError(err.code === 'LIMIT_FILE_SIZE'
        ? 'The national ID file must be 10 MB or smaller.'
        : 'Attach one national ID file (JPG, PNG, WEBP or PDF).', 400));
    }
    next(err);
  });
}

router.post('/register', acceptIdFile, register);
router.post('/login', login);

router.get('/me', authenticate, me);
router.post('/logout', authenticate, logout);

export default router;
