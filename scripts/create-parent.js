require('dotenv').config();
const { sequelize } = require('../src/config/database');
const db = require('../src/models');
const logger = require('../src/utils/logger');

/**
 * Script to create a test parent with a child for development and testing
 * Usage: node scripts/create-parent.js
 */
async function createTestParent() {
  try {
    logger.info('Creating test parent and child...');
    
    // Get all model attributes for debugging
    logger.info('Class model attributes:', Object.keys(db.Class.rawAttributes));
    
    // Create a test class first
    try {
      const testClass = await db.Class.create({
        name: 'Class 5A',
        grade: '5th Grade',
        section: 'A',
        academicYear: '2024-2025'
      });
      logger.info('Class created successfully:', testClass.id);
    } catch (error) {
      logger.error('Error creating class:', error.message);
      if (error.errors) {
        error.errors.forEach(err => {
          logger.error('- Field:', err.path, 'Message:', err.message);
        });
      }
      throw error;
    }
    
    logger.info(`Created test class: ${testClass.name}`);
    
    // Create some test subjects
    const subjects = await Promise.all([
      db.Subject.create({
        name: 'Mathematics',
        description: 'General mathematics curriculum for 5th grade',
        grade: '5th Grade',
        trend: 'stable',
        lastUpdated: new Date()
      }),
      db.Subject.create({
        name: 'English',
        description: 'English language and literature for 5th grade',
        grade: '5th Grade',
        trend: 'up',
        lastUpdated: new Date()
      }),
      db.Subject.create({
        name: 'Science',
        description: 'General science for 5th grade including biology, physics and chemistry basics',
        grade: '5th Grade',
        trend: 'stable',
        lastUpdated: new Date()
      })
    ]);
    
    logger.info(`Created ${subjects.length} test subjects`);
    
    // Create parent user
    const parentUser = await db.User.create({
      firstName: 'Test',
      lastName: 'Parent',
      email: 'parent@example.com',
      password: 'password123',  // in production, use a secure password
      role: 'parent'
    });
    
    // Create parent profile
    const parent = await db.Parent.create({
      userId: parentUser.id,
      phone: '555-123-4567',
      address: '123 Parent St, Testville, TS 12345'
    });
    
    logger.info(`Created test parent: ${parentUser.firstName} ${parentUser.lastName} (${parentUser.email})`);
    
    // Create child user
    const childUser = await db.User.create({
      firstName: 'Test',
      lastName: 'Child',
      email: 'child@example.com',
      password: 'password123',  // in production, use a secure password
      role: 'child'
    });
    
    // Create child profile
    const child = await db.Child.create({
      userId: childUser.id,
      age: 10,
      classID: testClass.id,
      enrollmentDate: new Date(),
      emergencyContact: '555-987-6543'
    });
    
    logger.info(`Created test child: ${childUser.firstName} ${childUser.lastName} (${childUser.email})`);
    
    // Link child to parent
    await parent.addChild(child);
    logger.info('Linked child to parent');
    
    // Create class-subject relationships
    for (const subject of subjects) {
      await db.ClassSubject.create({
        classId: testClass.id,
        subjectId: subject.id,
        teacherName: 'Various Teachers'
      });
    }
    
    // Add attendance summary record
    const today = new Date();
    
    // Create an attendance summary for the child
    const attendanceSummary = await db.Attendance.create({
      childId: child.id,
      classId: testClass.id,
      totalDays: 30,
      presentDays: 24,
      absentDays: 4,
      lateDays: 2,
      attendanceRate: 86.67
    });
    
    // Add detailed attendance records
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      
      // Randomly decide status (80% present, 15% absent, 5% late)
      let status;
      const rand = Math.random();
      if (rand < 0.8) {
        status = 'present';
      } else if (rand < 0.95) {
        status = 'absent';
      } else {
        status = 'late';
      }
      
      await db.AttendanceRecord.create({
        childId: child.id,
        attendanceId: attendanceSummary.id,
        date,
        status,
        timeIn: status !== 'absent' ? '07:45' : null,
        timeOut: status !== 'absent' ? '15:30' : null,
        notes: status === 'late' ? 'Parent called to notify late arrival' : null
      });
    }
    
    logger.info('Created attendance summary and 30 attendance records');
    
    // Add some test performance records for each subject
    for (const subject of subjects) {
      // Create 5 test records per subject with random scores
      for (let i = 0; i < 5; i++) {
        const date = new Date();
        date.setDate(today.getDate() - (i * 7)); // One per week
        
        // Random score between 65 and 100
        const score = Math.floor(Math.random() * 36) + 65;
        
        // Types of assessments
        const assessmentTypes = ['quiz', 'homework', 'exam', 'project', 'exam'];
        
        await db.Performance.create({
          childId: child.id,
          subjectId: subject.id,
          date,
          score,
          maxScore: 100,
          term: 'Term 2',
          attendanceId: attendanceSummary.id,
          assessmentType: assessmentTypes[i],
          comments: score > 85 
            ? 'Excellent work!' 
            : score > 75 
              ? 'Good effort, keep improving.' 
              : 'Needs more practice.'
        });
      }
    }
    
    logger.info(`Created ${subjects.length * 5} performance records`);
    
    // Create some tuition records
    const terms = ['Term 1', 'Term 2', 'Term 3'];
    
    for (const term of terms) {
      // Calculate paid amount based on term
      let totalFees = 500.00;
      let paidAmount = 0;
      
      if (term === 'Term 1') {
        paidAmount = 500.00; // Fully paid
      } else if (term === 'Term 2') {
        paidAmount = 250.00; // Partially paid
      } else {
        paidAmount = 0; // Not paid
      }
      
      // Create the tuition record
      const tuition = await db.Tuition.create({
        childId: child.id,
        totalFees,
        paidAmount,
        term,
        academicYear: '2024-2025'
      });
      
      // Create payment records if applicable
      if (paidAmount > 0) {
        // For Term 1 (fully paid)
        if (term === 'Term 1') {
          const paymentDate = new Date();
          paymentDate.setMonth(paymentDate.getMonth() - 3); // 3 months ago
          
          await db.PaymentRecord.create({
            tuitionId: tuition.id,
            amount: totalFees,
            date: paymentDate,
            term: term,
            status: 'paid',
            dueDate: new Date(paymentDate.getTime() - (15 * 24 * 60 * 60 * 1000)), // 15 days before payment
            paidDate: paymentDate,
            paymentMethod: 'online'
          });
        } 
        // For Term 2 (partially paid)
        else if (term === 'Term 2') {
          const paymentDate = new Date();
          paymentDate.setMonth(paymentDate.getMonth() - 1); // 1 month ago
          
          await db.PaymentRecord.create({
            tuitionId: tuition.id,
            amount: paidAmount,
            date: paymentDate,
            term: term,
            status: 'paid',
            dueDate: new Date(paymentDate.getTime() - (15 * 24 * 60 * 60 * 1000)), // 15 days before payment
            paidDate: paymentDate,
            paymentMethod: 'bank transfer'
          });
        }
      }
    }
    
    logger.info(`Created ${terms.length} tuition records`);
    
    logger.info('Test parent and child created successfully with sample data!');
    logger.info('Parent login: parent@example.com / password123');
    
    process.exit(0);
  } catch (error) {
    logger.error('Failed to create test parent:', error);
    process.exit(1);
  }
}

// Run the script
createTestParent();
