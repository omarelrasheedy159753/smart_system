// admin/providers/providers.controller.js — HTTP handlers
import { handle, parseId } from '../../shared/utils/http.js';
import * as service from './providers.service.js';

// GET /api/admin/data/providers
export const list = handle(() => service.listProviders());

// GET /api/admin/data/providers/:id
export const get = handle((req) => service.getProvider(parseId(req.params.id, 'Provider')));
