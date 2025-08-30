/**
 * Script to seed class data for testing
 * Run with: node scripts/seed-classes.js
 */

const { sequelize } = require('../src/config/database');
const db = require('../src/models');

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
  },
  { 
    name: 'Grade 3B', 
    grade: '3',
    section: 'B',
    academicYear: '2025-2026'
  },
  { 
    name: 'Grade 4A', 
    grade: '4',
    section: 'A',
    academicYear: '2025-2026'
  },
  { 
    name: 'Grade 4B', 
    grade: '4',
    section: 'B',
    academicYear: '2025-2026'
  },
  { 
    name: 'Grade 5A', 
    grade: '5',
    section: 'A',
    academicYear: '2025-2026'
  },
  { 
    name: 'Grade 5B', 
    grade: '5',
    section: 'B',
    academicYear: '2025-2026'
  }
];

// Seed function
async function seedClasses() {
  try {
    console.log('Starting class seeding process...');
    
    // Use transaction to ensure data consistency
    await sequelize.transaction(async (transaction) => {
      // Check if classes already exist
      const existingClassCount = await db.Class.count({}, { transaction });
      
      if (existingClassCount > 0) {
        console.log(`${existingClassCount} classes already exist in the database.`);
        const shouldContinue = process.argv.includes('--force');
        
        if (shouldContinue) {
          console.log('Force flag detected. Clearing existing classes...');
          await db.Class.destroy({ where: {}, transaction });
        } else {
          console.log('Use --force flag to overwrite existing classes.');
          return;
        }
      }
      
      // Create classes
      const createdClasses = [];
      for (const classData of CLASS_DATA) {
        const newClass = await db.Class.create(classData, { transaction });
        createdClasses.push(newClass);
      }
      
      console.log(`Created ${createdClasses.length} classes:`);
      createdClasses.forEach(cls => {
        console.log(`ID: ${cls.id}, Name: ${cls.name}, Grade: ${cls.grade}, Section: ${cls.section}`);
      });
    });
    
    console.log('Class seeding completed successfully!');
    
  } catch (error) {
    console.error('Error during class seeding:', error);
  } finally {
    // Close the database connection
    await sequelize.close();
  }
}

// Execute the seed function
seedClasses();
