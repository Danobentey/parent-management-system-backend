/**
 * Script to seed teacher data for testing
 * Run with: node scripts/seed-teachers.js
 */

const { faker } = require('@faker-js/faker');
const { sequelize } = require('../src/config/database');
const db = require('../src/models');
const bcrypt = require('bcrypt');

// Configuration
const TEACHER_COUNT = 10;

// Helper function to create hash
const createPasswordHash = async (password) => {
  return await bcrypt.hash(password, 10);
};

// Seed function
async function seedTeachers() {
  try {
    console.log('Starting teacher seeding process...');
    
    // Use transaction to ensure data consistency
    await sequelize.transaction(async (transaction) => {
      // Check if teachers already exist
      const existingTeacherCount = await db.Teacher.count({}, { transaction });
      
      if (existingTeacherCount > 0) {
        console.log(`${existingTeacherCount} teachers already exist in the database.`);
        const shouldContinue = process.argv.includes('--force');
        
        if (shouldContinue) {
          console.log('Force flag detected. Clearing existing teachers...');
          await db.Teacher.destroy({ where: {}, transaction });
          await db.User.destroy({ where: { role: 'teacher' }, transaction });
        } else {
          console.log('Use --force flag to overwrite existing teachers.');
          return;
        }
      }
      
      // Create teachers
      const teachers = [];
      
      for (let i = 0; i < TEACHER_COUNT; i++) {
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
      
      console.log(`Created ${teachers.length} teachers:`);
      teachers.forEach(teacher => {
        console.log(`ID: ${teacher.teacher.id}, Name: ${teacher.user.firstName} ${teacher.user.lastName}, Email: ${teacher.user.email}`);
      });
    });
    
    console.log('Teacher seeding completed successfully!');
    
  } catch (error) {
    console.error('Error during teacher seeding:', error);
  } finally {
    // Close the database connection
    await sequelize.close();
  }
}

// Execute the seed function
seedTeachers();
