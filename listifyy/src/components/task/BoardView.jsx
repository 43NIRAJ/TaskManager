// import TaskCard from "./TaskCard";

// const BoardView = ({ tasks }) => {
//   return (
//     <div className='w-full py-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 2xl:gap-10'>
//       {tasks?.map((task, index) => (
//         <TaskCard task={task} key={index} />
//       ))}
//     </div>
//   );
// };

// export default BoardView;


import React from "react";
import TaskCard from "./TaskCard";

const BoardView = ({ tasks }) => {
  // Add debugging to see what's being passed
  console.log("BoardView received tasks:", tasks);
  
  return (
    <div className='w-full py-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 2xl:gap-10'>
      {tasks && tasks.length > 0 ? (
        tasks.map((task, index) => (
          <TaskCard key={index} task={task} />
        ))
      ) : (
        <div className="col-span-3 text-center py-10 text-gray-500">
          No tasks available
        </div>
      )}
    </div>
  );
};

export default BoardView;