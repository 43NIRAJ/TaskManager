import { useForm } from "react-hook-form";
import ModalWrapper from "./ModalWrapper";
import { Dialog, DialogTitle } from "@headlessui/react";
import Textbox from "./Textbox";
import Button from "./Button";
import UserList from "./task/UserList";
import { useState } from "react";
import MeetingUserList from "./MeetingUserList";

const AddMeeting = ({ open, setOpen, id }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm();

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const meeting ="";
  const [ team, setTeam] = useState(meeting?.team || []);

  const validateWordLimit = (value) => {
  const words = value.trim().split(/\s+/); 
  return words.length <= 50 || "Topic should be less than 50 words!";
};

const handleInputChange = (e) => {
  const words = e.target.value.trim().split(/\s+/);
  if (words.length > 50) {
    e.target.value = words.slice(0, 50).join(' ');
  }
};

 const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    setDate(selectedDate);
    setValue("date", selectedDate);
    setTime('');
    setValue("time", '');
  };

  const handleTimeChange = (e) => {
    const selectedTime = e.target.value;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDateObj = new Date(date);
    
    if (selectedDateObj.getTime() === today.getTime()) {
      const now = new Date();
      const [hours, minutes] = selectedTime.split(':').map(Number);
      const selectedTimeObj = new Date();
      selectedTimeObj.setHours(hours, minutes);
      
      if (selectedTimeObj > now) {
        setTime(selectedTime);
        setValue("time", selectedTime);
      }
    } else {
      setTime(selectedTime);
      setValue("time", selectedTime);
    }
  };

  // const [addMeeting] = useCreateMeetingMutation();

  const handleOnSubmit = async (data) => {
    // try {
    //   const res = await addSbTask({ data, id }).unwrap();
    //   toast.success(res.message);
    //   setTimeout(() => {
    //     setOpen(false);
    //   }, 500);
    // } catch (err) {
    //   console.log(err);
    //   toast.error(err?.data?.message || err.error);
    // }
  };

  return (
    <>
      <ModalWrapper open={open} setOpen={setOpen}>
        <form onSubmit={handleSubmit(handleOnSubmit)} className=''>
          <DialogTitle
            as='h2'
            className='text-base font-bold leading-6 text-gray-900 mb-4'
          >
           SCHEDULE A MEETING
          </DialogTitle>
          <div className='mt-2 flex flex-col gap-6'>
            <Textbox
              placeholder='Discussion Topic'
              type='topic'
              name='topic'
              label='Discussion Topic'
              className='w-full rounded'
              register={register("topic", {
                required: "Topic is required!",  validate: validateWordLimit,
              })}
              onChange={handleInputChange}
              error={errors.topic ? errors.topic.message : ""}
            />

            <div className='flex items-center gap-4'>
              <div className="w-full">
                <Textbox
                  placeholder="Date"
                  type="date"
                  name="date"
                  label="Meeting Date"
                  className="w-full rounded"
                  // register={register("date", {
                  //   required: "Date is required!",
                  // })}
                  onChange={handleDateChange}
                  value={date}
                  min={new Date().toISOString().split("T")[0]}
                  error={errors.date ? errors.date.message : ""}
              />

              </div>
              <Textbox
                placeholder='Time'
                type='time'
                name='time'
                label='Time'
                className='w-full rounded'
                // register={register("time", {
                //   required: "Time is required!",
                // })}
                onChange={handleTimeChange}
                value={time}
                error={errors.time ? errors.time.message : ""}
              />
            </div>
            {/* <MeetingUserList setTeam={setTeam} team = {team}/> */}
          </div>
          <div className='py-3 mt-4 flex sm:flex-row-reverse gap-4'>
            <Button
              type='submit'
              className='bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 sm:ml-3 sm:w-auto'
              label='Add Meeting'
              onClick={() => setOpen(false)}
            />

            <Button
              type='button'
              className='bg-white border text-sm font-semibold text-gray-900 sm:w-auto'
              onClick={() => setOpen(false)}
              label='Cancel'
            />
          </div>
        </form>
      </ModalWrapper>
    </>
  );
};

export default AddMeeting;
