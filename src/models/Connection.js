if (process.env.DB_MODE === 'mock') {
  const { connections } = require('../mock/mockDb');

  module.exports = {
    findByConnectionId: async (cid) =>
      connections.find(c => c.connection_id === cid),

    findByUserId: async (uid) =>
      connections.filter(c => c.user_id === uid)
  };
  return;
}

const { pool } = require('../config/database');

class Connection {
  // Find connection by connection ID
  static async findByConnectionId(connectionId) {
    const result = await pool.query(
      'SELECT * FROM electricity_connections WHERE connection_id = $1',
      [connectionId]
    );
    return result.rows[0];
  }
  
  // Find all connections for a user
  static async findByUserId(userId) {
    const result = await pool.query(
      'SELECT * FROM electricity_connections WHERE user_id = $1 ORDER BY connected_at DESC',
      [userId]
    );
    return result.rows;
  }
  
  // Create new connection request
  static async create(data) {
    const { userId, connectionId, meterNumber, consumerName, address, connectionType, sanctionedLoad } = data;
    
    const result = await pool.query(
      `INSERT INTO electricity_connections 
       (user_id, connection_id, meter_number, consumer_name, address, connection_type, sanctioned_load, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
       RETURNING *`,
      [userId, connectionId, meterNumber, consumerName, address, connectionType, sanctionedLoad]
    );
    
    return result.rows[0];
  }
  
  // Find by internal ID
  static async findById(id) {
    const result = await pool.query(
      'SELECT * FROM electricity_connections WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }
  
  // Update connection status
  static async updateStatus(connectionId, status) {
    const result = await pool.query(
      `UPDATE electricity_connections 
       SET status = $1, updated_at = NOW()
       WHERE connection_id = $2
       RETURNING *`,
      [status, connectionId]
    );
    return result.rows[0];
  }
}

module.exports = Connection;