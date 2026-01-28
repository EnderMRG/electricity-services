if (process.env.DB_MODE === 'mock') {
  const { complaints } = require('../mock/mockDb');

  module.exports = {
    create: async (data) => {
      complaints.push(data);
      return data;
    },
    findByConnection: async () => complaints
  };
  return;
}

const { pool } = require('../config/database');

class Complaint {
  // Create new complaint
  static async create(data) {
    const { connectionId, complaintNumber, category, priority, description } = data;
    
    const result = await pool.query(
      `INSERT INTO electricity_complaints 
       (connection_id, complaint_number, category, priority, description, status)
       VALUES ($1, $2, $3, $4, $5, 'open')
       RETURNING *`,
      [connectionId, complaintNumber, category, priority, description]
    );
    
    return result.rows[0];
  }
  
  // Find complaint by complaint number
  static async findByComplaintNumber(complaintNumber) {
    const result = await pool.query(
      `SELECT comp.*, c.connection_id, c.consumer_name, c.meter_number 
       FROM electricity_complaints comp
       JOIN electricity_connections c ON comp.connection_id = c.id
       WHERE comp.complaint_number = $1`,
      [complaintNumber]
    );
    return result.rows[0];
  }
  
  // Find complaints by connection
  static async findByConnection(connectionId, status = null) {
    const connection = await pool.query(
      'SELECT id FROM electricity_connections WHERE connection_id = $1',
      [connectionId]
    );
    
    if (connection.rows.length === 0) {
      return [];
    }
    
    let query = `
      SELECT * FROM electricity_complaints 
      WHERE connection_id = $1
    `;
    const params = [connection.rows[0].id];
    
    if (status) {
      query += ' AND status = $2';
      params.push(status);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await pool.query(query, params);
    return result.rows;
  }
  
  // Update complaint status
  static async updateStatus(complaintNumber, status, resolutionNotes = null) {
    const updates = ['status = $1', 'updated_at = NOW()'];
    const params = [status];
    let paramCount = 1;
    
    if (status === 'resolved' || status === 'closed') {
      updates.push('resolved_at = NOW()');
      
      if (resolutionNotes) {
        paramCount++;
        updates.push(`resolution_notes = $${paramCount}`);
        params.push(resolutionNotes);
      }
    }
    
    paramCount++;
    params.push(complaintNumber);
    
    const query = `
      UPDATE electricity_complaints 
      SET ${updates.join(', ')}
      WHERE complaint_number = $${paramCount}
      RETURNING *
    `;
    
    const result = await pool.query(query, params);
    return result.rows[0];
  }
}

module.exports = Complaint;