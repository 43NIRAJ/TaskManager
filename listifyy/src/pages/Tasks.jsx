import { useState } from 'react';
import { FaList } from 'react-icons/fa';
import { IoMdAdd } from 'react-icons/io';
import { MdGridView } from 'react-icons/md';
import { useParams } from 'react-router-dom';
import BoardView from '../components/BoardView';
import Button from '../components/Button';
import Loading from '../components/Loader.jsx';
import Tabs from '../components/Tabs';
import AddTask from '../components/task/AddTask.jsx';
import Table from '../components/task/Table.jsx';
import TaskTitle from '../components/TaskTitle';
import Title from '../components/Title';
import { useGetAllTaskQuery } from '../redux/slices/api/taskApiSlice.js';
import { useSelector } from 'react-redux';

const TABS = [
  { title: "Board View", icon: <MdGridView/>},
  { title: "List View", icon: <FaList/>},
];

const TASK_TYPE = {
  todo : "bg-blue-600",
  "in progress": "bg-yellow-600",
  completed: "bg-green-600",
};

const Tasks = () => {
  const params = useParams();
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.isAdmin;
  const userRole = user?.role;
  const userId = user?._id;
 
  const status = params?.status || "";

  const {data, isLoading} = useGetAllTaskQuery({
    strQuery: status, 
    isTrashed: "", 
    search: "",
  });

   const filteredTasks = isAdmin 
    ? data?.tasks 
    : data?.tasks?.filter(task => 
        task.team?.some(member => member._id === userId) ||
        task.activities?.some(activity => activity.by === userId)
      );


  return isLoading ? ( 
  <div className="py-10">
    <Loading/>
  </div>
  ):(
  <div className="w-full">
    <div className="flex items-center justify-between mb-4">
      <Title title={status ? `${status} Tasks` : "Tasks"}/>
      {
        !status && (isAdmin || userRole === 'manager') && (
        <Button
        label = "Create Task"
        icon = {<IoMdAdd className="text-lg"/>}
        className = "flex flex-row-reverse gap-1 items-center bg-blue-600 text-white rounded-md py-2 2xl:py-2.5"
        onClick={() => setOpen(true)}/>        
      )}
    </div>
    
      <Tabs tabs = {TABS}  setSelected = {setSelected}>
        {!status && (
          <div className="w-full flex justify-between gap-4 md:gap-x-12 py-4">
            <TaskTitle label = "To Do" className={TASK_TYPE.todo}/>
            <TaskTitle label = "In Progress" className={TASK_TYPE["in progress"]}/>
            <TaskTitle label = "Completed" className={TASK_TYPE.completed}/>
          </div>
        )}

        {selected !== 1 ? <BoardView tasks= {data?.tasks}/> : 
        <div className="w-full">
          <Table tasks= {data?.tasks}/>
        </div>}
      </Tabs>

      <AddTask open={open} setOpen={setOpen}/>
  </div>
);
};

export default Tasks;
