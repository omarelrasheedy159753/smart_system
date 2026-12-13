import 'dotenv/config';
import jwt from 'jsonwebtoken';

if (!process.env.JWT_SECRET) {
  console.error('Set JWT_SECRET in backend/.env before generating an expired test token.');
  process.exitCode = 1;
} else {
  // Already expired: only for verifying that protected routes return 401.
  console.log(jwt.sign({ id: 1, role: 'citizen' }, process.env.JWT_SECRET, { expiresIn: -1 }));
}
