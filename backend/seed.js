require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Job = require('./models/Job');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // 1. Find or create the main Admin account
    let admin = await User.findOne({ email: 'admin@skillsync.com' });
    if (!admin) {
      const hashedAdminPassword = await bcrypt.hash('Admin@123', 10);
      admin = await User.create({
        name: 'SkillSync Admin',
        email: 'admin@skillsync.com',
        password: hashedAdminPassword,
        role: 'Admin',
      });
      console.log('Admin account created: admin@skillsync.com / Admin@123');
    } else {
      console.log('Admin account already exists: admin@skillsync.com');
    }

    // 2. Find or create a demo Recruiter
    let recruiter = await User.findOne({ email: 'recruiter@skillsync.com' });
    if (!recruiter) {
      const hashedPassword = await bcrypt.hash('Recruiter123', 10);
      recruiter = await User.create({
        name: 'TechCorp HR',
        email: 'recruiter@skillsync.com',
        password: hashedPassword,
        role: 'Recruiter',
      });
      console.log('Recruiter account created: recruiter@skillsync.com / Recruiter123');
    } else {
      console.log('Recruiter account already exists: recruiter@skillsync.com');
    }

    // 3. Insert sample jobs only if none exist yet (prevents duplicates on re-runs)
    const existingJobCount = await Job.countDocuments();
    if (existingJobCount === 0) {
      const sampleJobs = [
        {
          title: 'Full Stack MERN Developer Intern',
          description: 'Work with our product team to build REST APIs in Node/Express and responsive UIs in React.',
          type: 'Internship',
          category: 'Software Development',
          requiredSkills: ['React', 'Node.js', 'MongoDB', 'Express'],
          location: 'Pune / Hybrid',
          stipendOrSalary: '15,000 / month',
          recruiter: recruiter._id,
        },
        {
          title: 'Frontend React Engineer',
          description: 'Build reusable UI components, optimize client-side performance, and integrate REST APIs.',
          type: 'Full-Time',
          category: 'Frontend Development',
          requiredSkills: ['React', 'JavaScript', 'Tailwind CSS', 'REST API'],
          location: 'Bengaluru',
          stipendOrSalary: '6.5 LPA',
          recruiter: recruiter._id,
        },
        {
          title: 'Backend Node.js Developer',
          description: 'Design scalable MongoDB schemas, JWT authentication flows, and microservice endpoints.',
          type: 'Full-Time',
          category: 'Backend Development',
          requiredSkills: ['Node.js', 'Express', 'MongoDB', 'JWT'],
          location: 'Remote',
          stipendOrSalary: '7.0 LPA',
          recruiter: recruiter._id,
        },
        {
          title: 'DevOps & Cloud Intern',
          description: 'Assist with Docker containerization, CI/CD pipelines, and Linux server deployments.',
          type: 'Internship',
          category: 'DevOps',
          requiredSkills: ['Docker', 'Linux', 'Git', 'CI/CD'],
          location: 'Pune',
          stipendOrSalary: '18,000 / month',
          recruiter: recruiter._id,
        },
        {
          title: 'Data Analyst Intern',
          description: 'Analyze recruitment funnel metrics using Python, Pandas, and SQL dashboards.',
          type: 'Internship',
          category: 'Data Science',
          requiredSkills: ['Python', 'SQL', 'Pandas', 'Excel'],
          location: 'Mumbai / Remote',
          stipendOrSalary: '12,000 / month',
          recruiter: recruiter._id,
        },
      ];

      await Job.insertMany(sampleJobs);
      console.log('5 sample jobs inserted successfully!');
    } else {
      console.log(`Skipped job seeding (${existingJobCount} jobs already exist).`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seedData();