const complaintService = require('../services/complaintService');
const { successResponse, errorResponse } = require('../utils/responseFormatter');

class ComplaintController {
  async registerComplaint(req, res) {
    try {
      const complaintData = req.validatedData || req.body;
      const complaint = await complaintService.createComplaint(complaintData);
      
      return successResponse(res, complaint, 'Complaint registered successfully', 201);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }

  async getComplaint(req, res) {
    try {
      const { complaintNumber } = req.params;
      const complaint = await complaintService.getComplaintByNumber(complaintNumber);
      
      if (!complaint) {
        return errorResponse(res, 'Complaint not found', 404);
      }
      
      return successResponse(res, complaint, 'Complaint details retrieved');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }

  async getConnectionComplaints(req, res) {
    try {
      const { connectionId } = req.params;
      const { status } = req.query;
      
      const complaints = await complaintService.getComplaintsByConnection(
        connectionId,
        status
      );
      
      return successResponse(res, complaints, 'Complaints retrieved successfully');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }

  async updateComplaintStatus(req, res) {
    try {
      const { complaintNumber } = req.params;
      const { status, resolutionNotes } = req.validatedData || req.body;
      
      const updatedComplaint = await complaintService.updateComplaintStatus(
        complaintNumber,
        status,
        resolutionNotes
      );
      
      return successResponse(res, updatedComplaint, 'Complaint status updated');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }
}

module.exports = new ComplaintController();