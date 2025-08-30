/**
 * Script to seed base data (admin, classes, teachers) for testing registrations
 * Run with: node scripts/seed-base-data.js
 */

const { faker } = require('@faker-js/faker');
const { sequelize } = require('../src/config/database');
const db = require('../src/models');
const bcrypt = require('bcrypt');

// Configuration
const CLASS_DATA = [
  { 
    name: 'Grade 1A', 
    grade: '1',
    section: 'A',
    academicYear: '2025-2026' 
  },
  { 
    name: 'Grade 1B', 
    grade: '1',
    section: 'B',
    academicYear: '2025-2026'
  },
  { 
    name: 'Grade 2A', 
    grade: '2',
    section: 'A',
    academicYear: '2025-2026'
  },
  { 
    name: 'Grade 2B', 
    grade: '2',
    section: 'B',
    academicYear: '2025-2026'
  },
  { 
    name: 'Grade 3A', 
    grade: '3',
    section: 'A',
    academicYear: '2025-2026'
  }
];

const TEACHER_COUNT = 5;

// Helper function to create hash
const createPasswordHash = async (password) => {
  return await bcrypt.hash(password, 10);
};

// Seed function
async function seedBaseData() {
  try {
    console.log('Starting base data seeding process...');
    
    // Use transaction to ensure data consistency
    await sequelize.transaction(async (transaction) => {
      // Only clear data if force flag is used
      const shouldForce = process.argv.includes('--force');
      
      if (shouldForce) {
        console.log('Force flag detected. Clearing existing data...');
        await clearExistingData(transaction);
      }
      
      // Create admin account
      const admin = await createAdminAccount(transaction);
      console.log('Created admin account:', admin.email);
      
      // Create teachers
      const teachers = await createTeachers(transaction);
      console.log(`Created ${teachers.length} teachers`);
      
      // Create classes
      const classes = await createClasses(transaction);
      console.log(`Created ${classes.length} classes`);
      
      // Assign teachers to classes
      await assignTeachersToClasses(teachers, classes, transaction);
      console.log('Assigned teachers to classes');
    });
    
    console.log('Base data seeding completed successfully!');
    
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
  
  // Only clear the minimal necessary data
  await db.Admin.destroy({ where: {}, transaction, force: true });
  await db.Teacher.destroy({ where: {}, transaction, force: true });
  await db.Class.destroy({ where: {}, transaction, force: true });
  await db.User.destroy({ where: { role: ['admin', 'teacher'] }, transaction, force: true });
  
  console.log('Existing data cleared');
}

// Create admin account
async function createAdminAccount(transaction) {
  // Check if admin already exists
  const existingAdmin = await db.User.findOne({ where: { role: 'admin' } });
  
  if (existingAdmin) {
    console.log('Admin user already exists:', existingAdmin.email);
    return existingAdmin;
  }
  
  const hashedPassword = await createPasswordHash('admin123');
  
  // Create user record
  const user = await db.User.create({
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@school.edu',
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

// Create teachers
async function createTeachers(transaction) {
  const teachers = [];
  
  // Check how many teachers we need to create
  const existingTeacherCount = await db.Teacher.count();
  const teachersToCreate = Math.max(0, TEACHER_COUNT - existingTeacherCount);
  
  console.log(`Found ${existingTeacherCount} existing teachers, creating ${teachersToCreate} more`);
  
  if (teachersToCreate <= 0) {
    // Fetch existing teachers
    const existingTeachers = await db.Teacher.findAll({
      include: [{ model: db.User }],
      limit: TEACHER_COUNT
    });
    
    return existingTeachers.map(teacher => ({
      teacher,
      user: teacher.User
    }));
  }
  
  for (let i = 0; i < teachersToCreate; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const email = faker.internet.email({ firstName, lastName, provider: 'school.edu' }).toLowerCase();
    const hashedPassword = await createPasswordHash('teacher123');
    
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
      qualification: faker.helpers.arrayElement(['PhD', 'Masters', 'Bachelors']),
      specialization: faker.helpers.arrayElement(['Mathematics', 'Literature', 'Physics', 'Chemistry', 'Computer Science'])
    }, { transaction });
    
    teachers.push({
      user,
      teacher
    });
  }
  
  return teachers;
}

// Create classes
async function createClasses(transaction) {
  const classes = [];
  
  // Check for existing classes
  const existingClassCount = await db.Class.count();
  
  if (existingClassCount > 0) {
    console.log(`Found ${existingClassCount} existing classes, skipping class creation`);
    // Return existing classes
    return await db.Class.findAll();
  }
  
  // Create classes from predefined data
  for (const classData of CLASS_DATA) {
    const newClass = await db.Class.create(classData, { transaction });
    classes.push(newClass);
  }
  
  return classes;
}

// Assign teachers to classes
async function assignTeachersToClasses(teachers, classes, transaction) {
  // Only assign if classes don't have teachers
  const classesWithoutTeacher = classes.filter(cls => !cls.teacherID);
  
  if (classesWithoutTeacher.length === 0) {
    console.log('All classes already have teachers assigned');
    return;
  }
  
  console.log(`Assigning teachers to ${classesWithoutTeacher.length} classes`);
  
  // Assign teachers to classes
  for (let i = 0; i < classesWithoutTeacher.length; i++) {
    const classItem = classesWithoutTeacher[i];
    const teacherIndex = i % teachers.length;
    const teacher = teachers[teacherIndex];
    
    // Set as primary teacher
    classItem.teacherID = teacher.teacher.id;
    await classItem.save({ transaction });
  }
}

// Execute the seed function
seedBaseData();
