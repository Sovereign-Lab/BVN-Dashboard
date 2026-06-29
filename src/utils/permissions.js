const normalizePermission = (permission) => {
  if (!permission) return "";

  if (typeof permission === "string") {
    return permission.trim().toLowerCase();
  }

  if (typeof permission === "object") {
    return (
      permission.name ||
      permission.permissionName ||
      permission.value ||
      permission.title ||
      ""
    )
      .trim()
      .toLowerCase();
  }

  return "";
};

export const getPermissionKeys = (user) => {
  if (!user) return [];

  const permissions = [];

  // Role permissions
  if (user.role?.permissions) {
    permissions.push(...user.role.permissions);
  }

  // Flat permissions
  if (user.permissions) {
    permissions.push(...user.permissions);
  }

  // Alternative property
  if (user.rolePermissions) {
    permissions.push(...user.rolePermissions);
  }

  return [...new Set(permissions.map(normalizePermission).filter(Boolean))];
};

export const hasPermission = (user, permissionName) => {
  if (!permissionName) return true;

  const permissions = getPermissionKeys(user);

  return permissions.includes(permissionName.trim().toLowerCase());
};

export const hasAnyPermission = (user, permissions = []) => {
  return permissions.some(permission => hasPermission(user, permission));
};

export const hasAllPermissions = (user, permissions = []) => {
  return permissions.every(permission => hasPermission(user, permission));
};








// const normalizePermission = (permission) => {
//   if (!permission) return "";

//   if (typeof permission === "string") {
//     return permission.trim().toLowerCase();
//   }

//   if (typeof permission === "object") {
//     return (
//       permission.name ||
//       permission.permissionName ||
//       permission.value ||
//       permission.title ||
//       ""
//     )
//       .trim()
//       .toLowerCase();
//   }

//   return "";
// };

// export const getPermissionKeys = (user) => {
//   if (!user) return [];

//   const permissions = [];

//   // Role permissions
//   if (user.role?.permissions) {
//     permissions.push(...user.role.permissions);
//   }

//   // Flat permissions
//   if (user.permissions) {
//     permissions.push(...user.permissions);
//   }

//   // Alternative property
//   if (user.rolePermissions) {
//     permissions.push(...user.rolePermissions);
//   }

//   return [...new Set(permissions.map(normalizePermission).filter(Boolean))];
// };

// export const hasPermission = (user, permissionName) => {
//   if (!permissionName) return true;

//   const permissions = getPermissionKeys(user);

//   return permissions.includes(permissionName.trim().toLowerCase());
// };

// export const hasAnyPermission = (user, permissions = []) => {
//   return permissions.some(permission => hasPermission(user, permission));
// };

// export const hasAllPermissions = (user, permissions = []) => {
//   return permissions.every(permission => hasPermission(user, permission));
// };

// const normalizePermissionKey = (value) => {
//   if (!value) {
//     return '';
//   }

//   return String(value)
//     .trim()
//     .toLowerCase()
//     .replace(/[^a-z0-9]+/g, '.')
//     .replace(/^\.+|\.+$/g, '');
// };

// const getPermissionVariants = (value) => {
//   const variants = [];
//   const directValue = normalizePermissionValue(value);
//   if (directValue) {
//     const directKey = normalizePermissionKey(directValue);
//     if (directKey) {
//       variants.push(directKey);
//     }
//   }

//   if (typeof value === 'object' && value !== null) {
//     const resource = value.resource || value.resourceName || value.module || value.entity || value.subject;
//     const action = value.action || value.operation || value.permissionAction || value.method || value.verb;

//     if (resource && action) {
//       const resourceKey = normalizePermissionKey(resource);
//       const actionKey = normalizePermissionKey(action);
//       if (resourceKey && actionKey) {
//         variants.push(`${resourceKey}.${actionKey}`);
//         variants.push(`${actionKey}.${resourceKey}`);
//       }
//     }
//   }

//   return Array.from(new Set(variants.filter(Boolean)));
// };

// const PERMISSION_ALIASES = {
//   'view.user.management': ['view.users', 'view.user', 'users.view', 'staffs.view', 'manage.users', 'manage.staffs'],
//   'view.users': ['view.users', 'view.user', 'users.view', 'staffs.view', 'manage.users', 'manage.staffs'],
//   'view.roles': ['view.roles', 'view.role', 'roles.view', 'role.view', 'manage.roles', 'manage.role', 'permission.manage'],
//   'view.system.access': ['view.system.access', 'view.permissions', 'permissions.view', 'view.access', 'access.view', 'manage.roles', 'permission.manage'],
//   'view.report': ['view.report', 'view.reports', 'report.view', 'reports.view', 'report.download', 'report.manage', 'reports.manage'],
//   'export.validation.history': ['export.validation.history', 'export.bvn.history', 'export.validation', 'export.reports', 'report.export', 'bvn.export'],
//   'validate.bvn': ['validate.bvn', 'verify.bvn', 'bvn.verify', 'bvn.validation', 'validation.create', 'validation.manage', 'manage.bvn'],
//   'read.bvn.details': ['read.bvn.details', 'view.bvn.details', 'bvn.read', 'bvn.details', 'validation.read', 'view.validation.details'],
//   'create.role': ['create.role', 'create.roles', 'role.create', 'roles.create', 'manage.role', 'manage.roles', 'permission.manage'],
//   'edit.role': ['edit.role', 'edit.roles', 'update.role', 'role.update', 'roles.update', 'manage.role', 'manage.roles', 'permission.manage'],
//   'create.staff': ['create.staff', 'create.user', 'staff.create', 'user.create', 'manage.staff', 'manage.staffs', 'manage.users', 'user.manage'],
//   'edit.staff': ['edit.staff', 'update.staff', 'staff.update', 'user.update', 'manage.staff', 'manage.staffs', 'manage.users', 'user.manage'],
// };

// const getPermissionVariantList = (value) => {
//   const variants = getPermissionVariants(value);
//   const normalizedValue = normalizePermissionKey(value);

//   if (normalizedValue) {
//     const aliases = PERMISSION_ALIASES[normalizedValue] || [];
//     variants.push(...aliases);
//   }

//   return Array.from(new Set(variants.filter(Boolean)));
// };

// export const getPermissionKeys = (user) => {
//   if (!user) {
//     return [];
//   }

//   const values = [];
//   const visit = (value) => {
//     if (!value) {
//       return;
//     }

//     if (Array.isArray(value)) {
//       value.forEach(visit);
//       return;
//     }

//     if (typeof value === 'string') {
//       const normalized = normalizePermissionKey(value);
//       if (normalized) {
//         values.push(normalized);
//       }
//       return;
//     }

//     if (typeof value === 'object') {
//       const variants = getPermissionVariantList(value);
//       values.push(...variants);

//       Object.values(value).forEach(visit);
//     }
//   };

//   visit(user.permissions);
//   visit(user.permissionIds);
//   visit(user.rolePermissions);
//   visit(user.role);
//   visit(user.roles);

//   return Array.from(new Set(values.filter(Boolean)));
// };

// export const hasPermission = (user, requiredPermission) => {
//   if (!requiredPermission) {
//     return true;
//   }

//   const requiredKey = normalizePermissionKey(requiredPermission);
//   if (!requiredKey) {
//     return true;
//   }

//   const permissionKeys = getPermissionKeys(user);
//   if (permissionKeys.length === 0) {
//     return false;
//   }

//   const requiredVariants = Array.from(new Set([requiredKey, ...(PERMISSION_ALIASES[requiredKey] || [])]));
//   const requiredWords = requiredKey.split('.').filter(Boolean);

//   return permissionKeys.some((permissionKey) => {
//     if (requiredVariants.includes(permissionKey)) {
//       return true;
//     }

//     const permissionWords = permissionKey.split('.').filter(Boolean);
//     if (permissionWords.length === 0) {
//       return false;
//     }

//     return requiredWords.every((word) => permissionWords.includes(word));
//   });
// };

// export const hasAnyPermission = (user, requiredPermissions = []) => {
//   if (!Array.isArray(requiredPermissions) || requiredPermissions.length === 0) {
//     return false;
//   }

//   return requiredPermissions.some((permission) => hasPermission(user, permission));
// };
