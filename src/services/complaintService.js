const Complaint = require('../models/Complaint');

class ComplaintService {
  async createComplaint(complaintData) {
    const {
      connectionId,
      category,
      priority,
      description
    } = complaintData;

    // Generate complaint number
    const complaintNumber = `CMP${Date.now()}`;

    return await Complaint.create({
      connectionId,
      complaintNumber,
      category,
      priority,
      description
    });
  }

  async getComplaintByNumber(complaintNumber) {
    return await Complaint.findByComplaintNumber(complaintNumber);
  }

  async getComplaintsByConnection(connectionId, status = null) {
    return await Complaint.findByConnection(connectionId, status);
  }

  async updateComplaintStatus(complaintNumber, status, resolutionNotes = null) {
    return await Complaint.updateStatus(complaintNumber, status, resolutionNotes);
  }
}

module.exports = new ComplaintService();
