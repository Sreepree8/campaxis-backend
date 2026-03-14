const router = require('express').Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const { getSkills, addSkill, updateSkill, deleteSkill } = require('../controllers/skillController');

router.get('/', protect, requireRole('student'), getSkills);
router.post('/', protect, requireRole('student'), addSkill);
router.put('/:index', protect, requireRole('student'), updateSkill);
router.delete('/:index', protect, requireRole('student'), deleteSkill);

module.exports = router;
