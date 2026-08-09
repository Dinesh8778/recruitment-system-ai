const { PrismaClient } = require('@prisma/client');
const config = require('./env');
const logger = require('../utils/logger');

let prisma;

if (config.nodeEnv === 'production') {
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: config.dbUrl,
      },
    },
    log: ['error', 'warn'],
  });
} else {
  if (!global.prisma) {
    global.prisma = new PrismaClient({
      datasources: {
        db: {
          url: config.dbUrl,
        },
      },
      log: ['query', 'info', 'warn', 'error'],
    });
  }
  prisma = global.prisma;
}

// Graceful database disconnection
const disconnectDb = async () => {
  try {
    await prisma.$disconnect();
    logger.info('Database disconnected cleanly via Prisma Client.');
  } catch (error) {
    logger.error('Error disconnecting database:', error);
  }
};

// Handlers for graceful shutdown
process.on('SIGINT', async () => {
  await disconnectDb();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await disconnectDb();
  process.exit(0);
});

module.exports = prisma;
