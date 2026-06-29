import api from "./api";

const authService = {
  login: async (data) => {
    const response = await api.post("/users/v1/login", data);
    return response.data;
  },
  //register user
  register: async (data) => {
    const response = await api.post("/users/v1/register", data);
    return response.data;
  },
  //GET user details
  userDetails: async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    return { success: false, status: 401, message: 'Unauthorized' };
  }

  const response = await api.get("/users/v1/details", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
},
//logout user
logout: () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  return { success: true, message: "Logged out successfully" };
},
//validate bvn
validateBvn: async (bvn) => {
  const response = await api.post("/bvn/v1/validate", { bvn });
  return response.data;
},
getValidationHistory: async () => {
  const token = localStorage.getItem("token");
  const response = await api.get("/bvn/v1/all", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}
};



export default authService;