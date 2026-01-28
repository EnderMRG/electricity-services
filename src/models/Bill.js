if (process.env.DB_MODE === 'mock') {
  const { bills, connections } = require('../mock/mockDb');

  module.exports = {
    findCurrentBill: async (cid) => {
      const conn = connections.find(c => c.connection_id === cid);
      return bills.find(b => b.connection_id === conn.id);
    },

    findByBillNumber: async (bn) =>
      bills.find(b => b.bill_number === bn),

    findHistory: async () => bills
  };
  return;
}

const { pool } = require('../config/database');

class Bill {
  // Find current unpaid bill
  static async findCurrentBill(connectionId) {
    const result = await pool.query(
      `SELECT b.*, c.connection_id, c.consumer_name, c.address 
       FROM electricity_bills b
       JOIN electricity_connections c ON b.connection_id = c.id
       WHERE c.connection_id = $1 AND b.status IN ('pending', 'overdue')
       ORDER BY b.bill_month DESC
       LIMIT 1`,
      [connectionId]
    );
    return result.rows[0];
  }
  
  // Find bill history
  static async findHistory(connectionId, limit = 12) {
    const connection = await pool.query(
      'SELECT id FROM electricity_connections WHERE connection_id = $1',
      [connectionId]
    );
    
    if (connection.rows.length === 0) {
      return [];
    }
    
    const result = await pool.query(
      `SELECT * FROM electricity_bills 
       WHERE connection_id = $1 
       ORDER BY bill_month DESC 
       LIMIT $2`,
      [connection.rows[0].id, limit]
    );
    return result.rows;
  }
  
  // Find bill by bill number
  static async findByBillNumber(billNumber) {
    const result = await pool.query(
      `SELECT b.*, c.connection_id, c.consumer_name, c.address 
       FROM electricity_bills b
       JOIN electricity_connections c ON b.connection_id = c.id
       WHERE b.bill_number = $1`,
      [billNumber]
    );
    return result.rows[0];
  }
  
  // Create new bill
  static async create(data) {
    const {
      connectionId, billNumber, billMonth, previousReading, currentReading,
      unitsConsumed, ratePerUnit, energyCharges, fixedCharges, totalAmount, dueDate
    } = data;
    
    const result = await pool.query(
      `INSERT INTO electricity_bills 
       (connection_id, bill_number, bill_month, previous_reading, current_reading,
        units_consumed, rate_per_unit, energy_charges, fixed_charges, total_amount,
        due_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending')
       RETURNING *`,
      [connectionId, billNumber, billMonth, previousReading, currentReading,
       unitsConsumed, ratePerUnit, energyCharges, fixedCharges, totalAmount, dueDate]
    );
    
    return result.rows[0];
  }
  
  // Update payment status
  static async markPaymentInitiated(billNumber, amount, transactionId) {
    const result = await pool.query(
      `
      UPDATE electricity_bills
      SET payment_status = 'initiated',
          payment_reference = $1,
          paid_amount = $2,
          updated_at = NOW()
      WHERE bill_number = $3
      RETURNING *
      `,
      [transactionId, amount, billNumber]
    );

    return result.rows[0];
  }
  static async confirmPayment(billNumber, success = true) {
    const status = success ? 'paid' : 'pending';
    const paymentStatus = success ? 'success' : 'failed';
    
    const result = await pool.query(
      `
      UPDATE electricity_bills
      SET status = $1,
          payment_status = $2,
          paid_at = CASE WHEN $2 = 'success' THEN NOW() ELSE NULL END,
          updated_at = NOW()
      WHERE bill_number = $3
      RETURNING *
      `,
      [status, paymentStatus, billNumber]
    );
  
    return result.rows[0];
  }
}

module.exports = Bill;