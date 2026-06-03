import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// const API_URI = "http://localhost:8800/api";
const API_URI = import.meta.env.VITE_APP_BASE_URL;

const baseQuery = fetchBaseQuery({baseUrl: API_URI + "/api" });

export const apiSlice = createApi({
  baseQuery,
  tagTypes: [],
  endpoints:(builder)=>({}),
});

// import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
// import { supabase } from "../../utils/supabase";

// // Import your Supabase client

// const API_URI = import.meta.env.VITE_APP_BASE_URL;

// const baseQuery = fetchBaseQuery({
//   baseUrl: API_URI + "/api",
//   prepareHeaders: async (headers) => {
//     // Get the Supabase session
//     const { data: { session } } = await supabase.auth.getSession();
    
//     // If we have a session, set the authorization header
//     if (session?.access_token) {
//       headers.set('Authorization', `Bearer ${session.access_token}`);
//     }
    
//     return headers;
//   },
//   credentials: 'include',
// });

// export const apiSlice = createApi({
//   reducerPath: 'api',
//   baseQuery,
//   tagTypes: ['Task', 'User'], // Add relevant tag types
//   endpoints: (builder) => ({}),
// });