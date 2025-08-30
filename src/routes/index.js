const express = require('express');
const router = express.Router();

// Import all routes
const authRoutes = require('./auth.routes');
const parentRoutes = require('./parent.routes');
const teacherRoutes = require('./teacher.routes');
const childRoutes = require('./child.routes');
const adminRoutes = require('./admin.routes');
const classRoutes = require('./class.routes');
const subjectRoutes = require('./subject.routes');
const paymentRecordRoutes = require('./paymentRecord.routes');
const attendanceRecordRoutes = require('./attendanceRecord.routes');
const monthStatRoutes = require('./monthStat.routes');

// Register all routes
router.use('/auth', authRoutes);
router.use('/parents', parentRoutes);
router.use('/teachers', teacherRoutes);
router.use('/children', childRoutes);
router.use('/admin', adminRoutes);
router.use('/classes', classRoutes);
router.use('/subjects', subjectRoutes);
router.use('/payments', paymentRecordRoutes);
router.use('/attendance-records', attendanceRecordRoutes);
router.use('/month-stats', monthStatRoutes);

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is running'
  });
});

module.exports = router;
