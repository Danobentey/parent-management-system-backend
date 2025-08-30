const { AttendanceRecord, Attendance, MonthStat, Child } = require('../models');
const { ApiError } = require('../utils/error.utils');
const { Op } = require('sequelize');

class AttendanceRecordService {
  /**
   * Create a new attendance record
   * @param {Object} attendanceData - Attendance record data
   * @returns {Promise<AttendanceRecord>} - Created attendance record
   */
  async createAttendanceRecord(attendanceData) {
    const { childId, date, status } = attendanceData;
    
    // Check if child exists
    const child = await Child.findByPk(childId);
    if (!child) {
      throw new ApiError(404, 'Child not found');
    }

    // Check if attendance record already exists for the date
    const existingRecord = await AttendanceRecord.findOne({
      where: {
        childId,
        date
      }
    });

    if (existingRecord) {
      throw new ApiError(409, 'Attendance record for this date already exists');
    }

    // Create attendance record
    const attendanceRecord = await AttendanceRecord.create(attendanceData);
    
    // Update aggregate attendance record
    let attendance = await Attendance.findOne({
      where: { childId }
    });
    
    // If no attendance record exists, create one
    if (!attendance) {
      attendance = await Attendance.create({
        childId,
        totalDays: 0,
        present: 0,
        absent: 0,
        late: 0
      });
    }
    
    // Update attendance stats
    attendance.totalDays += 1;
    if (status === 'present') {
      attendance.present += 1;
    } else if (status === 'absent') {
      attendance.absent += 1;
    } else if (status === 'late') {
      attendance.late += 1;
    }
    
    await attendance.save();
    
    // Update or create monthly stat
    const date_obj = new Date(date);
    const month = date_obj.getMonth() + 1; // JavaScript months are 0-indexed
    const year = date_obj.getFullYear();
    
    let monthStat = await MonthStat.findOne({
      where: {
        childId,
        month,
        year
      }
    });
    
    if (!monthStat) {
      monthStat = await MonthStat.create({
        childId,
        month,
        year,
        totalDays: 0,
        present: 0,
        absent: 0,
        late: 0
      });
    }
    
    // Update month stat
    monthStat.totalDays += 1;
    if (status === 'present') {
      monthStat.present += 1;
    } else if (status === 'absent') {
      monthStat.absent += 1;
    } else if (status === 'late') {
      monthStat.late += 1;
    }
    
    await monthStat.save();

    return attendanceRecord;
  }

  /**
   * Get all attendance records for a child
   * @param {string} childId - ID of the child
   * @param {Object} query - Query parameters
   * @returns {Promise<Array<AttendanceRecord>>} - List of attendance records
   */
  async getChildAttendanceRecords(childId, query = {}) {
    // Check if child exists
    const child = await Child.findByPk(childId);
    if (!child) {
      throw new ApiError(404, 'Child not found');
    }

    // Build query
    const whereClause = { childId };
    
    // Filter by date range if provided
    if (query.startDate && query.endDate) {
      whereClause.date = {
        [Op.between]: [query.startDate, query.endDate]
      };
    }
    
    // Filter by status if provided
    if (query.status) {
      whereClause.status = query.status;
    }

    // Get attendance records
    const attendanceRecords = await AttendanceRecord.findAll({
      where: whereClause,
      order: [['date', 'DESC']]
    });

    return attendanceRecords;
  }

  /**
   * Get an attendance record by ID
   * @param {number} id - Attendance record ID
   * @returns {Promise<AttendanceRecord>} - Attendance record
   */
  async getAttendanceRecordById(id) {
    const attendanceRecord = await AttendanceRecord.findByPk(id);
    if (!attendanceRecord) {
      throw new ApiError(404, 'Attendance record not found');
    }

    return attendanceRecord;
  }

  /**
   * Update an attendance record
   * @param {number} id - Attendance record ID
   * @param {Object} attendanceData - Attendance record data
   * @returns {Promise<AttendanceRecord>} - Updated attendance record
   */
  async updateAttendanceRecord(id, attendanceData) {
    const attendanceRecord = await AttendanceRecord.findByPk(id);
    if (!attendanceRecord) {
      throw new ApiError(404, 'Attendance record not found');
    }

    const oldStatus = attendanceRecord.status;
    const newStatus = attendanceData.status || oldStatus;
    
    // Only update if status has changed
    if (newStatus !== oldStatus) {
      // Update aggregate attendance record
      const attendance = await Attendance.findOne({
        where: { childId: attendanceRecord.childId }
      });
      
      if (attendance) {
        // Decrement old status count
        if (oldStatus === 'present') {
          attendance.present -= 1;
        } else if (oldStatus === 'absent') {
          attendance.absent -= 1;
        } else if (oldStatus === 'late') {
          attendance.late -= 1;
        }
        
        // Increment new status count
        if (newStatus === 'present') {
          attendance.present += 1;
        } else if (newStatus === 'absent') {
          attendance.absent += 1;
        } else if (newStatus === 'late') {
          attendance.late += 1;
        }
        
        await attendance.save();
      }
      
      // Update monthly stat
      const date_obj = new Date(attendanceRecord.date);
      const month = date_obj.getMonth() + 1;
      const year = date_obj.getFullYear();
      
      const monthStat = await MonthStat.findOne({
        where: {
          childId: attendanceRecord.childId,
          month,
          year
        }
      });
      
      if (monthStat) {
        // Decrement old status count
        if (oldStatus === 'present') {
          monthStat.present -= 1;
        } else if (oldStatus === 'absent') {
          monthStat.absent -= 1;
        } else if (oldStatus === 'late') {
          monthStat.late -= 1;
        }
        
        // Increment new status count
        if (newStatus === 'present') {
          monthStat.present += 1;
        } else if (newStatus === 'absent') {
          monthStat.absent += 1;
        } else if (newStatus === 'late') {
          monthStat.late += 1;
        }
        
        await monthStat.save();
      }
    }

    // Update attendance record
    await attendanceRecord.update(attendanceData);
    return attendanceRecord;
  }

  /**
   * Delete an attendance record
   * @param {number} id - Attendance record ID
   * @returns {Promise<void>}
   */
  async deleteAttendanceRecord(id) {
    const attendanceRecord = await AttendanceRecord.findByPk(id);
    if (!attendanceRecord) {
      throw new ApiError(404, 'Attendance record not found');
    }

    const { childId, status, date } = attendanceRecord;

    // Update aggregate attendance record
    const attendance = await Attendance.findOne({
      where: { childId }
    });
    
    if (attendance) {
      // Decrement counts
      attendance.totalDays -= 1;
      if (status === 'present') {
        attendance.present -= 1;
      } else if (status === 'absent') {
        attendance.absent -= 1;
      } else if (status === 'late') {
        attendance.late -= 1;
      }
      
      await attendance.save();
    }
    
    // Update monthly stat
    const date_obj = new Date(date);
    const month = date_obj.getMonth() + 1;
    const year = date_obj.getFullYear();
    
    const monthStat = await MonthStat.findOne({
      where: {
        childId,
        month,
        year
      }
    });
    
    if (monthStat) {
      // Decrement counts
      monthStat.totalDays -= 1;
      if (status === 'present') {
        monthStat.present -= 1;
      } else if (status === 'absent') {
        monthStat.absent -= 1;
      } else if (status === 'late') {
        monthStat.late -= 1;
      }
      
      await monthStat.save();
    }

    // Delete attendance record
    await attendanceRecord.destroy();
  }
}

module.exports = new AttendanceRecordService();
