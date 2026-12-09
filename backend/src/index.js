const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const app = require('./app');
const connectDatabase = require('./services/database');

const port = process.env.PORT || 5000;

async function startServer() {
  await connectDatabase();
  app.listen(port, () => {
    console.log(`GeoAssist API listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start GeoAssist API:', error);
  process.exitCode = 1;
});
