const connectionService = require('../services/connectionService');
const { successResponse, errorResponse } = require('../utils/responseFormatter');

class ConnectionController {
  async getConnection(req, res) {
    try {
      const { connectionId } = req.params;
      const connection = await connectionService.getConnectionDetails(connectionId);
      
      if (!connection) {
        return errorResponse(res, 'Connection not found', 404);
      }
      
      return successResponse(res, connection, 'Connection details retrieved');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }

  async getCitizenConnections(req, res) {
    const { citizenRefId } = req.query;
    
    if (!citizenRefId) {
      return errorResponse(res, 'citizenRefId is required', 400);
    }
  
    const connections = await connectionService.getConnectionsByCitizen(citizenRefId);
    return successResponse(res, connections, 'Connections retrieved');
  }

  async requestNewConnection(req, res) {
    try {
      const connectionData = req.validatedData || req.body;
      const newConnection = await connectionService.createConnectionRequest(connectionData);
      
      return successResponse(res, newConnection, 'Connection request submitted', 201);
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }

  async getConsumptionAnalysis(req, res) {
    try {
      const { connectionId } = req.params;
      const { months = 6 } = req.query;
      
      const analysis = await connectionService.getConsumptionAnalysis(
        connectionId,
        parseInt(months)
      );
      
      return successResponse(res, analysis, 'Consumption analysis retrieved');
    } catch (error) {
      return errorResponse(res, error.message, 500);
    }
  }
}

module.exports = new ConnectionController();