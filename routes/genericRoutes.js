const express = require("express");
const controller = require("../controllers/genericController");
const config = require("../config/entityConfig");
const router = express.Router();

if (config.listCalculationPath) {
  router.get(`${config.routePath}${config.listCalculationPath}`, (req, res) => controller.getListCalculation(req, res));
}
router.get(config.routePath, (req, res) => controller.getAll(req, res));
router.get(`${config.routePath}/:id`, (req, res) => controller.findById(req, res));
router.post(config.routePath, (req, res) => controller.create(req, res));
router.put(`${config.routePath}/:id`, (req, res) => controller.update(req, res));
router.delete(`${config.routePath}/:id`, (req, res) => controller.delete(req, res));

module.exports = router;
