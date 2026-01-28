const Bill = require('../models/Bill');
const Connection = require('../models/Connection');

class BillService {
  async getCurrentBill(connectionId) {
    return await Bill.findCurrentBill(connectionId);
  }

  async getBillHistory(connectionId, limit = 12) {
    return await Bill.findHistory(connectionId, limit);
  }

  async getBillByNumber(billNumber) {
    return await Bill.findByBillNumber(billNumber);
  }

  async generateBill(billData) {
    const {
      connectionId,
      billMonth,
      currentReading,
      previousReading
    } = billData;

    // Find connection
    const connection = await Connection.findByConnectionId(connectionId);
    
    if (!connection) {
      throw new Error('Connection not found');
    }

    // Validate readings
    if (currentReading < previousReading) {
      throw new Error('Current reading cannot be less than previous reading');
    }

    // Calculate bill
    const unitsConsumed = currentReading - previousReading;
    const ratePerUnit = parseFloat(process.env.RATE_PER_UNIT) || 6.5;
    const fixedCharges = parseFloat(process.env.FIXED_CHARGE) || 50;
    
    const energyCharges = unitsConsumed * ratePerUnit;
    const totalAmount = energyCharges + fixedCharges;

    // Generate bill number
    const billNumber = `EB${Date.now()}${connection.id}`;
    
    // Calculate due date (15 days from now)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 15);

    return await Bill.create({
      connectionId: connection.id,
      billNumber,
      billMonth,
      previousReading,
      currentReading,
      unitsConsumed,
      ratePerUnit,
      energyCharges,
      fixedCharges,
      totalAmount,
      dueDate
    });
  }

  async initiatePayment(billNumber, amount, transactionId) {
    return await Bill.markPaymentInitiated(
      billNumber,
      amount,
      transactionId
    );
  }
  
  async confirmPayment(billNumber, success) {
    return await Bill.confirmPayment(billNumber, success);
  }
}

module.exports = new BillService();