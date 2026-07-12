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
  getUserRolePermissions: async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      return { success: false, status: 401, message: 'Unauthorized' };
    }

    const response = await api.get("roles/v1/userrole", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  },
  //GET user details
  userDetails: async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    return { success: false, status: 401, message: 'Unauthorized' };
  }

  const [detailsResponse, roleResponse] = await Promise.allSettled([
    api.get("users/v1/details", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    api.get("roles/v1/userrole", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  ]);

  const detailsData = detailsResponse.status === 'fulfilled' ? detailsResponse.value.data : null;
  const roleData = roleResponse.status === 'fulfilled' ? roleResponse.value.data : null;
  const userPayload = detailsData?.user || detailsData?.data?.user || detailsData?.data || detailsData || {};
  const rolePayload = roleData?.role || roleData?.data?.role || roleData?.data || roleData || null;
  const rolePermissions = Array.isArray(rolePayload?.permissions)
    ? rolePayload.permissions
    : Array.isArray(userPayload?.permissions)
      ? userPayload.permissions
      : Array.isArray(userPayload?.role?.permissions)
        ? userPayload.role.permissions
        : [];

  return {
    ...(typeof userPayload === 'object' && userPayload !== null ? userPayload : {}),
    ...(typeof detailsData === 'object' && detailsData !== null ? detailsData : {}),
    permissions: rolePermissions,
    rolePermissions,
    role: {
      ...(userPayload?.role || {}),
      ...(rolePayload || {}),
      permissions: rolePermissions,
    },
  };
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
deleteValidationRecord: async (id) => {
  const token = localStorage.getItem("token");
  const response = await api.delete(`bvn/v1/delete/${id}`, {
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
  const token = localStorage.getItem("token");

  const response = await api.put(
    `users/v1/update/${id}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
},
toggleStaffStatus: async (id, status) => {
  const response = await api.put(`users/v1/toggle-status/${id}`);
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
},
listCompanies: async () => {
  const response = await api.get("company/v1/all");
  return response.data;
},
createCompany: async (data) => {
  const response = await api.post("company/v1/create", data);
  return response.data;
},
updateCompany: async (id, data) => {
  const response = await api.put(`company/v1/update/${id}`, data);
  return response.data;
},
toggleCompanyStatus: async (id, status) => {
  const response = await api.put(`company/v1/toggle-status/${id}`);
  return response.data;
},
deleteCompany: async (id) => {
  const response = await api.delete(`company/v1/${id}`);
  return response.data;
},
//GET current user's profile
getProfile: async () => {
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
//update current user's profile
updateProfile: async (id, data) => {
  const token = localStorage.getItem("token");

  const response = await api.put(
    `users/v1/update/${id}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
},
//change current user's password
changePassword: async (data) => {
  const token = localStorage.getItem("token");

  const response = await api.post(
    "users/v1/change-password",
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}
};



export default authService;