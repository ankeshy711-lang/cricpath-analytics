const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Override timeout so binary download doesn't fail on first run
process.env.MONGOMS_DOWNLOAD_TIMEOUT = '120000';

let mongod = null;

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;

    // If no real Atlas URI is provided, spin up an in-process MongoDB for development
    const isPlaceholder =
      !uri ||
      uri.includes('<username>') ||
      uri.includes('xxxxx') ||
      uri.includes('<password>');

    if (isPlaceholder) {
      console.log('⚠️  No valid MONGO_URI found – starting in-memory MongoDB for development…');
      console.log('   (First run may take 30s to download the MongoDB binary)');
      mongod = await MongoMemoryServer.create({
        instance: { dbName: 'cricpath' },
        binary: { downloadDir: require('path').join(__dirname, '../../.mongo-binaries') },
      });
      uri = mongod.getUri();
      console.log(`🧪 In-memory MongoDB ready: ${uri}`);
    }

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 30000,
      dbName: 'cricpath',
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  if (mongod) await mongod.stop();
  process.exit(0);
});

module.exports = connectDB;
