class BaseService {
  constructor(model) {
    this.model = model;
  }
  
  // Get all resources
  async getAll(filter = {}) {
    return await this.model.findAll({ where: filter });
  }
  
  // Get resource by ID
  async getById(id) {
    return await this.model.findByPk(id);
  }
  
  // Create new resource
  async create(data) {
    try {
      return await this.model.create(data);
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        const field = error.errors && error.errors[0] ? error.errors[0].path : 'field';
        const value = error.errors && error.errors[0] ? error.errors[0].value : '';
        
        const errorMessage = `Duplicate value: The ${field} '${value}' is already in use`;
        const appError = new Error(errorMessage);
        appError.name = 'UniqueConstraintError';
        appError.statusCode = 400;
        appError.code = 'UNIQUE_CONSTRAINT_ERROR';
        appError.field = field;
        appError.value = value;
        appError.isOperational = true;
        
        throw appError;
      }
      throw error;
    }
  }
  
  // Update resource
  async update(id, data) {
    const resource = await this.getById(id);
    if (!resource) return null;
    
    return await resource.update(data);
  }
  
  // Delete resource
  async delete(id) {
    const resource = await this.getById(id);
    if (!resource) return null;
    
    await resource.destroy();
    return true;
  }
}

module.exports = BaseService;
