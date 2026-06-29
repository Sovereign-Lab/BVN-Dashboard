import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { theme } from '../../constant/theme';
import { 
  LayoutDashboard, Fingerprint, UsersRound, ShieldAlert,
  History, ClipboardList, Building2, KeyRound,
  BarChart2, HelpCircle, MessageCircle,
  Users, ChevronRight
} from 'lucide-react';
import authService from '../../services/authservices';
import { hasPermission  } from '../../utils/permissions';

const menuItems = [
  { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
  { name: 'BVN Checks', path: '/dashboard', icon: <Fingerprint size={20} /> },
  { name: 'Validation History', path: '/validation-history', icon: <History size={20} /> },
  { name: 'User Management', path: '/user-management/staffs', icon: <UsersRound size={20} /> },
  // { name: 'Review Queue', path: '#', icon: <ClipboardList size={20} /> },
  // { name: 'Risk Flags', path: '#', icon: <ShieldAlert size={20} /> },
  // { name: 'Banks', path: '#', icon: <Building2 size={20} /> },
  // { name: 'API Keys', path: '#', icon: <KeyRound size={20} /> },
  { name: 'Reports', path: '#', icon: <BarChart2 size={20} /> },
];

const Sidebar = ({ isMobileOpen, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [userManagementOpen, setUserManagementOpen] = useState(() => Boolean(localStorage.getItem('userManagementOpen')));
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);

const canViewUserManagement = hasPermission(currentUser, "View User Management");
  const canViewUsers = hasPermission(currentUser,"View Users");
  const canViewRoles = hasPermission(currentUser, "View Roles");
  const canViewSystemAccess = hasPermission(currentUser, "View System Access");
  const canViewReports = hasPermission(currentUser, "View Report");

   useEffect(() => {
      let isMounted = true;
      const loadCurrentUser = async () => {
        try {
          const response = await authService.userDetails();
          const userPayload = response?.user || response?.data?.user || response?.data || response;
          if (isMounted) {
            setCurrentUser(userPayload || null);
          }
        } catch (error) {
          console.error('Unable to load current user permissions', error);
          if (isMounted) {
            setCurrentUser(null);
          }
        }
      };
      const users = async () => {
        setLoading(true);

        try {
          const data = await authService.userDetails();

          if (data?.status === 401) {
            authService.logout();
            if (isMounted) {
              navigate('/', { replace: true });
            }
            return;
          }

          if (isMounted) {
            setUsers(data);
          }
        } catch (error) {
          console.error('Unable to load user details', error);
          authService.logout();
          if (isMounted) {
            navigate('/', { replace: true });
          }
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      };
  
      loadCurrentUser();
      users();
  
      return () => {
        isMounted = false;
      };
    }, []);

  useEffect(() => {
    const userManagementPaths = ['/user-management/staffs', '/user-management/roles', '/user-management/system-access'];
    if (userManagementPaths.includes(location.pathname)) {
      setUserManagementOpen(true);
      localStorage.setItem('userManagementOpen', 'true');
    }
  }, [location.pathname]);

  const toggleUserManagement = () => {
    const nextValue = !userManagementOpen;
    setUserManagementOpen(nextValue);
    localStorage.setItem('userManagementOpen', nextValue ? 'true' : 'false');
  };

  return (
    <aside className={`fixed inset-y-0 left-0 z-40 flex h-[100vh] w-64 flex-shrink-0 flex-col border-r border-slate-200 bg-white p-6 transition-transform duration-300 lg:sticky lg:top-0 lg:z-30 lg:h-[100vh] lg:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center gap-2 mb-10">
        <div className="w-8 h-8 flex items-center justify-center font-bold text-white rounded-lg" style={{ backgroundColor: theme.colors.primary.DEFAULT }}>
          L
        </div>
        <span className="text-xl font-bold" style={{ color: theme.colors.slate[900] }}>Liquidcrest</span>
      </div>

      <nav className="flex-1 space-y-1">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 px-3">Workspace</p>
        {menuItems.map((item) => {
          const isPlaceholder = item.path === '#';
          const isUserManagement = item.name === 'User Management';
          const isReports = item.name === 'Reports';

          if (isPlaceholder) {
            if (isReports && !canViewReports) {
              return null;
            }
            return (
              <a
                key={item.name}
                href="#"
                onClick={onClose}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-500 transition-all hover:bg-slate-50"
              >
                {item.icon}
                <span className="text-sm">{item.name}</span>
              </a>
            );
          }

          if (isUserManagement) {
            if (!canViewUserManagement) {
              return null;
            }
            return (
              <div key={item.name}>
                <button
                  type="button"
                  onClick={() => {
                    toggleUserManagement();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 transition-all ${userManagementOpen ? 'font-medium' : 'text-slate-500 hover:bg-slate-50'}`}
                  style={{
                    backgroundColor: userManagementOpen ? theme.colors.primary.light : 'transparent',
                    color: userManagementOpen ? theme.colors.primary.DEFAULT : '',
                  }}
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    <span className="text-sm">{item.name}</span>
                  </span>
                  <ChevronRight size={16} className={`transition-transform ${userManagementOpen ? 'rotate-90' : ''}`} />
                </button>
                {userManagementOpen ? (
                  <div className="ml-7 mt-1 space-y-1">
                    {[
                      { name: 'Staffs', path: '/user-management/staffs', allowed: canViewUsers },
                      { name: 'Roles', path: '/user-management/roles', allowed: canViewRoles },
                      { name: 'System Access', path: '/user-management/system-access', allowed: canViewSystemAccess },
                    ].filter((subItem) => subItem.allowed).map((subItem) => (
                      <NavLink
                        key={subItem.path}
                        to={subItem.path}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-center rounded-lg px-3 py-2 text-sm transition-all ${
                            isActive ? 'font-medium text-slate-900' : 'text-slate-500 hover:bg-slate-50'
                          }`
                        }
                        style={({ isActive }) => ({
                          backgroundColor: isActive ? theme.colors.primary.light : 'transparent',
                          color: isActive ? theme.colors.primary.DEFAULT : '',
                        })}
                      >
                        {subItem.name}
                      </NavLink>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          }

          return (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all ${
                  isActive ? 'font-medium' : 'text-slate-500 hover:bg-slate-50'
                }`
              }
              style={({ isActive }) => ({
                backgroundColor: isActive ? theme.colors.primary.light : 'transparent',
                color: isActive ? theme.colors.primary.DEFAULT : '',
              })}
            >
              {item.icon}
              <span className="text-sm">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 pt-6 mt-6">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 px-3">Support</p>
        <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-slate-900 transition-colors mb-2">
          <MessageCircle size={20} /> <span className="text-sm">Feedback</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-slate-900 transition-colors mb-6">
          <HelpCircle size={20} /> <span className="text-sm">Help & Support</span>
        </a>

        <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
          <img
  src={`https://ui-avatars.com/api/?name=${users?.user?.firstName} ${users?.user?.lastName}`}
  alt="User"
  className="w-10 h-10 rounded-full"
/>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold text-slate-900 truncate">  {users?.user?.firstName} {users?.user?.lastName}
</p>
            <p className="text-xs text-slate-500 truncate">{users?.user?.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
