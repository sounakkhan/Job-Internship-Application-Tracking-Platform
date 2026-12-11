const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/jobs?title=&skills=&location=&category=
router.get('/', async (req, res) => {
  try {
    const { title, skills, location, category } = req.query;
    const filter = {};

    if (title) filter.title = { $regex: title, $options: 'i' };
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (category) filter.category = { $regex: category, $options: 'i' };
    if (skills) filter.requiredSkills = { $in: skills.split(',').map((s) => new RegExp(s.trim(), 'i')) };

    const jobs = await Job.find(filter).populate('recruiter', 'name email').sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/jobs (Recruiter creates job)
router.post('/', protect, authorizeRoles('Recruiter'), async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, recruiter: req.user.id });
    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/jobs/:id (Recruiter updates own job)
router.put('/:id', protect, authorizeRoles('Recruiter'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own job postings' });
    }

    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/jobs/:id (Recruiter deletes/closes own job posting)
router.delete('/:id', protect, authorizeRoles('Recruiter'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own job postings' });
    }

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    res.json({ message: 'Job posting deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;