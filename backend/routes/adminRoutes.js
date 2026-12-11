const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const RecruiterProfile = require('../models/RecruiterProfile');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all routes in this file for Admin only
router.use(protect, authorizeRoles('Admin'));

// GET /api/admin/stats (Platform overview counts)
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalStudents, totalRecruiters, totalJobs, totalApplications] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'Student' }),
      User.countDocuments({ role: 'Recruiter' }),
      Job.countDocuments(),
      Application.countDocuments(),
    ]);

    res.json({
      totalUsers,
      totalStudents,
      totalRecruiters,
      totalJobs,
      totalApplications,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/admin/users (List all users without passwords)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/admin/users/:id (Remove a user and clean up related data)
router.delete('/users/:id', async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own Admin account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'Student') {
      await StudentProfile.deleteOne({ user: user._id });
      await Application.deleteMany({ student: user._id });
    } else if (user.role === 'Recruiter') {
      await RecruiterProfile.deleteOne({ user: user._id });
      const recruiterJobs = await Job.find({ recruiter: user._id }).select('_id');
      const jobIds = recruiterJobs.map((j) => j._id);
      await Application.deleteMany({ job: { $in: jobIds } });
      await Job.deleteMany({ recruiter: user._id });
    }

    await user.deleteOne();
    res.json({ message: 'User and associated records removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/admin/jobs (List all jobs with recruiter info)
router.get('/jobs', async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate('recruiter', 'name email')
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/admin/jobs/:id (Remove any job posting and its applications)
router.delete('/jobs/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job posting not found' });
    }

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    res.json({ message: 'Job posting removed by Admin' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;