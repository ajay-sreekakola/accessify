require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/accessify';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Create demo user
  const existing = await User.findOne({ email: 'demo@accessify.com' });
  if (existing) {
    console.log('ℹ️  Demo user already exists — skipping creation');
  } else {
    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@accessify.com',
      password: 'demo1234',
      disabilityTypes: ['dyslexia', 'low-vision'],
      currentSettings: {
        fontFamily: 'opendyslexic',
        fontSize: 18,
        lineHeight: 2,
        letterSpacing: 2,
        wordSpacing: 6,
        contrast: 'normal',
        darkMode: false,
        readingGuide: true,
        highlightLinks: true,
        hideAds: true,
        stopAnimations: false,
        saturation: 90
      },
      presets: [
        {
          name: 'My Dyslexia Setup',
          description: 'My personalized reading configuration',
          icon: '📖',
          settings: {
            fontFamily: 'opendyslexic',
            fontSize: 18,
            lineHeight: 2,
            letterSpacing: 2,
            readingGuide: true
          }
        }
      ]
    });
    console.log('✅ Demo user created:', demoUser.email);
    console.log('   Password: demo1234');
  }

  console.log('\n🎉 Seed complete!\n');
  console.log('Demo credentials:');
  console.log('  Email:    demo@accessify.com');
  console.log('  Password: demo1234');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
