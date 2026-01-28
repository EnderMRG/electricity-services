const Connection = require('../models/Connection');
const Bill = require('../models/Bill');

class ConnectionService {
  async getConnectionDetails(connectionId) {
    return await Connection.findByConnectionId(connectionId);
  }

  async getConnectionsByUser(userId) {
    return await Connection.findByUserId(userId);
  }

  async createConnectionRequest(connectionData) {
    const {
      userId,
      consumerName,
      address,
      connectionType,
      sanctionedLoad
    } = connectionData;

    // Generate connection ID and meter number
    const connectionId = `ELC${Date.now()}${userId}`;
    const meterNumber = `MTR${Date.now()}`;

    return await Connection.create({
      userId,
      connectionId,
      meterNumber,
      consumerName,
      address,
      connectionType,
      sanctionedLoad
    });
  }

  async getConsumptionAnalysis(connectionId, months = 6) {
    const connection = await Connection.findByConnectionId(connectionId);

    if (!connection) {
      throw new Error('Connection not found');
    }

    const bills = await Bill.findHistory(connectionId, months);

    if (bills.length === 0) {
      return {
        months: 0,
        totalConsumption: 0,
        averageConsumption: 0,
        totalAmount: 0,
        monthlyData: []
      };
    }

    const totalConsumption = bills.reduce(
      (sum, bill) => sum + parseFloat(bill.units_consumed), 
      0
    );
    const averageConsumption = totalConsumption / bills.length;
    const totalAmount = bills.reduce(
      (sum, bill) => sum + parseFloat(bill.total_amount), 
      0
    );

    return {
      months: bills.length,
      totalConsumption: totalConsumption.toFixed(2),
      averageConsumption: averageConsumption.toFixed(2),
      totalAmount: totalAmount.toFixed(2),
      monthlyData: bills.map(bill => ({
        month: bill.bill_month,
        units: parseFloat(bill.units_consumed),
        amount: parseFloat(bill.total_amount)
      }))
    };
  }
}

module.exports = new ConnectionService();