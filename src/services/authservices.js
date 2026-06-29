import api from "./api";

const authService = {
  login: async (data) => {
    const response = await api.post("users/v1/login", data);
    return response.data;
  },
  //register user
  register: async (data) => {
    const response = await api.post("users/v1/register", data);
    return response.data;
  },
  //GET user details
  userDetails: async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    return { success: false, status: 401, message: 'Unauthorized' };
  }

  const response = await api.get("users/v1/details", {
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
  const response = await api.post("bvn/v1/validate", { bvn });
  return response.data;
},
getValidationHistory: async () => {
  const token = localStorage.getItem("token");
  const response = await api.get("bvn/v1/all", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
},
listStaffs: async () => {
  const response = await api.get("users/v1/all");
  return response.data;
},
createStaff: async (data) => {
  const response = await api.post("users/v1/create", data);
  return response.data;
},
updateStaff: async (id, data) => {
  const response = await api.put(`users/v1/${id}`, data);
  return response.data;
},
toggleStaffStatus: async (id, status) => {
  const response = await api.patch(`users/v1/${id}/status`, { status });
  return response.data;
},
listRoles: async () => {
  const response = await api.get("roles/v1/all");
  return response.data;
},
createRole: async (data) => {
  const response = await api.post("roles/v1/create", data);
  return response.data;
},
updateRole: async (id, data) => {
  const response = await api.put(`roles/v1/${id}`, data);
  return response.data;
},
toggleRoleStatus: async (id, status) => {
  const response = await api.patch(`roles/v1/${id}/status`, { status });
  return response.data;
},
deleteRole: async (id) => {
  const response = await api.delete(`roles/v1/${id}`);
  return response.data;
},
getPermissions: async () => {
  const response = await api.get("permission/v1/all");
  return response.data;
}
};



export default authService;