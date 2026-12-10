// admin/citizens/citizens.controller.js — HTTP handlers
import { handle, parseId } from '../../shared/utils/http.js';
import * as service from './citizens.service.js';

// GET /api/admin/data/citizens
export const list = handle(() => service.listCitizens());

// GET /api/admin/data/citizens/:id
export const get = handle((req) => service.getCitizen(parseId(req.params.id, 'Citizen')));
