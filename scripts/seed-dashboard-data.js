/**
 * Script to seed data for testing the admin dashboard
 * Run with: node scripts/seed-dashboard-data.js
 */

const { faker } = require('@faker-js/faker');
const { sequelize } = require('../src/config/database');
const db = require('../src/models');
const bcrypt = require('bcrypt');

// Configuration
const SEED_COUNT = {
  ADMINS: 1,
  TEACHERS: 18,
  PARENTS: 45,
  CLASSES: 5,
  SUBJECTS: 6,
  CHILDREN_PER_CLASS: [28, 32, 25, 30, 27], // Number of children in each class
  PERFORMANCES_PER_CHILD: 8, // For each subject and child
  ATTENDANCE_DAYS: 60, // School days to generate attendance for
};

// Helper function to generate random score
const getRandomScore = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Helper function to create hash
const createPasswordHash = async (password) => {
  return await bcrypt.hash(password, 10);
};

// Seed function
async function seedData() {
  try {
    console.log('Starting seeding process...');
    
    // Use transaction to ensure data consistency
    await sequelize.transaction(async (transaction) => {
      // Clear existing data
      await clearExistingData(transaction);
      
      // Create admin account
      const admin = await createAdminAccount(transaction);
      console.log('Created admin account:', admin.email);
      
      // Create subjects
      const subjects = await createSubjects(transaction);
      console.log(`Created ${subjects.length} subjects`);
      
      // Create classes
      const classes = await createClasses(transaction);
      console.log(`Created ${classes.length} classes`);
      
      // Create teachers
      const teachers = await createTeachers(transaction);
      console.log(`Created ${teachers.length} teachers`);
      
      // Assign teachers to classes and subjects
      await assignTeachersToClassesAndSubjects(teachers, classes, subjects, transaction);
      console.log('Assigned teachers to classes and subjects');
      
      // Create parents
      const parents = await createParents(transaction);
      console.log(`Created ${parents.length} parents`);
      
      // Create children and assign to classes and parents
      const children = await createChildrenAndAssignToClasses(classes, parents, transaction);
      console.log(`Created ${children.length} children`);
      
      // Create performance records
      await createPerformanceRecords(children, subjects, transaction);
      console.log('Created performance records');
      
      // Create attendance records
      await createAttendanceRecords(children, transaction);
      console.log('Created attendance records');
    });
    
    console.log('Seeding completed successfully!');
    
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    // Close the database connection
    await sequelize.close();
  }
}

// Helper function to clear existing data
async function clearExistingData(transaction) {
  console.log('Clearing existing data...');
  
  await db.AttendanceRecord.destroy({ where: {}, transaction, force: true });
  await db.Performance.destroy({ where: {}, transaction, force: true });
  await db.Attendance.destroy({ where: {}, transaction, force: true });
  await db.Child.destroy({ where: {}, transaction, force: true });
  await db.Parent.destroy({ where: {}, transaction, force: true });
  await db.Teacher.destroy({ where: {}, transaction, force: true });
  await db.Admin.destroy({ where: {}, transaction, force: true });
  await db.Class.destroy({ where: {}, transaction, force: true });
  await db.Subject.destroy({ where: {}, transaction, force: true });
  await db.User.destroy({ where: {}, transaction, force: true });
  
  console.log('Existing data cleared');
}

// Create admin account
async function createAdminAccount(transaction) {
  const hashedPassword = await createPasswordHash('admin123');
  
  // Create user record
  const user = await db.User.create({
    firstName: 'Patricia',
    lastName: 'Williams',
    email: 'patricia.williams@amiol.edu',
    password: hashedPassword,
    role: 'admin',
    isActive: true
  }, { transaction });
  
  // Create admin record
  await db.Admin.create({
    userId: user.id,
    department: 'Administration'
  }, { transaction });
  
  return user;
}

// Create subjects
async function createSubjects(transaction) {
  const subjectNames = [
    { name: 'Mathematics', description: 'Core mathematics curriculum' },
    { name: 'English Language', description: 'Language arts and literacy' },
    { name: 'Science', description: 'General science curriculum' },
    { name: 'Physics', description: 'Physics principles and applications' },
    { name: 'Chemistry', description: 'Chemical principles and experiments' },
    { name: 'Computer Science', description: 'Computer principles and programming' }
  ];
  
  const subjects = [];
  for (const subject of subjectNames) {
    const newSubject = await db.Subject.create(subject, { transaction });
    subjects.push(newSubject);
  }
  
  return subjects;
}

// Create classes
async function createClasses(transaction) {
  const classNames = ['Grade 6B', 'Grade 8A', 'Grade 10C', 'Grade 7B', 'Grade 9A'];
  
  const classes = [];
  for (const name of classNames) {
    const newClass = await db.Class.create({ name }, { transaction });
    classes.push(newClass);
  }
  
  return classes;
}

// Create teachers
async function createTeachers(transaction) {
  const teachers = [];
  
  for (let i = 0; i < SEED_COUNT.TEACHERS; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const email = faker.internet.email({ firstName, lastName, provider: 'amiol.edu' }).toLowerCase();
    const hashedPassword = await createPasswordHash('password123');
    
    // Create user
    const user = await db.User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: 'teacher',
      isActive: true
    }, { transaction });
    
    // Create teacher record
    const teacher = await db.Teacher.create({
      userId: user.id,
      department: faker.helpers.arrayElement(['Science', 'Arts', 'Mathematics', 'Languages', 'Social Sciences']),
      qualification: faker.helpers.arrayElement(['PhD', 'Masters', 'Bachelors', 'Certificate']),
      specialization: faker.helpers.arrayElement(['Mathematics', 'Literature', 'Physics', 'Chemistry', 'Computer Science', 'Biology', 'History', 'Geography']),
      joinDate: faker.date.past({ years: 5 })
    }, { transaction });
    
    teachers.push({
      user,
      teacher
    });
  }
  
  return teachers;
}

// Assign teachers to classes and subjects
async function assignTeachersToClassesAndSubjects(teachers, classes, subjects, transaction) {
  // Assign primary teachers to classes
  for (let i = 0; i < classes.length; i++) {
    const classItem = classes[i];
    const teacherIndex = i % teachers.length;
    const teacher = teachers[teacherIndex];
    
    // Set as primary teacher
    classItem.teacherID = teacher.teacher.id;
    await classItem.save({ transaction });
    
    // Associate teacher with class
    await teacher.teacher.addClass(classItem, { transaction });
  }
  
  // Assign teachers to subjects (multiple teachers per subject)
  for (const subject of subjects) {
    // Assign 2-4 teachers per subject
    const teacherCount = Math.floor(Math.random() * 3) + 2;
    const selectedTeacherIndices = [];
    
    for (let i = 0; i < teacherCount; i++) {
      let teacherIndex;
      do {
        teacherIndex = Math.floor(Math.random() * teachers.length);
      } while (selectedTeacherIndices.includes(teacherIndex));
      
      selectedTeacherIndices.push(teacherIndex);
      const teacher = teachers[teacherIndex];
      
      // Associate teacher with subject
      await teacher.teacher.addSubject(subject, { transaction });
    }
  }
}

// Create parents
async function createParents(transaction) {
  const parents = [];
  
  for (let i = 0; i < SEED_COUNT.PARENTS; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const email = faker.internet.email({ firstName, lastName }).toLowerCase();
    const hashedPassword = await createPasswordHash('password123');
    
    // Create user
    const user = await db.User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: 'parent',
      isActive: true
    }, { transaction });
    
    // Create parent record
    const parent = await db.Parent.create({
      userId: user.id,
      occupation: faker.person.jobTitle(),
      phoneNumber: faker.phone.number(),
      address: faker.location.streetAddress({ useFullAddress: true })
    }, { transaction });
    
    parents.push({
      user,
      parent
    });
  }
  
  return parents;
}

// Create children and assign to classes and parents
async function createChildrenAndAssignToClasses(classes, parents, transaction) {
  const children = [];
  let parentIndex = 0;
  
  // For each class
  for (let i = 0; i < classes.length; i++) {
    const classItem = classes[i];
    const childCount = SEED_COUNT.CHILDREN_PER_CLASS[i];
    
    // Create children for this class
    for (let j = 0; j < childCount; j++) {
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      const email = faker.internet.email({ firstName, lastName, provider: 'student.amiol.edu' }).toLowerCase();
      const hashedPassword = await createPasswordHash('password123');
      const dob = faker.date.birthdate({ min: 5, max: 18, mode: 'age' });
      
      // Create user
      const user = await db.User.create({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        role: 'child',
        isActive: true
      }, { transaction });
      
      // Create child record
      const child = await db.Child.create({
        userId: user.id,
        classID: classItem.id,
        age: new Date().getFullYear() - dob.getFullYear(),
        gender: faker.person.sex(),
        dateOfBirth: dob,
        admissionDate: faker.date.past({ years: 2 }),
        rollNumber: `${classItem.name.replace(/\D/g, '')}-${(j + 1).toString().padStart(2, '0')}`
      }, { transaction });
      
      children.push({
        user,
        child
      });
      
      // Assign child to a parent (some parents may have multiple children)
      const parent = parents[parentIndex % parents.length];
      await parent.parent.addChild(child, { transaction });
      
      // Every third child, move to the next parent
      if ((j + 1) % 3 === 0) {
        parentIndex++;
      }
    }
  }
  
  return children;
}

// Create performance records
async function createPerformanceRecords(children, subjects, transaction) {
  const terms = ['First Term', 'Second Term', 'Third Term'];
  const assessmentTypes = ['quiz', 'homework', 'exam', 'project'];
  
  // For each child
  for (const child of children) {
    // For each subject
    for (const subject of subjects) {
      // Create performances for each term
      for (const term of terms) {
        // Create multiple assessment types per term
        for (let i = 0; i < 2; i++) {
          const assessmentType = assessmentTypes[Math.floor(Math.random() * assessmentTypes.length)];
          const maxScore = 100;
          const score = getRandomScore(50, 100); // Scores between 50-100 for reasonable distribution
          
          await db.Performance.create({
            childId: child.child.id,
            subjectId: subject.id,
            term,
            assessmentType,
            score,
            maxScore,
            date: faker.date.recent({ days: 90 }),
            comments: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.7 })
          }, { transaction });
        }
      }
    }
  }
}

// Create attendance records
async function createAttendanceRecords(children, transaction) {
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - SEED_COUNT.ATTENDANCE_DAYS);
  
  // For each child
  for (const child of children) {
    // Create an attendance record
    const attendance = await db.Attendance.create({
      childId: child.child.id,
      classId: child.child.classID, // Add the classId from the child record
      totalDays: SEED_COUNT.ATTENDANCE_DAYS,
      present: 0, // Will be calculated
      absent: 0,  // Will be calculated
      late: 0     // Will be calculated
    }, { transaction });
    
    // Create daily attendance records
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;
    
    for (let day = 0; day < SEED_COUNT.ATTENDANCE_DAYS; day++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + day);
      
      // Skip weekends
      if (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
        continue;
      }
      
      // Determine status (90% present, 5% absent, 5% late)
      const random = Math.random();
      let status;
      
      if (random < 0.9) {
        status = 'present';
        presentCount++;
      } else if (random < 0.95) {
        status = 'late';
        lateCount++;
      } else {
        status = 'absent';
        absentCount++;
      }
      
      await db.AttendanceRecord.create({
        childId: child.child.id,
        attendanceId: attendance.id,
        date: currentDate,
        status,
        remark: status === 'absent' ? faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.5 }) : null
      }, { transaction });
    }
    
    // Update attendance counts
    attendance.present = presentCount;
    attendance.absent = absentCount;
    attendance.late = lateCount;
    await attendance.save({ transaction });
  }
}

// Execute the seed function
seedData();
