import sgMail from '@sendgrid/mail';
import dotenv from 'dotenv';
dotenv.config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY);


export const sendTaskAssignmentEmail = async (userEmail, task, assignerName) => {
  const msg = {
    to: userEmail,
    from: process.env.SENDER_EMAIL, // Must be verified in SendGrid
    subject: `Task Assignment: ${task.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">New Task Assignment</h2>
        <p>Hello,</p>
        <p>You have been assigned to a new task by ${assignerName}:</p>
        
        <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <h3 style="margin-top: 0;">${task.title}</h3>
          <p><strong>Priority:</strong> 
            <span style="color: ${
              task.priority === 'high' ? '#dc2626' : 
              task.priority === 'medium' ? '#ea580c' : '#16a34a'
            };">
              ${task.priority}
            </span>
          </p>
          <p><strong>Due Date:</strong> ${new Date(task.date).toDateString()}</p>
        </div>
        
        <a href="${process.env.FRONTEND_URL}/tasks/${task._id}" 
           style="display: inline-block; background: #2563eb; color: white; 
                  padding: 10px 20px; text-decoration: none; border-radius: 4px;
                  margin-bottom: 20px;">
          View Task
        </a>
      </div>
    `,
    text: `You've been assigned to task "${task.title}" by ${assignerName}. Due: ${new Date(task.date).toDateString()}. Priority: ${task.priority}.`
  };

  try {
    await sgMail.send(msg);
    console.log(`Email sent to ${userEmail}`);
    return true;
  } catch (error) {
    console.error(`Error sending email to ${userEmail}:`, error.response?.body || error);
    throw error;
  }
};
