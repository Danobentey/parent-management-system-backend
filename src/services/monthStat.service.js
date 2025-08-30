const { MonthStat, Child } = require('../models');
const { ApiError } = require('../utils/error.utils');
const { Op } = require('sequelize');

class MonthStatService {
  /**
   * Get monthly statistics for a child
   * @param {string} childId - ID of the child
   * @param {Object} query - Query parameters (month, year)
   * @returns {Promise<Array<MonthStat>>} - List of monthly statistics
   */
  async getChildMonthStats(childId, query = {}) {
    // Check if child exists
    const child = await Child.findByPk(childId);
    if (!child) {
      throw new ApiError(404, 'Child not found');
    }

    // Build query
    const whereClause = { childId };
    
    // Filter by month and year if provided
    if (query.month) {
      whereClause.month = query.month;
    }
    
    if (query.year) {
      whereClause.year = query.year;
    } else {
      // Default to current year if not specified
      whereClause.year = new Date().getFullYear();
    }

    // Get monthly statistics
    const monthStats = await MonthStat.findAll({
      where: whereClause,
      order: [['year', 'DESC'], ['month', 'DESC']]
    });

    return monthStats;
  }

  /**
   * Get a monthly statistic by ID
   * @param {number} id - MonthStat ID
   * @returns {Promise<MonthStat>} - Monthly statistic
   */
  async getMonthStatById(id) {
    const monthStat = await MonthStat.findByPk(id);
    if (!monthStat) {
      throw new ApiError(404, 'Monthly statistic not found');
    }

    return monthStat;
  }

  /**
   * Get class monthly statistics
   * @param {number} classId - ID of the class
   * @param {Object} query - Query parameters (month, year)
   * @returns {Promise<Object>} - Class monthly statistics
   */
  async getClassMonthStats(classId, query = {}) {
    // Find all children in the class
    const children = await Child.findAll({
      where: { classID: classId }
    });
    
    if (!children || children.length === 0) {
      return {
        classId,
        month: query.month || new Date().getMonth() + 1,
        year: query.year || new Date().getFullYear(),
        childCount: 0,
        stats: {
          totalDays: 0,
          present: 0,
          absent: 0,
          late: 0,
          attendanceRate: 0
        }
      };
    }
    
    // Build query for month stats
    const whereClause = {
      childId: {
        [Op.in]: children.map(child => child.id)
      }
    };
    
    // Filter by month and year if provided
    if (query.month) {
      whereClause.month = query.month;
    }
    
    if (query.year) {
      whereClause.year = query.year;
    } else {
      // Default to current year if not specified
      whereClause.year = new Date().getFullYear();
    }
    
    // Get all month stats for children in the class
    const monthStats = await MonthStat.findAll({
      where: whereClause
    });
    
    // Calculate aggregate statistics
    const aggregateStats = monthStats.reduce((acc, stat) => {
      acc.totalDays = Math.max(acc.totalDays, stat.totalDays); // Use max since all should have same number of days
      acc.present += stat.present;
      acc.absent += stat.absent;
      acc.late += stat.late;
      return acc;
    }, {
      totalDays: 0,
      present: 0,
      absent: 0,
      late: 0
    });
    
    // Calculate attendance rate
    const totalPossibleDays = aggregateStats.totalDays * children.length;
    const attendanceRate = totalPossibleDays > 0 
      ? ((aggregateStats.present + aggregateStats.late) / totalPossibleDays) * 100 
      : 0;
    
    return {
      classId,
      month: query.month || null,
      year: query.year || new Date().getFullYear(),
      childCount: children.length,
      stats: {
        ...aggregateStats,
        attendanceRate: parseFloat(attendanceRate.toFixed(2))
      }
    };
  }

  /**
   * Create a new monthly statistic
   * @param {Object} data - Monthly statistic data
   * @returns {Promise<MonthStat>} - Created monthly statistic
   */
  async createMonthStat(data) {
    // Check if child exists
    if (data.childId) {
      const child = await Child.findByPk(data.childId);
      if (!child) {
        throw new ApiError(404, 'Child not found');
      }
    }

    // Check if month stat already exists for this child, month, and year
    if (data.childId && data.month && data.year) {
      const existingStat = await MonthStat.findOne({
        where: {
          childId: data.childId,
          month: data.month,
          year: data.year
        }
      });

      if (existingStat) {
        throw new ApiError(400, 'Monthly statistic already exists for this child in this month and year');
      }
    }

    // Create the monthly statistic
    const monthStat = await MonthStat.create(data);
    return monthStat;
  }

  /**
   * Update a monthly statistic
   * @param {number} id - MonthStat ID
   * @param {Object} data - Updated monthly statistic data
   * @returns {Promise<MonthStat>} - Updated monthly statistic
   */
  async updateMonthStat(id, data) {
    const monthStat = await MonthStat.findByPk(id);
    if (!monthStat) {
      throw new ApiError(404, 'Monthly statistic not found');
    }

    // Update the monthly statistic
    await monthStat.update(data);
    return monthStat;
  }

  /**
   * Delete a monthly statistic
   * @param {number} id - MonthStat ID
   * @returns {Promise<void>}
   */
  async deleteMonthStat(id) {
    const monthStat = await MonthStat.findByPk(id);
    if (!monthStat) {
      throw new ApiError(404, 'Monthly statistic not found');
    }

    await monthStat.destroy();
  }
}

module.exports = new MonthStatService();
