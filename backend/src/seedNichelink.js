const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const { User, Roles, SubscriptionTiers } = require('./models/User');
const Community = require('./models/Community');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nichelink';

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected. Seeding NicheLink demo data…');

  // Admin
  const adminEmail = 'admin@nichelink.dev';
  const adminUsername = 'admin';
  const adminPasswordHash = await bcrypt.hash('admin1234', 10);

  await User.deleteMany({ email: { $in: [adminEmail, 'pro@nichelink.dev', 'free@nichelink.dev'] } });
  await Community.deleteMany({ slug: { $in: ['saas-developers', 'digital-nomads', 'technical-writers-pro'] } });

  const admin = await User.create({
    username: adminUsername,
    email: adminEmail,
    passwordHash: adminPasswordHash,
    displayName: 'NicheLink Admin',
    role: Roles.Admin,
    subscriptionTier: SubscriptionTiers.Pro,
  });

  const free = await User.create({
    username: 'freeuser',
    email: 'free@nichelink.dev',
    passwordHash: await bcrypt.hash('free1234', 10),
    displayName: 'Free Member',
    role: Roles.FreeMember,
    subscriptionTier: SubscriptionTiers.Free,
  });

  const pro = await User.create({
    username: 'prouser',
    email: 'pro@nichelink.dev',
    passwordHash: await bcrypt.hash('pro1234', 10),
    displayName: 'Pro Member',
    role: Roles.ProMember,
    subscriptionTier: SubscriptionTiers.Pro,
  });

  const communities = await Community.insertMany([
    {
      name: 'SaaS Developers',
      slug: 'saas-developers',
      description: 'Build, ship, and scale SaaS products.',
      isProOnly: false,
      createdBy: admin._id,
      members: [admin._id, free._id, pro._id],
    },
    {
      name: 'Digital Nomads',
      slug: 'digital-nomads',
      description: 'Remote work, travel, visas, and life on the move.',
      isProOnly: false,
      createdBy: admin._id,
      members: [admin._id, pro._id],
    },
    {
      name: 'Technical Writers (Pro)',
      slug: 'technical-writers-pro',
      description: 'Exclusive tribe for Pro technical writers.',
      isProOnly: true,
      createdBy: admin._id,
      members: [admin._id, pro._id],
    },
  ]);

  await User.updateMany(
    { _id: { $in: [admin._id, free._id, pro._id] } },
    { $addToSet: { joinedCommunities: { $each: communities.map((c) => c._id) } } }
  );

  console.log('Seeded users:');
  console.log('- admin@nichelink.dev / admin1234 (Admin)');
  console.log('- free@nichelink.dev / free1234 (Free)');
  console.log('- pro@nichelink.dev / pro1234 (Pro)');
  console.log('Seeded communities:', communities.map((c) => c.slug).join(', '));

  await mongoose.disconnect();
  console.log('Done.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

