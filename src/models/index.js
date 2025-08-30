const { Sequelize } = require('sequelize');
const { sequelize } = require('../config/database');

// Initialize db object
const db = {
  sequelize,
  Sequelize
};

// Import models
db.User = require('./user.model')(sequelize, Sequelize);
db.Admin = require('./admin.model')(sequelize, Sequelize);
db.Teacher = require('./teacher.model')(sequelize, Sequelize);
db.Parent = require('./parent.model')(sequelize, Sequelize);
db.Child = require('./child.model')(sequelize, Sequelize);
db.Class = require('./class.model')(sequelize, Sequelize);
db.Subject = require('./subject.model')(sequelize, Sequelize);
db.ClassSubject = require('./classSubject.model')(sequelize, Sequelize);
db.Performance = require('./performance.model')(sequelize, Sequelize);
db.Tuition = require('./tuition.model')(sequelize, Sequelize);
db.Attendance = require('./attendance.model')(sequelize, Sequelize);
db.PaymentRecord = require('./paymentRecord.model')(sequelize, Sequelize);
db.AttendanceRecord = require('./attendanceRecord.model')(sequelize, Sequelize);
db.MonthStat = require('./monthStat.model')(sequelize, Sequelize);
db.PaymentTransaction = require('./payment-transaction.model')(sequelize, Sequelize);

// Define associations
Object.keys(db).forEach(modelName => {
  if (db[modelName] && db[modelName].associate) {
    db[modelName].associate(db);
  }
});

module.exports = db;
