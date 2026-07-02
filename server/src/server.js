const app = require('./app');
const { sequelize } = require('./models');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    logger.info('Connected to MySQL database.');

    // In a production app you'd use migrations instead of sync(),
    // but for this project sync() keeps setup to a single command.
    await sequelize.sync();
    logger.info('Database models synchronized.');

    app.listen(PORT, () => {
      logger.info(`NextStop API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
