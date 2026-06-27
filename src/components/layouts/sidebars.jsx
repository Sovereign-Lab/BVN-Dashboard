import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { theme } from '../../constant/theme';
import { 
  LayoutDashboard, Fingerprint, UsersRound, ShieldAlert,
  History, ClipboardList, Building2, KeyRound,
  BarChart2, HelpCircle, MessageCircle,
  Users
} from 'lucide-react';
import authService from '../../services/authservices';

const menuItems = [
  { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
  { name: 'BVN Checks', path: '/dashboard', icon: <Fingerprint size={20} /> },
  { name: 'Validation History', path: '/validation-history', icon: <History size={20} /> },
  { name: 'Customers', path: '#', icon: <UsersRound size={20} /> },
  // { name: 'Review Queue', path: '#', icon: <ClipboardList size={20} /> },
  // { name: 'Risk Flags', path: '#', icon: <ShieldAlert size={20} /> },
  // { name: 'Banks', path: '#', icon: <Building2 size={20} /> },
  // { name: 'API Keys', path: '#', icon: <KeyRound size={20} /> },
  { name: 'Reports', path: '#', icon: <BarChart2 size={20} /> },
];

const Sidebar = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);

   useEffect(() => {
      let isMounted = true;
  
      const users = async () => {
        setLoading(true);
        const data = await authService.userDetails();
        // console.log(data)
        //sign out user if token is invalid
        if (data?.status === 401) {
          authService.logout();
          navigate("/");
        }
        if (isMounted) {
          setUsers(data);
          setLoading(false);
        }
      };
  
      users();
  
      return () => {
        isMounted = false;
      };
    }, []);
  return (
    <aside className="hidden w-64 min-h-screen shrink-0 bg-white border-r border-slate-200 p-6 lg:flex lg:flex-col">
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

          if (isPlaceholder) {
            return (
              <a
                key={item.name}
                href="#"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-500 transition-all hover:bg-slate-50"
              >
                {item.icon}
                <span className="text-sm">{item.name}</span>
              </a>
            );
          }

          return (
            <NavLink
              key={item.name}
              to={item.path}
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
