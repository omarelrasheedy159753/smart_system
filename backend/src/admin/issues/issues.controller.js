// admin/issues/issues.controller.js — HTTP handlers
import { handle } from '../../shared/utils/http.js';
import * as service from './issues.service.js';

// GET /api/admin/data/issues
export const list = handle(async () => service.listIssues());
