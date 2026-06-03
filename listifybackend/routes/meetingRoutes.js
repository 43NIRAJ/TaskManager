import express from 'express';
import { createMeeting, getAllMeetings} from '../controllers/meetingController.js';

const router = express.Router();

router.post('/meetings', createMeeting);
router.get('/meetings', getAllMeetings);

export default router;