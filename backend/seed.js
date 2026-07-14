import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { faker } from '@faker-js/faker';
import User from './models/User.js';
import Lead from './models/Lead.js';
import connectDB from './config/db.js';

dotenv.config();

connectDB();

const seedData = async () => {
  try {
    await Lead.deleteMany();
    await User.deleteMany();

    const createdUser = await User.create({
      name: 'Admin User',
      email: 'admin@leadflow.com',
      password: 'password123', // Will be hashed by pre-save hook
    });

    const adminId = createdUser._id;

    const leads = [];
    const statuses = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Converted', 'Lost'];
    const sources = ['Website', 'Facebook', 'Instagram', 'LinkedIn', 'Google Ads', 'Referral', 'Manual', 'Other'];
    const priorities = ['Low', 'Medium', 'High'];

    for (let i = 0; i < 100; i++) {
      leads.push({
        fullName: faker.person.fullName(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        company: faker.company.name(),
        designation: faker.person.jobTitle(),
        source: faker.helpers.arrayElement(sources),
        website: faker.internet.url(),
        country: faker.location.country(),
        status: faker.helpers.arrayElement(statuses),
        priority: faker.helpers.arrayElement(priorities),
        budget: faker.number.int({ min: 1000, max: 100000 }),
        expectedDealSize: faker.number.int({ min: 1000, max: 50000 }),
        notes: faker.lorem.paragraph(),
        assignedTo: adminId,
        tags: [faker.word.adjective(), faker.word.noun()],
      });
    }

    await Lead.insertMany(leads);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

seedData();
