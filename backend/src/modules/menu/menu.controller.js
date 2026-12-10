import * as menuService from './menu.service.js';

export async function list(req, res, next) {
  try {
    const items = await menuService.listMenuItems();
    res.status(200).json({ success: true, items });
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const item = await menuService.getMenuItem(req.params.id);
    res.status(200).json({ success: true, item });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const item = await menuService.createMenuItem(req.body);
    res.status(201).json({ success: true, item });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const item = await menuService.updateMenuItem(req.params.id, req.body);
    res.status(200).json({ success: true, item });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await menuService.deleteMenuItem(req.params.id);
    res.status(200).json({ success: true, message: 'Menu item deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
