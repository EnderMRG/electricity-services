const billService = require('../services/billService');
const { successResponse, errorResponse } = require('../utils/responseFormatter');

class BillController {
  async getCurrentBill(req, res) {
    try {
      const { connectionId } = req.params;
      const bill = await billService.getCurrentBill(connectionId);
      
      if (!bill) {
        return errorResponse(res, 'No current bill found', 404);
      }
      
      return successResponse(res, bill, 'Current bill retrieved successfully');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }

  async getBillHistory(req, res) {
    try {
      const { connectionId } = req.params;
      const { limit = 12 } = req.query;
      
      const bills = await billService.getBillHistory(connectionId, parseInt(limit));
      return successResponse(res, bills, 'Bill history retrieved successfully');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }

  async getBillByNumber(req, res) {
    try {
      const { billNumber } = req.params;
      const bill = await billService.getBillByNumber(billNumber);
      
      if (!bill) {
        return errorResponse(res, 'Bill not found', 404);
      }
      
      return successResponse(res, bill, 'Bill retrieved successfully');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }

  async generateBill(req, res) {
    try {
      const billData = req.validatedData || req.body;
      const bill = await billService.generateBill(billData);
      
      return successResponse(res, bill, 'Bill generated successfully', 201);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }

  async initiatePayment(req, res) {
    const { billNumber } = req.params;
    const { amount, transactionId } = req.body;

    const bill = await billService.initiatePayment(
      billNumber,
      amount,
      transactionId
    );

    return successResponse(
      res,
      bill,
      'Payment initiated successfully'
    );
  }
  async confirmPayment(req, res) {
    const { billNumber } = req.params;
    const { success } = req.body;
    
    const bill = await billService.confirmPayment(
      billNumber,
      success
    );
  
    return successResponse(
      res,
      bill,
      'Payment status updated'
    );
  }
}

module.exports = new BillController();