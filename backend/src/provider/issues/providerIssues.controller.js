// provider/issues/providerIssues.controller.js — HTTP handlers
import { handle } from '../../shared/utils/http.js';
import * as service from './providerIssues.service.js';

export const list = handle(async (req) => ({ issues: await service.listIssues(req.provider.id, req.query) }));
export const availability = handle(async (req) => ({ employees: await service.getAvailability(req.provider.id, req.query) }));
export const get = handle(async (req) => ({ issue: await service.getIssue(req.provider.id, req.params.id) }));
export const assign = handle(async (req) => ({ issue: await service.assignIssue(req.provider.id, req.params.id, req.body) }));

export async function image(req, res, next) {
  try {
    await service.sendFile(req.provider.id, req.params.id, req.params.imageId, res);
  } catch (err) {
    next(err);
  }
}
