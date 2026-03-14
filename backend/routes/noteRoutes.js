const router = require('express').Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const { getNotes, addNote, updateNote, deleteNote } = require('../controllers/noteController');

router.get('/', protect, requireRole('student'), getNotes);
router.post('/', protect, requireRole('student'), addNote);
router.put('/:id', protect, requireRole('student'), updateNote);
router.delete('/:id', protect, requireRole('student'), deleteNote);

module.exports = router;
