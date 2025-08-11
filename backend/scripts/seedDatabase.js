const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Lead = require('../models/Lead');
const Call = require('../models/Call');
const logger = require('../utils/logger');

const seedDatabase = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    logger.info('Connected to MongoDB for seeding');

    // Clear existing data
    await User.deleteMany({});
    await Lead.deleteMany({});
    await Call.deleteMany({});
    logger.info('Cleared existing data');

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@neuorial.com',
      password: 'Admin123!',
      role: 'admin'
    });

    // Create manager user
    const managerUser = await User.create({
      name: 'Sarah Johnson',
      email: 'manager@neuorial.com',
      password: 'Manager123!',
      role: 'manager'
    });

    // Create sales rep users
    const repUsers = await User.create([
      {
        name: 'Mike Chen',
        email: 'rep1@neuorial.com',
        password: 'Rep123!',
        role: 'rep'
      },
      {
        name: 'Emily Davis',
        email: 'rep2@neuorial.com',
        password: 'Rep123!',
        role: 'rep'
      }
    ]);

    logger.info('Created users');

    // Create sample leads
    const sampleLeads = [
      {
        name: 'Michael Rodriguez',
        email: 'michael@techcorp.com',
        phone: '+1-555-123-4567',
        company: 'TechCorp Solutions',
        industry: 'technology',
        status: 'qualified',
        qualificationScore: 92,
        priority: 'high',
        assignedTo: repUsers[0]._id,
        budget: { amount: 50000, currency: 'USD', timeline: '3-6 months' },
        painPoints: 'Manual data entry processes consuming 20+ hours weekly',
        tags: ['Enterprise', 'Hot Lead'],
        notes: 'Very interested in automation solutions. CEO decision maker.',
        createdBy: managerUser._id,
        decisionMaker: true
      },
      {
        name: 'Dr. Sarah Chen',
        email: 'sarah@healthplus.com',
        phone: '+1-555-234-5678',
        company: 'HealthPlus Medical',
        industry: 'healthcare',
        status: 'qualified',
        qualificationScore: 88,
        priority: 'high',
        assignedTo: repUsers[1]._id,
        budget: { amount: 75000, currency: 'USD', timeline: '1-2 months' },
        painPoints: 'Patient scheduling system outdated, staff overwhelmed',
        tags: ['Healthcare', 'Budget Confirmed'],
        notes: 'Follow-up demo scheduled for next week.',
        createdBy: managerUser._id,
        decisionMaker: true
      },
      {
        name: 'Jennifer Walsh',
        email: 'jennifer@retailmax.com',
        phone: '+1-555-345-6789',
        company: 'RetailMax Inc',
        industry: 'retail',
        status: 'contacted',
        qualificationScore: 65,
        priority: 'medium',
        assignedTo: repUsers[0]._id,
        budget: { amount: 25000, currency: 'USD', timeline: '3-4 months' },
        painPoints: 'Inventory management chaotic, customer service slow',
        tags: ['SMB', 'Warm'],
        notes: 'Proposal sent. Waiting for internal review.',
        createdBy: managerUser._id,
        decisionMaker: false
      },
      {
        name: 'Robert Kim',
        email: 'robert@financefirst.com',
        phone: '+1-555-456-7890',
        company: 'FinanceFirst LLC',
        industry: 'finance',
        status: 'new',
        qualificationScore: 45,
        priority: 'medium',
        budget: { amount: 15000, currency: 'USD', timeline: '4-6 months' },
        painPoints: 'Client onboarding takes too long, manual document processing',
        tags: ['Finance', 'Potential'],
        notes: 'Needs to discuss with partners before proceeding.',
        createdBy: managerUser._id,
        decisionMaker: false
      },
      {
        name: 'Lisa Thompson',
        email: 'lisa@manufacturingpro.com',
        phone: '+1-555-567-8901',
        company: 'ManufacturingPro',
        industry: 'manufacturing',
        status: 'converted',
        qualificationScore: 95,
        priority: 'high',
        assignedTo: repUsers[1]._id,
        budget: { amount: 150000, currency: 'USD', timeline: '6+ months' },
        painPoints: 'Production scheduling inefficient, quality control needs automation',
        tags: ['Enterprise', 'Closed Won'],
        notes: 'Contract signed. Implementation starting next month.',
        createdBy: managerUser._id,
        decisionMaker: true
      }
    ];

    const createdLeads = await Lead.create(sampleLeads);
    logger.info(`Created ${createdLeads.length} sample leads`);

    // Create sample calls
    const sampleCalls = [
      {
        leadId: createdLeads[0]._id,
        twilioCallSid: 'CA' + Math.random().toString(36).substr(2, 32),
        status: 'completed',
        direction: 'outbound',
        startTime: new Date(Date.now() - 3600000), // 1 hour ago
        endTime: new Date(Date.now() - 3300000), // 55 minutes ago
        duration: 300, // 5 minutes
        conversation: [
          {
            speaker: 'ai',
            message: 'Hi Michael, this is Sam from Neuorial. I hope I\'m catching you at a good time. I understand you\'re the CEO at TechCorp Solutions, and I wanted to discuss how we might help streamline your business operations.',
            timestamp: new Date(Date.now() - 3600000)
          },
          {
            speaker: 'prospect',
            message: 'Hi Sam, yes I have a few minutes. We\'ve actually been looking at automation solutions for our data entry processes. What exactly does Neuorial offer?',
            timestamp: new Date(Date.now() - 3580000)
          }
        ],
        qualificationData: {
          score: 92,
          budgetDiscussed: true,
          timelineDiscussed: true,
          painPointsIdentified: true,
          decisionMakerConfirmed: true,
          nextSteps: 'Schedule technical demo for next week'
        },
        sentiment: {
          overall: 'positive',
          score: 0.8
        },
        outcome: 'qualified',
        cost: 0.75,
        initiatedBy: managerUser._id,
        notes: 'Excellent prospect. Very engaged and has clear pain points.'
      },
      {
        leadId: createdLeads[1]._id,
        twilioCallSid: 'CA' + Math.random().toString(36).substr(2, 32),
        status: 'completed',
        direction: 'outbound',
        startTime: new Date(Date.now() - 7200000), // 2 hours ago
        endTime: new Date(Date.now() - 6900000), // 1h 55m ago
        duration: 420, // 7 minutes
        conversation: [
          {
            speaker: 'ai',
            message: 'Hello Dr. Chen, this is Sam from Neuorial. I\'m calling to discuss how AI automation could help streamline your medical practice operations. Do you have a few minutes to chat?',
            timestamp: new Date(Date.now() - 7200000)
          },
          {
            speaker: 'prospect',
            message: 'Hi Sam, yes I can spare a few minutes. We\'ve been struggling with our patient scheduling system lately.',
            timestamp: new Date(Date.now() - 7180000)
          }
        ],
        qualificationData: {
          score: 88,
          budgetDiscussed: true,
          timelineDiscussed: true,
          painPointsIdentified: true,
          decisionMakerConfirmed: true,
          nextSteps: 'Send healthcare-specific case studies'
        },
        sentiment: {
          overall: 'positive',
          score: 0.7
        },
        outcome: 'qualified',
        cost: 1.05,
        initiatedBy: managerUser._id,
        notes: 'Healthcare compliance requirements discussed. Interested in HIPAA-compliant solution.'
      }
    ];

    const createdCalls = await Call.create(sampleCalls);
    logger.info(`Created ${createdCalls.length} sample calls`);

    // Update leads with call history
    for (let i = 0; i < createdCalls.length; i++) {
      await Lead.findByIdAndUpdate(
        createdCalls[i].leadId,
        { 
          $push: { callHistory: createdCalls[i]._id },
          lastContactDate: createdCalls[i].startTime
        }
      );
    }

    logger.info('Database seeded successfully!');
    logger.info('Sample login credentials:');
    logger.info('Admin: admin@neuorial.com / Admin123!');
    logger.info('Manager: manager@neuorial.com / Manager123!');
    logger.info('Rep 1: rep1@neuorial.com / Rep123!');
    logger.info('Rep 2: rep2@neuorial.com / Rep123!');

    process.exit(0);
  } catch (error) {
    logger.error('Database seeding failed:', error);
    process.exit(1);
  }
};

// Run seeding if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;