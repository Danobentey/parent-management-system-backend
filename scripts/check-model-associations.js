/**
 * Script to check model associations for consistency
 * Run with: node scripts/check-model-associations.js
 */

const db = require('../src/models');
const logger = require('../src/utils/logger');

async function checkModelAssociations() {
  try {
    console.log('Checking model associations...');
    
    // Get all model names
    const models = Object.keys(db).filter(key => typeof db[key].associate === 'function');
    console.log(`\nFound ${models.length} models with associations:`);
    console.log(models.join(', '));
    
    // Check if PaymentTransaction and PaymentRecord models exist
    const paymentTransactionModel = db.PaymentTransaction;
    const paymentRecordModel = db.PaymentRecord;
    
    if (!paymentTransactionModel) {
      console.error('PaymentTransaction model not found!');
    } else {
      console.log('\nPaymentTransaction model found');
      console.log('Model name:', paymentTransactionModel.name);
      console.log('Table name:', paymentTransactionModel.tableName);
    }
    
    if (!paymentRecordModel) {
      console.error('PaymentRecord model not found!');
    } else {
      console.log('\nPaymentRecord model found');
      console.log('Model name:', paymentRecordModel.name);
      console.log('Table name:', paymentRecordModel.tableName);
    }
    
    // Check attributes
    if (paymentTransactionModel && paymentRecordModel) {
      console.log('\nPaymentTransaction attributes:');
      console.log(Object.keys(paymentTransactionModel.rawAttributes).join(', '));
      
      console.log('\nPaymentRecord attributes:');
      console.log(Object.keys(paymentRecordModel.rawAttributes).join(', '));
      
      // Check specific attribute types
      const txPaymentRecordIdAttr = paymentTransactionModel.rawAttributes.paymentRecordId;
      const recordIdAttr = paymentRecordModel.rawAttributes.id;
      
      if (txPaymentRecordIdAttr && recordIdAttr) {
        console.log('\nComparing foreign key data types:');
        console.log('PaymentTransaction.paymentRecordId type:', txPaymentRecordIdAttr.type.key);
        console.log('PaymentRecord.id type:', recordIdAttr.type.key);
        
        if (txPaymentRecordIdAttr.type.key !== recordIdAttr.type.key) {
          console.error('TYPE MISMATCH: PaymentTransaction.paymentRecordId and PaymentRecord.id have different types!');
        } else {
          console.log('Data types match correctly.');
        }
      }
    }
    
    console.log('\nAssociation check complete.');
    process.exit(0);
  } catch (error) {
    console.error('Error checking model associations:', error);
    process.exit(1);
  }
}

// Run the function
checkModelAssociations();
