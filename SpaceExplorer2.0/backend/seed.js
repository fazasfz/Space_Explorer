require('dotenv').config();
const mongoose = require('mongoose');
const Observation = require('./models/Observation');

const seedData = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Observation.deleteMany({});

  console.log('🧹 Cleaning old database sectors...');

  await Observation.create([
    {
      objectName: 'Orion Nebula (M42)',
      objectType: 'Nebula',
      constellation: 'Orion',
      locationName: 'Murree Hills, Pakistan',
      equipment: 'William Optics ZenithStar 73',
      seeing: 'excellent',
      bortleScale: 4,
      notes: 'Stunning nebulosity visible with OIII filter. Trapezium resolved cleanly at 120x.',
      rating: 5
    },
    {
      objectName: 'Jupiter',
      objectType: 'Planet',
      locationName: 'Lahore, Pakistan',
      equipment: 'Celestron 8-inch SCT',
      seeing: 'good',
      bortleScale: 6,
      notes: 'Great belt detail visible with all four Galilean moons clearly resolved.',
      rating: 4
    }
  ]);

  console.log('🧪 Database Collections Seeded Successfully!');
  process.exit();
};

seedData();
