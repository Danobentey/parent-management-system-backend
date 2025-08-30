const chai = require('chai');
const chaiHttp = require('chai-http');
const expect = chai.expect;
const app = require('../src/index');
const jwt = require('jsonwebtoken');
const db = require('../src/models');

chai.use(chaiHttp);

describe('Payment Processing Tests', function() {
  let token;
  let parentId;
  let childId;
  let paymentRecordId;
  
  before(async function() {
    // Create test user and get authentication token
    try {
      // First get a parent user
      const parent = await db.User.findOne({
        where: { role: 'parent' },
        include: [{ model: db.Parent }]
      });
      
      if (!parent) {
        throw new Error('No parent user found in database');
      }
      
      parentId = parent.Parent.id;
      
      // Get a child associated with this parent
      const child = await db.Child.findOne({
        include: [{
          model: db.Parent,
          where: { id: parentId }
        }]
      });
      
      if (!child) {
        throw new Error('No child found for parent');
      }
      
      childId = child.id;
      
      // Find or create a payment record for testing
      let paymentRecord = await db.PaymentRecord.findOne({
        where: { 
          childId: childId,
          status: 'pending'
        }
      });
      
      if (!paymentRecord) {
        // Create a test payment record
        paymentRecord = await db.PaymentRecord.create({
          tuitionId: 1, // Assuming tuitionId 1 exists
          childId: childId,
          date: new Date(),
          term: 'First Term',
          academicYear: '2025/2026',
          amount: 1000.00,
          status: 'pending',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // One week from now
        });
      }
      
      paymentRecordId = paymentRecord.id;
      
      // Generate a token for the parent user
      token = jwt.sign(
        { 
          id: parent.id,
          email: parent.email,
          role: parent.role
        },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '1d' }
      );
      
      console.log('Test setup complete with parent ID:', parentId, 'child ID:', childId);
      
    } catch (error) {
      console.error('Error setting up test:', error);
      throw error;
    }
  });
  
  describe('POST /api/parents/children/:childId/tuition/payment', function() {
    it('should process a payment successfully', function(done) {
      const paymentData = {
        paymentRecordId: paymentRecordId,
        amount: 500.00, // Partial payment
        paymentMethod: 'credit_card',
        paymentDetails: {
          cardNumber: '**** **** **** 1234',
          expiryDate: '12/26',
          cardholderName: 'Test Parent'
        }
      };
      
      chai.request(app)
        .post(`/api/parents/children/${childId}/tuition/payment`)
        .set('Authorization', `Bearer ${token}`)
        .send(paymentData)
        .end(function(err, res) {
          expect(err).to.be.null;
          expect(res).to.have.status(200);
          expect(res.body).to.have.property('status').equal('success');
          expect(res.body).to.have.property('message').equal('Payment processed successfully');
          expect(res.body.data).to.have.property('paymentRecord');
          expect(res.body.data).to.have.property('transaction');
          expect(res.body.data).to.have.property('remainingAmount');
          done();
        });
    });
  });
  
  describe('GET /api/parents/children/:childId/tuition', function() {
    it('should show updated payment status after payment', function(done) {
      chai.request(app)
        .get(`/api/parents/children/${childId}/tuition`)
        .set('Authorization', `Bearer ${token}`)
        .end(function(err, res) {
          expect(err).to.be.null;
          expect(res).to.have.status(200);
          expect(res.body).to.have.property('status').equal('success');
          expect(res.body.data).to.have.property('summary');
          expect(res.body.data).to.have.property('paymentHistory');
          
          // Find our payment record in the response
          const updatedRecord = res.body.data.paymentHistory.find(
            record => record.id === paymentRecordId
          );
          
          expect(updatedRecord).to.exist;
          expect(['partially-paid', 'paid']).to.include(updatedRecord.status);
          done();
        });
    });
  });
});
