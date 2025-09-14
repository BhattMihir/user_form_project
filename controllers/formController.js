const Form = require('../models/Form');
const { validationResult } = require('express-validator');

// @desc    Get all forms
// @route   GET /api/forms
// @access  Private
const getForms = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query
    let query = {};

    // Text search
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    // Date filter
    if (req.query.startDate || req.query.endDate) {
      query.createdAt = {};
      if (req.query.startDate) {
        query.createdAt.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.createdAt.$lte = new Date(req.query.endDate);
      }
    }

    // Filter by user role (USER can only see their own forms, ADMIN can see all)
    if (req.user.role === 'USER') {
      query.createdBy = req.user.id;
    }

    // Execute query
    const forms = await Form.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Form.countDocuments(query);

    res.status(200).json({
      success: true,
      count: forms.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: {
        forms
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single form
// @route   GET /api/forms/:id
// @access  Private
const getForm = async (req, res, next) => {
  try {
    let query = { _id: req.params.id };

    // USER can only access their own forms
    if (req.user.role === 'USER') {
      query.createdBy = req.user.id;
    }

    const form = await Form.findOne(query).populate('createdBy', 'name email');

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        form
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new form
// @route   POST /api/forms
// @access  Private
const createForm = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Add user to req.body
    req.body.createdBy = req.user.id;

    const form = await Form.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Form created successfully',
      data: {
        form
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update form
// @route   PUT /api/forms/:id
// @access  Private
const updateForm = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    let query = { _id: req.params.id };

    // USER can only update their own forms
    if (req.user.role === 'USER') {
      query.createdBy = req.user.id;
    }

    const form = await Form.findOne(query);

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    // Update form
    const updatedForm = await Form.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Form updated successfully',
      data: {
        form: updatedForm
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete form
// @route   DELETE /api/forms/:id
// @access  Private
const deleteForm = async (req, res, next) => {
  try {
    let query = { _id: req.params.id };

    // USER can only delete their own forms
    if (req.user.role === 'USER') {
      query.createdBy = req.user.id;
    }

    const form = await Form.findOne(query);

    if (!form) {
      return res.status(404).json({
        success: false,
        message: 'Form not found'
      });
    }

    await Form.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Form deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get form statistics
// @route   GET /api/forms/stats
// @access  Private (Admin only)
const getFormStats = async (req, res, next) => {
  try {
    let matchQuery = {};

    // USER can only see their own stats
    if (req.user.role === 'USER') {
      matchQuery.createdBy = req.user.id;
    }

    const stats = await Form.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalForms: { $sum: 1 },
          avgCompanySize: { $avg: { $toInt: "$companySize" } }
        }
      }
    ]);

    const industryStats = await Form.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$companyIndustry",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    const locationStats = await Form.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$location",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: stats[0] || { totalForms: 0, avgCompanySize: 0 },
        industryStats,
        locationStats
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getForms,
  getForm,
  createForm,
  updateForm,
  deleteForm,
  getFormStats
};
