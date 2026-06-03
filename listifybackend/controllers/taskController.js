import Task from "../models/task.js"
import Notice from "../models/notification.js"
import User from "../models/user.js";
import mongoose from "mongoose";
import { sendTaskAssignmentEmail } from "../utils/sendGrid.js";

const createTask = async (req, res) => {
  try {
    const { userId } = req.user;
    const { title, team, stage, date, priority, assets } = req.body;

    let text = "New task has been assigned to you";
    if (team?.length > 1) {
      text = text + ` and ${team?.length - 1} others.`;
    }

    text = text + ` The task priority is set a ${priority} priority, so check and act accordingly. The task date is ${new Date(date).toDateString()}. Thank you!!!`;

    const activity = {
      type: "assigned",
      activity: text,
      by: userId,
    };

    const task = await Task.create({
      title,
      team,
      stage: stage.toLowerCase(),
      date,
      priority: priority.toLowerCase(),
      assets,
      activities: activity,
      isTrashed: false
    });

    await Notice.create({
      team, text, task: task._id,
    });

    const users = await User.find({ _id: { $in: team } });
    const assigner = await User.findById(userId).select('name');

    // Send emails in parallel with error handling
    const emailPromises = users.map(async (user) => {
      try {
        await sendTaskAssignmentEmail(
          user.email,
          {
            title,
            priority: priority.toLowerCase(),
            date,
            _id: task._id
          },
          assigner?.name || "a team member"
        );
        return { success: true, email: user.email };
      } catch (error) {
        console.error(`Failed to send email to ${user.email}:`, error);
        return { success: false, email: user.email, error: error.message };
      }
    });

    const emailResults = await Promise.all(emailPromises);
    const failedEmails = emailResults.filter(result => !result.success);

    // Update user tasks in bulk
    if (team.length > 0) {
      await User.updateMany(
        { _id: { $in: team } },
        { $addToSet: { tasks: task._id } }
      );
    }

    res.status(200).json({
      status: true,
      task,
      message: "Task created successfully.",
      emails: {
        sent: emailResults.length - failedEmails.length,
        failed: failedEmails.length,
        ...(failedEmails.length > 0 && { failedRecipients: failedEmails.map(f => f.email) })
      }
    });

  } catch (error) {
    console.error("Task creation error:", error);
    res.status(400).json({
      status: false,
      message: error.message,
      ...(error.name === 'ValidationError' && { errors: error.errors })
    });
  }
};


const duplicateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        status: false,
        message: "Invalid task ID format",
        receivedId: id
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        status: false,
        message: "Task not found"
      });
    }

    const newTask = await Task.create({
      ...task.toObject(),
      _id: new mongoose.Types.ObjectId(),
      title: `${task.title} (Duplicate)`,
      createdAt: new Date(),
      updatedAt: new Date(),
      team: task.team || [],
      subTasks: task.subTasks || [],
      assets: task.assets || [],
      priority: task.priority || "normal",
      stage: task.stage || "todo",
    });

    let text = "New task has been assigned to you";
    if (task.team.length > 1) {
      text += ` and ${task.team.length - 1} others.`;
    }

    text += ` The task priority is set as ${task.priority} priority, so check and act accordingly. The task date is ${task.date.toDateString()}. Thank You!`;

    await Notice.create({
      team: task.team,
      text,
      task: newTask._id,
    });

    // Send emails only if there are team members
    if (task.team?.length > 0) {
      const [users, assigner] = await Promise.all([
        User.find({ _id: { $in: task.team } }).select('email'),
        User.findById(userId).select('name')
      ]);

      const emailPromises = users.map(user => 
        sendTaskAssignmentEmail(
          user.email,
          {
            title: newTask.title,
            priority: newTask.priority,
            date: newTask.date,
            _id: newTask._id
          },
          assigner?.name || "a team member"
        ).catch(error => {
          console.error(`Failed to send email to ${user.email}:`, error);
          return { success: false, email: user.email };
        })
      );

      await Promise.all(emailPromises);
    }

    res.status(200).json({
      status: true,
      message: "Task duplicated successfully.",
      taskId: newTask._id
    });

  } catch (error) {
    console.error("Duplication error:", error);
    res.status(400).json({
      status: false,
      message: error.message || "Failed to duplicate task"
    });
  }
};


const postTaskActivities = async (req, res) => {
  try{
    const {id} = req.params;
    const {userId} = req.user;
    const {type, activity} = req.body;

    const task = await Task.findById(id);

    const data= {type, activity, by: userId,};

    task.activities.push(data);

    await task.save();

    res
      .status(200)
      .json({status: true, message: "Activity posted successfully."})

  } catch(error){
    console.log(error);
    return res.status(400).json({status: false, message: error.message});
  }
};

// const dashboardStatistics = async (req, res) => {
//   try{
//     const {userId, isAdmin} = req.user;

//     const now = new Date();
//     const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
//     const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

//     const allTasks = isAdmin ? await Task.find({
//       isTrashed: false
//     }).populate({ path: "team", select: "name role title email",}).sort({_id: -1}) 
//     : await Task.find({
//       isTrashed: false,
//       team: {$all: [userId]},
//     }).populate({ path: "team", select: "name role title email",}).sort({_id: -1}); 

//     const users = await User.find({isActive: true}).select("name title role isAdmin createdAt").limit(10).sort({_id: -1});


//     const groupTasks = allTasks.reduce((result, task) =>{
//       const stage = task.stage;
//      result[stage] = (result[stage] || 0) + 1;
//       return result;
//     }, { todo: 0, "in progress": 0, completed: 0}); 

//     const groupData = Object.entries(
//       allTasks.reduce((result, task) =>{
//         const {priority} = task;

//         result[priority] = (result[priority] || 0) + 1;

//         return result;
//       },{high: 0, medium: 0, low: 0, normal:0 }))
//       .map(([name, total])=> ({name, total}));

//       const totalTasks = allTasks.length;
//       const last10Task = allTasks?.slice(0,10);

//       const summary = {
//         totalTasks, last10Task, users: isAdmin ? users : [], tasks: groupTasks, graphData: groupData,
//       };

//       res.status(200).json({status: true, message: "Successfully", ...summary,})

//   } catch(error){
//     console.log(error);
//     return res.status(400).json({status: false, message: error.message});
//   }
// };

// taskController.js
const dashboardStatistics = async (req, res) => {
  try {
    const { userId, isAdmin } = req.user;

    // Current date calculations
    const now = new Date();
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // Base query
    const baseQuery = isAdmin 
      ? { isTrashed: false }
      : { isTrashed: false, team: { $all: [userId] } };

    // Get current tasks
    const allTasks = await Task.find(baseQuery)
      .populate({ path: "team", select: "name role title email" })
      .sort({ _id: -1 });

    // Get last month's tasks
    const lastMonthTasksQuery = {
      ...baseQuery,
      date: { $gte: lastMonthStart, $lte: lastMonthEnd }
    };

    const lastMonthTasks = await Task.find(lastMonthTasksQuery);

    // Group current tasks
    const groupTasks = allTasks.reduce((result, task) => {
      const stage = task.stage;
      result[stage] = (result[stage] || 0) + 1;
      return result;
    }, { todo: 0, "in progress": 0, completed: 0 });

    // Group last month's tasks
    const lastMonthGroupTasks = lastMonthTasks.reduce((result, task) => {
      const stage = task.stage;
      result[stage] = (result[stage] || 0) + 1;
      return result;
    }, { todo: 0, "in progress": 0, completed: 0 });

    // Priority data
    const groupData = Object.entries(
      allTasks.reduce((result, task) => {
        const { priority } = task;
        result[priority] = (result[priority] || 0) + 1;
        return result;
      }, { high: 0, medium: 0, low: 0, normal: 0 })
    ).map(([name, total]) => ({ name, total }));

    const totalTasks = allTasks.length;
    const last10Task = allTasks.slice(0, 10);
    const users = await User.find({ isActive: true })
      .select("name title role isAdmin createdAt")
      .limit(10)
      .sort({ _id: -1 });

    const summary = {
      totalTasks,
      last10Task,
      users: isAdmin ? users : [],
      tasks: groupTasks,
      lastMonthTasks: { // Add this
        ...lastMonthGroupTasks,
        total: lastMonthTasks.length
      },
      graphData: groupData,
    };

    res.status(200).json({ status: true, message: "Successfully", ...summary });
  } catch (error) {
    console.log(error);
    res.status(400).json({ status: false, message: error.message });
  }
};

const getTasks = async (req, res) => {
  try{
    const { userId, isAdmin } = req.user;
    const {stage, isTrashed, search} =  req.query;

    let query = {isTrashed: isTrashed ? true : false};

    if (!isAdmin) {
    query.team = { $all: [userId] };
    }

    if(stage){
      query.stage = stage.toLowerCase();
    }

    if (search) {
    const searchQuery = {
      $or: [
        { title: { $regex: search, $options: "i" } },
        { stage: { $regex: search, $options: "i" } },
        { priority: { $regex: search, $options: "i" } },
      ],
    };
    query = { ...query, ...searchQuery };
  }

    let queryResult = Task.find(query).populate({
      path: "team", select: "name title email",
    }).sort ({_id: -1});

    const tasks = await queryResult;

    res.status(200).json({status: true, tasks, total:tasks.length})
  } catch(error){
    console.log(error);
    return res.status(400).json({status: false, message: error.message});
  }
};

const getTask = async (req, res) => {
  try{
    const {id} = req.params;

    const task = await Task.findById(id).populate({ path: "team", select: "name title role email"}).populate({path:"activities.by", select:"name",}).sort({_id: -1});

      res.status(200).json({status: true, task,});

  } catch(error){
    console.log(error);
    throw new Error("Failed to fetch task", error);
  }
};

const createSubTask = async (req, res) => {
  const { userId, isAdmin, role } = req.user;
  const { title, tag, date } = req.body;
  const { id } = req.params;


  try {

    if (!isAdmin && role !== 'manager') {
      return res.status(403).json({ 
        status: false, 
        message: "Only admins and managers can add subtasks" 
      });
    }

    const newSubTask = {
      title,
      date,
      tag,
      // isCompleted: false,
    };

    const task = await Task.findById(id);

    task.subTasks.push(newSubTask);

    await task.save();

    res
      .status(200)
      .json({ status: true, message: "SubTask added successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message || "Only admins and managers can add subtasks" });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;
    const { title, date, team, stage, priority, assets } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        status: false,
        message: "Task not found"
      });
    }

    // Identify newly added team members
    const oldTeamIds = task.team.map(member => member.toString());
    const newTeamIds = team.map(member => member.toString());
    const addedMembers = team.filter(member => 
      !oldTeamIds.includes(member.toString())
    );

    // Update task
    task.title = title;
    task.date = date;
    task.team = team;
    task.stage = stage.toLowerCase();
    task.priority = priority.toLowerCase();
    task.assets = assets;
    await task.save();

    // Send emails to newly added members only
    if (addedMembers.length > 0) {
      const [newUsers, assigner] = await Promise.all([
        User.find({ _id: { $in: addedMembers } }).select('email name'),
        User.findById(userId).select('name')
      ]);

      const notificationText = `You've been added to task "${title}" with ${priority} priority. Due: ${new Date(date).toDateString()}`;

      await Notice.create({
        team: addedMembers,
        text: notificationText,
        task: id
      });

      const emailPromises = newUsers.map(user =>
        sendTaskAssignmentEmail(
          user.email,
          {
            title,
            priority: priority.toLowerCase(),
            date,
            _id: id
          },
          assigner?.name || "a team member"
        ).catch(error => {
          console.error(`Failed to send email to ${user.email}:`, error);
          return { success: false, email: user.email };
        })
      );

      await Promise.all(emailPromises);
    }

    res.status(200).json({
      status: true,
      message: "Task updated successfully",
      task
    });

  } catch (error) {
    console.error("Task update error:", error);
    res.status(400).json({
      status: false,
      message: error.message
    });
  }
};

const updateTaskStage = async (req, res) => {
  try {
    const { id } = req.params;
    const { stage } = req.body;

    const task = await Task.findById(id);

    task.stage = stage.toLowerCase();

    await task.save();

    res
      .status(200)
      .json({ status: true, message: "Task stage changed successfully." });
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message });
  }
};

const updateSubTaskStage = async (req, res) => {
  try {
    const { taskId, subTaskId } = req.params;
    const { status } = req.body;

    await Task.findOneAndUpdate(
      {
        _id: taskId,
        "subTasks._id": subTaskId,
      },
      {
        $set: {
          "subTasks.$.isCompleted": status,
        },
      }
    );

    res.status(200).json({
      status: true,
      message: status
        ? "Task has been marked completed"
        : "Task has been marked uncompleted",
    });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ status: false, message: error.message });
  }
};

const trashTask = async (req, res) => {
  try{
    const {id} = req.params;

    const task = await Task.findById(id);

    task.isTrashed = true;

    await task.save();

    res.status(200).json({status: true, message: "Task trashed successfully."});

  } catch(error){
    console.log(error);
    return res.status(400).json({status: false, message: error.message});
  }
};

const deleteRestoreTask = async (req, res) => {
  try{
    const {id} = req.params;
    const { actionType} = req.query;

    if(actionType === "delete"){
      await Task.findByIdAndDelete(id);
    }else if(actionType === "deleteAll"){
      await Task.deleteMany({isTrashed: true});
    }else if(actionType === "restore"){
      const resp = await Task.findById(id);

      resp.isTrashed = false;
      resp.save();
    }else if(actionType === "restoreAll"){
      await Task.updateMany({isTrashed: true}, {$set:{isTrashed: false}});
    }
    
res.status(200).json({status: true, messgae:"Desired operation is performed successfully."})

  } catch(error){
    console.log(error);
    return res.status(400).json({status: false, message: error.message});
  }
};

export {updateSubTaskStage, updateTaskStage, createTask, duplicateTask, postTaskActivities, dashboardStatistics, getTasks, getTask, createSubTask, updateTask, trashTask, deleteRestoreTask};

