const { catchAsync } = require('../utils/error.utils');

class BaseController {
  constructor(service) {
    this.service = service;
    
    // Bind methods to this instance
    this.getAll = this.getAll.bind(this);
    this.getById = this.getById.bind(this);
    this.create = this.create.bind(this);
    this.update = this.update.bind(this);
    this.delete = this.delete.bind(this);
  }

  // Get all resources
  getAll = catchAsync(async (req, res) => {
    const filter = req.query || {};
    const results = await this.service.getAll(filter);
    
    res.status(200).json({
      status: 'success',
      results: results.length,
      data: results
    });
  });

  // Get resource by ID
  getById = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await this.service.getById(id);
    
    if (!result) {
      return res.status(404).json({
        status: 'fail',
        message: `Resource with ID ${id} not found`
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  // Create new resource
  create = catchAsync(async (req, res) => {
    const result = await this.service.create(req.body);
    
    res.status(201).json({
      status: 'success',
      data: result
    });
  });

  // Update resource
  update = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await this.service.update(id, req.body);
    
    if (!result) {
      return res.status(404).json({
        status: 'fail',
        message: `Resource with ID ${id} not found`
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: result
    });
  });

  // Delete resource
  delete = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await this.service.delete(id);
    
    if (!result) {
      return res.status(404).json({
        status: 'fail',
        message: `Resource with ID ${id} not found`
      });
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Resource deleted successfully'
    });
  });
}

module.exports = BaseController;
