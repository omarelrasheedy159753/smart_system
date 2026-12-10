// admin/citizen-approvals/citizenApprovals.controller.js — HTTP handlers
import { handle, parseId } from '../../shared/utils/http.js';
import * as service from './citizenApprovals.service.js';

const applicationId = (req) => parseId(req.params.id, 'Application');

export const list = handle((req) => service.listApplications(req.query.status));
export const get = handle((req) => service.getApplication(applicationId(req)));
export const approve = handle((req) => service.approve(applicationId(req), req.admin.id));
export const reject = handle((req) => service.reject(applicationId(req), req.admin.id, req.body));
export const resendEmail = handle((req) => service.resendEmail(applicationId(req)));

// GET /:id/document — streams the uploaded ID (not JSON)
export async function document(req, res, next) {
  try {
    const { file, mimeType, extension } = await service.openIdDocument(applicationId(req));
    res.set({
      'Content-Type': mimeType,
      'Content-Length': file.size,
      'Content-Disposition': `inline; filename="national-id-${req.params.id}${extension}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    await new Promise((resolve, reject) => { file.stream.on('error', reject).on('end', resolve).pipe(res); });
  } catch (err) {
    next(err);
  }
}
