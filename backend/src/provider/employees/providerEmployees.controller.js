// provider/employees/providerEmployees.controller.js — HTTP handlers
import { handle } from '../../shared/utils/http.js';
import * as service from './providerEmployees.service.js';

export const list = handle((req) => service.listEmployees(req.provider.id));
export const get = handle(async (req) => ({ employee: await service.getEmployee(req.provider.id, req.params.id) }));
export const create = handle(async (req) => ({ employee: await service.addEmployee(req.provider.id, req.body) }), 201);
export const update = handle(async (req) => ({ employee: await service.editEmployee(req.provider.id, req.params.id, req.body) }));
export const remove = handle(async (req) => {
  await service.removeEmployee(req.provider.id, req.params.id);
  return { message: 'Employee removed from the directory.' };
});
