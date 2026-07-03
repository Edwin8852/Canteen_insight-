import comboService from './combo.service.js';
import { successResponse } from '../../shared/utils/response.js';

class ComboController {
  createCombo = async (req, res, next) => {
    try {
      const combo = await comboService.createCombo(req.body, req.user.id);
      successResponse(res, 201, 'Combo created successfully', combo);
    } catch (error) {
      next(error);
    }
  };

  getAllCombos = async (req, res, next) => {
    try {
      const combos = await comboService.getAllCombos();
      successResponse(res, 200, 'Combos retrieved successfully', combos);
    } catch (error) {
      next(error);
    }
  };

  getComboById = async (req, res, next) => {
    try {
      const combo = await comboService.getComboById(req.params.id);
      successResponse(res, 200, 'Combo retrieved successfully', combo);
    } catch (error) {
      next(error);
    }
  };

  updateCombo = async (req, res, next) => {
    try {
      const combo = await comboService.updateCombo(req.params.id, req.body, req.user.id);
      successResponse(res, 200, 'Combo updated successfully', combo);
    } catch (error) {
      next(error);
    }
  };

  deleteCombo = async (req, res, next) => {
    try {
      await comboService.deleteCombo(req.params.id);
      successResponse(res, 200, 'Combo deleted successfully');
    } catch (error) {
      next(error);
    }
  };
}

export default new ComboController();
