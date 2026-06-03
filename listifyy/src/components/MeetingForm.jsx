// components/MeetingForm.js
import React, { useState } from 'react';
import axios from 'axios';
import UserList from './task/UserList';

const MeetingForm = () => {
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/meetings', { topic, date, time });
      alert('Meeting scheduled successfully!');
      console.log(response.data);
    } catch (error) {
      console.error('Failed to schedule meeting', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Discussion Topic"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        required
      />
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />

      <UserList setTeam={setTeam} team = {team}/>
      <input
        type="time"
        value={time}
        onChange={(e) => setTime(e.target.value)}
        required
      />
      <button type="submit">Schedule Meeting</button>
    </form>
  );
};

export default MeetingForm;