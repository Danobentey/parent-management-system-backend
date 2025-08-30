const db = require('../src/models');

async function checkAdminUser() {
  try {
    // Find admin user
    const admin = await db.User.findOne({
      where: { role: 'admin', email: 'patricia.williams@amiol.edu' }
    });
    
    if (!admin) {
      console.log('❌ Admin user not found in database');
      return;
    }
    
    console.log('✅ Admin user found:');
    console.log('- Email:', admin.email);
    console.log('- First name:', admin.firstName);
    console.log('- Last name:', admin.lastName);
    console.log('- Role:', admin.role);
    console.log('- Active:', admin.isActive);
    
    // Test password
    const isPasswordValid = await admin.comparePassword('admin123');
    console.log('- Password valid:', isPasswordValid);
    
  } catch (error) {
    console.error('Error checking admin user:', error);
  } finally {
    process.exit();
  }
}

checkAdminUser();