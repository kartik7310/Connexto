import { createSlice } from '@reduxjs/toolkit'
export const userSlice = createSlice({
  name: 'users',
  initialState: {
   user:null
  },
  reducers: {
    addUser: (state,data) => {
        state.user = data.payload
    },
    updateMembership: (state, { payload }) => {
      if (state.user) Object.assign(state.user, payload)
    },
    removeUser: (state) => {
       state.user=null 
      
    },
  },
})


export const { addUser, removeUser, updateMembership } = userSlice.actions

export default userSlice.reducer
