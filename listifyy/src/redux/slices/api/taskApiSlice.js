import { apiSlice } from "../apiSlice";

const TASKS_URL = "/task";

export const taskApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query({
      query: () => ({
        url: `${TASKS_URL}/dashboard`,
        method: "GET",
        credentials: "include",
      }),
      transformResponse: (response) => {
    // Normalize the response data
    return {
      ...response,
      last10Task: response.Last10Task || response.last10Task || [],
      tasks: response.tasks || { 
        completed: 0, 
        "in progress": 0, 
        todo: 0 
      },
      totalTasks: Number(response.totalTasks) || 0,
      graphData: response.graphData || []
    };
  },
    }),

    getAllTask: builder.query({
      query: ({strQuery, isTrashed, search}) => ({
        url: `${TASKS_URL}?stage=${strQuery}&isTrashed=${isTrashed}&search=${search}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    createTask: builder.mutation({
      query: (data) => ({
        url: `${TASKS_URL}/create`,
        method: "POST",
        body:data,
        credentials: "include",
      }),
    }),

    duplicateTask: builder.mutation({
      query: (taskId) => ({
        url: `${TASKS_URL}/duplicate/${taskId}`,
        method: "POST",
        // body:{},
        credentials: "include",
      }),
    }),

    updateTask: builder.mutation({
      query: (data) => ({
        url: `${TASKS_URL}/update/${data._id}`,
        method: "PUT",
        body:data,
        credentials: "include",
      }),
    }),

    trashTask: builder.mutation({
      query: ({ id }) => ({
        url: `${TASKS_URL}/${id}`,
        method: "PUT",
        credentials: "include",
      }),
    }),

    createSubTask: builder.mutation({
      query: ({ data, id}) => ({
        url: `${TASKS_URL}/create-subtask/${id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    getSingleTask: builder.query({
      query: (id) => ({
        url: `${TASKS_URL}/${id}`,
        method: "GET",
        credentials: "include",

      }),
    }),

    postTaskActivity: builder.mutation({
      query: ({ data, id }) => ({
        url: `${TASKS_URL}/activity/${id}`,
        method: "POST",
        body:data,
        credentials: "include",
      }),
    }),

    deleteRestoreTask: builder.mutation({
      query: ({ id, actionType }) => ({
        url: `${TASKS_URL}/delete-restore/${id}?actionType=${actionType}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),

  }),
});

export const { useDeleteRestoreTaskMutation, usePostTaskActivityMutation, useGetSingleTaskQuery, useCreateSubTaskMutation, useDuplicateTaskMutation, useGetDashboardStatsQuery, useTrashTaskMutation, useGetAllTaskQuery, useCreateTaskMutation, useUpdateTaskMutation } = taskApiSlice;