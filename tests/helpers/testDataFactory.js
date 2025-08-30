const { faker } = require('@faker-js/faker');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../src/models');

class TestDataFactory {
  static async createUser(overrides = {}) {
    const userData = {
      id: faker.string.uuid(),
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email(),
      password: await bcrypt.hash('password123', 10),
      role: 'parent',
      isActive: true,
      ...overrides
    };
    
    return db.User.create(userData);
  }
  
  static async createAdmin(overrides = {}) {
    const user = await this.createUser({ role: 'admin', ...overrides });
    const admin = await db.Admin.create({
      userId: user.id,
      totalStudent: 0
    });
    
    return { user, admin };
  }
  
  static async createTeacher(overrides = {}) {
    const user = await this.createUser({ role: 'teacher', ...overrides });
    const teacher = await db.Teacher.create({
      userId: user.id,
      department: faker.company.name(),
      qualification: 'Bachelor',
      specialization: faker.word.adjective(),
      joinDate: faker.date.past(),
      totalStudent: 0
    });
    
    return { user, teacher };
  }
  
  static async createParent(overrides = {}) {
    const user = await this.createUser({ role: 'parent', ...overrides });
    const parent = await db.Parent.create({
      userId: user.id,
      phone: faker.phone.number(),
      address: faker.location.streetAddress()
    });
    
    return { user, parent };
  }
  
  static async createChild(classId, overrides = {}) {
    const user = await this.createUser({ role: 'child', ...overrides });
    const child = await db.Child.create({
      userId: user.id,
      classID: classId,
      age: faker.number.int({ min: 5, max: 18 }),
      gender: faker.person.sex(),
      dateOfBirth: faker.date.past({ years: 18 }),
      admissionDate: faker.date.past({ years: 1 }),
      rollNumber: faker.string.alphanumeric(10)
    });
    
    return { user, child };
  }
  
  static async createClass(overrides = {}) {
    const classData = {
      name: `Grade ${faker.number.int({ min: 1, max: 12 })}-${faker.string.alpha({ length: 1, casing: 'upper' })}`,
      grade: faker.number.int({ min: 1, max: 12 }).toString(),
      section: faker.string.alpha({ length: 1, casing: 'upper' }),
      academicYear: '2025',
      ...overrides
    };
    
    return db.Class.create(classData);
  }
  
  static async createSubject(overrides = {}) {
    const subjectData = {
      name: faker.word.noun(),
      description: faker.lorem.sentence(),
      grade: faker.number.int({ min: 1, max: 12 }).toString(),
      trend: 'stable',
      ...overrides
    };
    
    return db.Subject.create(subjectData);
  }
  
  static generateJWT(user) {
    return jwt.sign(
      { 
        id: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET || 'test-secret',
      { expiresIn: '1d' }
    );
  }
  
  static async createFullTestSetup() {
    // Create classes
    const class1 = await this.createClass({ name: 'Grade 6-A', grade: '6', section: 'A' });
    const class2 = await this.createClass({ name: 'Grade 7-B', grade: '7', section: 'B' });
    
    // Create admin
    const { user: adminUser, admin } = await this.createAdmin({ 
      email: 'admin@test.com' 
    });
    
    // Create teachers
    const { user: teacher1User, teacher: teacher1 } = await this.createTeacher({ 
      email: 'teacher1@test.com' 
    });
    const { user: teacher2User, teacher: teacher2 } = await this.createTeacher({ 
      email: 'teacher2@test.com' 
    });
    
    // Create parents
    const { user: parent1User, parent: parent1 } = await this.createParent({ 
      email: 'parent1@test.com' 
    });
    const { user: parent2User, parent: parent2 } = await this.createParent({ 
      email: 'parent2@test.com' 
    });
    
    // Create children
    const { user: child1User, child: child1 } = await this.createChild(class1.id, { 
      email: 'child1@test.com' 
    });
    const { user: child2User, child: child2 } = await this.createChild(class2.id, { 
      email: 'child2@test.com' 
    });
    
    // Create subjects
    const math = await this.createSubject({ name: 'Mathematics', grade: '6' });
    const science = await this.createSubject({ name: 'Science', grade: '6' });
    
    return {
      classes: { class1, class2 },
      users: {
        admin: adminUser,
        teacher1: teacher1User,
        teacher2: teacher2User,
        parent1: parent1User,
        parent2: parent2User,
        child1: child1User,
        child2: child2User
      },
      entities: {
        admin,
        teacher1,
        teacher2,
        parent1,
        parent2,
        child1,
        child2
      },
      subjects: { math, science }
    };
  }
}

module.exports = TestDataFactory;
