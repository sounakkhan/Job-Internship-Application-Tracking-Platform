const express = require('express');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const Job = require('../models/Job');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/applications (Student applies to a job)
router.post('/', protect, authorizeRoles('Student'), async (req, res) => {
  try {
    const { jobId } = req.body;
    const profile = await StudentProfile.findOne({ user: req.user.id });
    if (!profile || !profile.resumePath) {
      return res.status(400).json({ message: 'Please upload a resume in your profile before applying' });
    }

    const alreadyApplied = await Application.findOne({ student: req.user.id, job: jobId });
    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied to this job' });
    }

    const application = await Application.create({
      student: req.user.id,
      job: jobId,
      resumePath: profile.resumePath,
    });
    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/applications/my (Student views own applications)
router.get('/my', protect, authorizeRoles('Student'), async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user.id })
      .populate('job', 'title location type category')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/applications/recruiter (Recruiter views applicants for their jobs)
router.get('/recruiter', protect, authorizeRoles('Recruiter'), async (req, res) => {
  try {
    const myJobs = await Job.find({ recruiter: req.user.id }).select('_id');
    const jobIds = myJobs.map((j) => j._id);

    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('student', 'name email')
      .populate('job', 'title location')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/applications/:id/status (Recruiter updates status)
router.put('/:id/status', protect, authorizeRoles('Recruiter'), async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// DELETE /api/applications/:id (Student withdraws own pending application)
router.delete('/:id', protect, authorizeRoles('Student'), async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (application.student.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to withdraw this application' });
    }

    if (application.status !== 'Applied') {
      return res.status(400).json({
        message: `Cannot withdraw application after it has been ${application.status}`,
      });
    }

    await application.deleteOne();
    res.json({ message: 'Application withdrawn successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;