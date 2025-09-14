const express = require('express');
const {
  getForms,
  getForm,
  createForm,
  updateForm,
  deleteForm,
  getFormStats
} = require('../controllers/formController');
const { protect, authorize } = require('../middleware/auth');
const { validateForm } = require('../middleware/validation');

const router = express.Router();

// All routes are protected
router.use(protect);

// Form CRUD routes
router.route('/')
  .get(getForms)
  .post(validateForm, createForm);

router.route('/stats')
  .get(authorize('ADMIN', 'USER'), getFormStats);

router.route('/:id')
  .get(getForm)
  .put(validateForm, updateForm)
  .delete(deleteForm);

module.exports = router;
