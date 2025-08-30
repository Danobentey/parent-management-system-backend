const bcrypt = require('bcrypt');
const { Sequelize, DataTypes } = require('sequelize');
const { v4: uuidv4 } = require('uuid');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Database connection
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    logging: false
  }
);

// Define User model for direct use
const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.STRING,
    allowNull: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  lastLogin: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'users'
});

// Define Admin model
const Admin = sequelize.define('Admin', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true
  },
  totalStudent: {
    type: DataTypes.BIGINT,
    defaultValue: 0
  }
}, {
  tableName: 'admins'
});

async function createAdmin() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Connected to database successfully');

    // Hash password
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    // Create or update admin user
    const [user, created] = await User.findOrCreate({
      where: { email: 'patricia.williams@amiol.edu' },
      defaults: {
        id: uuidv4(),
        firstName: 'Patricia',
        lastName: 'Williams',
        password: hashedPassword,
        role: 'admin',
        isActive: true,
        lastLogin: new Date()
      }
    });

    if (!created) {
      // Update the password if user already exists
      user.password = hashedPassword;
      await user.save();
      console.log('✅ Admin user password updated');
    } else {
      console.log('✅ Admin user created');
    }

    // Create or find admin record
    const [admin, adminCreated] = await Admin.findOrCreate({
      where: { userId: user.id },
      defaults: {
        id: uuidv4(),
        totalStudent: 128
      }
    });

    if (adminCreated) {
      console.log('✅ Admin profile created');
    } else {
      console.log('✅ Admin profile already exists');
    }

    console.log('Admin user details:');
    console.log('- ID:', user.id);
    console.log('- Email:', user.email);
    console.log('- Role:', user.role);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
    console.log('Database connection closed');
  }
}

createAdmin();