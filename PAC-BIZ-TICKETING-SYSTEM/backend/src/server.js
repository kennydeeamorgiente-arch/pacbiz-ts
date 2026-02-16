require('dotenv').config();
const app = require('./app');
const { startEmailMonitoring } = require('./services/gmailService');

// Start the server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║                    IT TICKETING SYSTEM                        ║
║                                                              ║
║  Server Status: Running                                     ║
║  Port: ${PORT}                                                ║
║  Environment: ${process.env.NODE_ENV || 'development'}       ║
║  Database: ${process.env.DB_NAME || 'it_ticketing'}          ║
║                                                              ║
║  API Endpoints:                                              ║
║  GET  /api/health    - Health check                          ║
║  GET  /api/tickets   - Get all tickets                      ║
║  POST /api/tickets   - Create new ticket                    ║
║                                                              ║
║  Features:                                                   ║
║  ✓ Gmail Integration (Auto-ticket creation)                 ║
║  ✓ Shift-Aware SLA Tracking                                 ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
    `);
    
    // Start email monitoring
    startEmailMonitoring();
});
