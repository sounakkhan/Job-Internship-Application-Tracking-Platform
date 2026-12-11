const express = require('express');
const StudentProfile = require('../models/StudentProfile');
const RecruiterProfile = require('../models/RecruiterProfile');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// GET /api/profile/me
router.get('/me', protect, async (req, res) => {
  try {
    if (req.user.role === 'Student') {
      const profile = await StudentProfile.findOne({ user: req.user.id }).populate('user', 'name email');
      return res.json(profile);
    }
    const profile = await RecruiterProfile.findOne({ user: req.user.id }).populate('user', 'name email');
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/profile
router.put('/', protect, async (req, res) => {
  try {
    if (req.user.role === 'Student') {
      const { skills, education, phone } = req.body;
      const profile = await StudentProfile.findOneAndUpdate(
        { user: req.user.id },
        { skills, education, phone },
        { new: true, upsert: true }
      );
      return res.json(profile);
    }

    if (req.user.role === 'Recruiter') {
      const { companyName, companyDescription, website } = req.body;
      const profile = await RecruiterProfile.findOneAndUpdate(
        { user: req.user.id },
        { companyName, companyDescription, website },
        { new: true, upsert: true }
      );
      return res.json(profile);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/profile/resume
router.post('/resume', protect, authorizeRoles('Student'), upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please upload a resume file' });

    const resumePath = `uploads/${req.file.filename}`;
    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user.id },
      { resumePath },
      { new: true, upsert: true }
    );
    res.json({ message: 'Resume uploaded successfully', resumePath: profile.resumePath });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;