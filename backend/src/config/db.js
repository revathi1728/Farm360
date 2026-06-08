import mongoose from 'mongoose';

/**
 * Reusable database connection function optimized for MongoDB Atlas.
 */
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error('MONGO_URI environment variable is missing in .env file');
    }

    // Mongoose configuration options suitable for MongoDB Atlas connection reliability
    const options = {
      maxPoolSize: 10,                 // Maintains up to 10 socket connections
      serverSelectionTimeoutMS: 5000,  // Keep trying to send operations for 5s before erroring
      socketTimeoutMS: 45000,          // Close sockets after 45s of inactivity
      family: 4                        // Force IPv4 to prevent MacOS DNS resolution delays
    };

    console.log('Connecting to MongoDB database...');
    const conn = await mongoose.connect(mongoUri, options);
    
    console.log(`Database Connection Success: Connected to MongoDB Atlas host ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Database Connection Failure: ${error.message}`);
    // Terminate application process immediately if connection fails
    process.exit(1);
  }
};

export default connectDB;
