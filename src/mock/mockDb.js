module.exports = {
  users: [
    { id: 1, name: 'Rajesh Kumar', mobile: '9876543210' }
  ],

  connections: [
    {
      id: 1,
      user_id: 1,
      connection_id: 'ELC2026001',
      meter_number: 'MTR2026001',
      consumer_name: 'Rajesh Kumar',
      address: '123 MG Road',
      connection_type: 'residential',
      sanctioned_load: 5,
      status: 'active'
    }
  ],

  bills: [
    {
      id: 1,
      connection_id: 1,
      bill_number: 'BILL2026011',
      bill_month: '2026-01',
      units_consumed: 170,
      total_amount: 1155,
      status: 'pending'
    }
  ],

  complaints: []
};
