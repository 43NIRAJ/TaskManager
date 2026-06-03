import {mongoose, Schema } from "mongoose";

const meetingSchema = new Schema(
  {
    topic: [{type: String, required: true,}],
    date: {type: Date, required: true},
    time: {type: String, required: true},
    // team: [{type: Schema.Types.ObjectId, ref: "User"}],
  },
  {timestamps: true}
);

const Meeting = mongoose.model("Meeting", meetingSchema);

export default Meeting;