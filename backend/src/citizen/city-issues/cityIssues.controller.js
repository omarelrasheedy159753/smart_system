// modules/city-issues/cityIssues.controller.js — HTTP handlers for issue reports
import * as cityIssuesService from './cityIssues.service.js';

// POST /api/city-issues  (JSON, or multipart with up to 5 "photos")
export async function createIssue(req, res, next) {
  try {
    const issue = await cityIssuesService.reportIssue(req.user.id, req.body, req.files || []);
    res.status(201).json({
      success: true,
      issue,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/city-issues/:id/images/:imageId
export async function getIssueFile(req, res, next) {
  try {
    await cityIssuesService.sendOwnFile(req.user.id, req.params.id, req.params.imageId, res);
  } catch (err) {
    next(err);
  }
}
