require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Passage = require('./models/Passage');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding...');

  await User.deleteMany({});
  await Passage.deleteMany({});

  const passwordHash = await bcrypt.hash('password123', 10);

  await User.create([
    { role: 'admin', name: 'Admin User', email: 'admin@dps.edu.np', password: passwordHash },
    { role: 'teacher', name: 'Teacher Sharma', email: 'teacher@dps.edu.np', password: passwordHash, house: 'Pollux' },
    {
      role: 'student',
      name: 'Aarav Thapa',
      admissionNumber: 'DPS1001',
      password: passwordHash,
      class: '6',
      section: 'A',
      rollNumber: '12',
      house: 'Pollux',
      gender: 'Male',
    },
    {
      role: 'student',
      name: 'Sita Rai',
      admissionNumber: 'DPS1002',
      password: passwordHash,
      class: '6',
      section: 'A',
      rollNumber: '13',
      house: 'Sirius',
      gender: 'Female',
    },
  ]);

  await Passage.create([
    {
      title: 'The Value of Time',
      category: 'Inspirational Quotes',
      level: 'Middle',
      text:
        'Time is the most valuable thing a person can spend. Once a moment has passed, it can never be recovered. Successful people understand this simple truth and use every hour wisely. They plan their day, focus on what matters, and avoid wasting time on things that do not help them grow.',
    },
    {
      title: 'How Computers Work',
      category: 'Technology',
      level: 'Senior',
      text:
        'A computer is an electronic device that processes information using a set of instructions called a program. It takes input from the user, performs calculations using its processor, stores data in memory, and produces output on a screen or through other devices. Modern computers are found in phones, cars, and even household appliances.',
    },
    {
      title: 'Our Beautiful Nepal',
      category: 'Nepal',
      level: 'Junior',
      text:
        'Nepal is a small country with tall mountains, green hills, and wide rivers. It is home to Mount Everest, the highest peak in the world. Nepal has many temples, festivals, and friendly people. Students in Nepal study hard and dream of a bright future for their country.',
    },
  ]);

  console.log('Seed complete.');
  console.log('Admin login: admin@dps.edu.np / password123');
  console.log('Teacher login: teacher@dps.edu.np / password123');
  console.log('Student logins: DPS1001 / password123, DPS1002 / password123');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
