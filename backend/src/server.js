import app from './app.js';
import connectDB from './config/db.js';
import { initSchedulers } from './services/cron.js';
import User from './models/User.js';

const PORT = process.env.PORT || 5000;

/**
 * Initializes database connection, seeds initial admin if needed, and boots up the Express web server listener.
 */
const startServer = async () => {
  try {
    // 1. Establish database connection (aborts process if Atlas is down)
    await connectDB();

    // 2. Initialize scheduled cron tasks
    initSchedulers();

    // 3. Seed initial administrator if not present
    const adminEmail = 'admin@farm360.com';
    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      console.log('Seeding initial administrator user...');
      await User.create({
        name: 'Farm360 Administrator',
        email: adminEmail,
        password: 'AdminPassword360!',
        role: 'SUPER_ADMIN',
        isActive: true
      });
      console.log('Initial administrator user seeded successfully.');
    } else {
      console.log('Administrator user already exists.');
    }

    // 4. Bind to local or production HTTP port
    app.listen(PORT, () => {
      console.log(`Farm360 Server running in ${process.env.NODE_ENV || 'production'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start Farm360 Server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
