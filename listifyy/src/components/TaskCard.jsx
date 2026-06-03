import clsx from "clsx";
import React, { useState } from "react";
import { IoMdAdd } from "react-icons/io";
import {
  MdKeyboardArrowDown,
  MdKeyboardArrowUp,
  MdKeyboardDoubleArrowUp,
} from "react-icons/md";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

import {
  BGS,
  PRIORITYSTYLES,
  TASK_TYPE,
  formatDate,
} from "../utils/index.js";
import UserInfo from "./UserInfo.jsx";
import { VscDash } from "react-icons/vsc";
import TaskDialog from "./task/TaskDialog.jsx";
import TaskColor from "./task/TaskColor.jsx";
import TaskAssets from "./task/TaskAssets.jsx";
import AddSubTask from "./task/AddSubTask.jsx";
import { GiDiscussion } from "react-icons/gi";
import AddMeeting from "../components/AddMeeting.jsx"
import { useGetTeamListQuery } from "../redux/slices/api/userApiSlice.js";


const ICONS = {
  high: <MdKeyboardDoubleArrowUp />,
  medium: <MdKeyboardArrowUp />,
  low: <MdKeyboardArrowDown />,
  normal: <VscDash />,
};

const TaskCard = ({ task }) => {
  const { data, isLoading } = useGetTeamListQuery();
  const { user } = useSelector((state) => state.auth);
  const [subTaskOpen, setSubTaskOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  
  return (
    <>
      <div className='w-full h-fit bg-white shadow-md p-4 rounded'>
        <div className='w-full flex justify-between'>
          <div
            className={clsx(
              "flex flex-1 gap-1 items-center text-sm font-medium",
              PRIORITYSTYLES[task?.priority]
            )}
          >
            <span className='text-lg'>{ICONS[task?.priority]}</span>
            <span className='uppercase'>{task?.priority} Priority</span>
          </div>
          <TaskDialog task={task} />
        </div>
        <>
          <Link to={`/task/${task._id}`}>
            <div className='flex items-center gap-2'>
              <TaskColor className={TASK_TYPE[task.stage]} />
              <h4 className=' line-clamp-1 text-black'>
                {task?.title}
              </h4>
            </div>
          </Link>
          <span className='text-sm text-gray-600 '>
            {formatDate(new Date(task?.date))}
          </span>
        </>

        <div className='w-full border-t border-gray-200  my-2' />
        <div className='flex items-center justify-between mb-2'>
          <TaskAssets
            activities={task?.activities?.length}
            subTasks={task?.subTasks}
            assets={task?.assets?.length}
          />

          <div className='flex flex-row-reverse'>
            {task?.team?.length > 0 &&
              task?.team?.map((m, index) => (
                <div
                  key={index}
                  className={clsx(
                    "w-7 h-7 rounded-full text-white flex items-center justify-center text-sm -mr-1",
                    BGS[index % BGS?.length]
                  )}
                >
                  <UserInfo user={m} />
                </div>
              ))}
          </div>
        </div>

        {/* subtasks */}
        {task?.subTasks?.length > 0 ? (
          <div className='py-4 border-t border-gray-200 '>
            <h5 className='text-base line-clamp-1 text-black'>
              {task?.subTasks[0].title}
            </h5>

            <div className='p-4 space-x-8'>
              <span className='text-sm text-gray-600 '>
                {formatDate(new Date(task?.subTasks[0]?.date))}
              </span>
              <span className='bg-blue-600/10 px-3 py-1 rounded-full text-blue-700 font-medium'>
                {task?.subTasks[0]?.tag}
              </span>
            </div>
          </div>
        ) : (
          <div>
            <div className='py-4 border-t border-gray-200'>
              <span className='text-gray-500'>No Sub-Task</span>
            </div>
          </div>
        )}
      <div className="flex gap-1">
        <div className='w-full pb-2'>
          <button 
              onClick={() => setSubTaskOpen(true)}
              disabled ={false}
              //disabled needs to be changed
              className="w-full flex gap-2 items-center text-sm text-gray-500 font-semibold disabled:cursor-not-allowed disabled:text-gray-300">
                <IoMdAdd className=" text-lg" />
              <span className="hover:text-blue-700 hover:underline">ADD SUBTASK</span>
            </button>
        </div>
          <div>
            <button 
              onClick={() => setMeetingOpen(true)}
              disabled ={false}
              //disabled needs to be changed
              className="w-full flex gap-2 items-center text-sm text-gray-500 font-semibold disabled:cursor-not-allowed disabled:text-gray-300">
                <GiDiscussion className=" text-lg" />
              <span className="hover:text-blue-700 hover:underline">MEETINGS</span>
            </button>
          </div>
        </div>
      </div>

      <AddSubTask open={subTaskOpen} setOpen={setSubTaskOpen} id={task._id} />
      <AddMeeting open= {meetingOpen} setOpen= {setMeetingOpen} id= {task._id}/>

    </>
  );
};

export default TaskCard;


// import React from "react";

// const TaskCard = (props) => {
//   // Add console.log to see what props are being received
//   console.log("TaskCard props:", props);
  
//   const task = props.task || props.tasks;
  
//   // Return a simple render to verify something is showing
//   return (
//     <div className='w-full h-fit bg-white dark:bg-[#1f1f1f] shadow-md p-4 rounded'>
//       <h4 className='text-black dark:text-white'>
//         {task?.title || "No Title Available"}
//       </h4>
//       <p className='text-gray-600 dark:text-gray-400'>
//         Priority: {task?.priority || "Unknown"}
//       </p>
//       <p className='text-sm text-gray-500'>
//         ID: {task?._id || "No ID"}
//       </p>
//     </div>
//   );
// };

// export default TaskCard;