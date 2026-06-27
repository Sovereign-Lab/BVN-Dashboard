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
  console.log(token)

  const response = await api.get("/users/v1/details", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}
};



export default authService;