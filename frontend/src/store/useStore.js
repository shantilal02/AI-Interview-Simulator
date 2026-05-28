import { create } from "zustand";

const useStore = create((set) => ({
  token: localStorage.getItem("token") || null,
  user: JSON.parse(localStorage.getItem("user") || "null"),
  interviewId: null,
  role: null,

  login: (token, user) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    localStorage.clear();
    set({ token: null, user: null });
  },

  setInterview: (id, role) => set({ interviewId: id, role }),
}));

export default useStore;