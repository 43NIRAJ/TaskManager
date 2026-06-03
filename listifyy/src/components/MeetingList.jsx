import React, { useState } from 'react';
import { BiMessageAltDetail } from 'react-icons/bi';
import { MdAttachFile, MdKeyboardArrowDown, MdKeyboardArrowUp, MdKeyboardDoubleArrowUp } from 'react-icons/md';
import { BGS, formatDate, PRIORITYSTYLES, TASK_TYPE } from '../utils';
import { FaList } from 'react-icons/fa';
import clsx from 'clsx';
import UserInfo from './UserInfo';
import Button from './Button';
import { meetings } from "../assets/data.js";
import ConfirmatioDialog from './Dialogs';

const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
};

const Table = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selected, setSelected] = useState(null);

  const deleteClicks = (id) => {
    setSelected(id);
    setOpenDialog(true);
  };

  const deleteHandler = () => {
    // Handle delete logic here
  };

  const startMeeting = (id) => {
    // Handle start meeting logic here
    console.log("Starting meeting with ID:", id);
  };

  const seeSummary = (id) => {
    // Handle see summary logic here
    console.log("Viewing summary for meeting with ID:", id);
  };

  const TableHeader = () => (
    <thead className="w-full border-b border-gray-300">
      <tr className="w-full text-black text-left">
        <th className="py-2">Discussion Topic</th>
        <th className="py-2">Date</th>
        <th className="py-2 line-clamp-1">Time</th>
        <th className="py-2">Duration</th>
        <th className="py-2"></th>
      </tr>
    </thead>
  );

  const TableRow = ({ meeting }) => {
    const isMeetingConducted = meeting.status === "conducted"; // Assuming `status` field exists in the meeting object

    return (
      <tr className='border-b border-gray-200 text-gray-600 hover:bg-gray-300/10'>
        {/* Discussion Topic */}
        <td className='py-2'>
          <div className='flex items-center gap-2'>
            <p className='w-full line-clamp-2 text-base text-black'>
              {meeting?.topic}
            </p>
          </div>
        </td>

        {/* Date */}
        <td className='py-2'>
          <span className='text-sm text-gray-600'>
            {formatDate(new Date(meeting?.date))}
          </span>
        </td>

        {/* Time */}
        <td className='py-2'>
          <span className='text-sm text-gray-600'>
            {meeting?.time || "N/A"}
          </span>
        </td>

        {/* Duration */}
        <td className='py-2'>
          <span className='text-sm text-gray-600'>
            {isMeetingConducted ? meeting?.duration : "N/A"}
          </span>
        </td>

        {/* Actions */}
        <td className='py-2 flex gap-2 md:gap-4 justify-end'>
          {isMeetingConducted ? (
            <Button
              className='text-blue-600 hover:text-blue-500 sm:px-0 text-sm md:text-base'
              label='See Summary'
              type='button'
              onClick={() => seeSummary(meeting._id)}
            />
          ) : (
            <Button
              className='text-green-600 hover:text-green-500 sm:px-0 text-sm md:text-base'
              label='Start Meeting'
              type='button'
              onClick={() => startMeeting(meeting._id)}
            />
          )}
        </td>
      </tr>
    );
  };

  return (
    <>
      <div className='bg-white px-2 md:px-4 pt-4 pb-9 shadow-md rounded'>
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <TableHeader />
            <tbody>
              {meetings.map((meeting, index) => (
                <TableRow key={index} meeting={meeting} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmatioDialog
        open={openDialog}
        setOpen={setOpenDialog}
        onClick={deleteHandler}
      />
    </>
  );
};

export default Table;