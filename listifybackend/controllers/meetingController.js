import Meeting from '../models/meeting.js';

const createMeeting = async (req, res) => {
  try {
    const { topic, date, time } = req.body;
    const meeting = new Meeting({ topic, date, time });
    await meeting.save();
    res.status(201).json({ message: 'Meeting created successfully', meeting });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create meeting' });
  }
};

// Get all meetings
const getAllMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find().populate('participants', 'name'); // Populate participant details if needed
    res.status(200).json(meetings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
};

export {createMeeting, getAllMeetings};