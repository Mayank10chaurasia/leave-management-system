import React from "react";
import { useAuth } from "../context/AuthContext";
import { LogOut, User, Building2, Shield, UserCheck, Briefcase } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();

  const getRoleBadge = (role) => {
    switch (role) {
      case "owner":
        return {
          label: "Organization Owner",
          bg: "bg-purple-50 text-purple-700 border-purple-200",
          icon: Shield,
        };
      case "manager":
        return {
          label: "Team Manager",
          bg: "bg-blue-50 text-blue-700 border-blue-200",
          icon: UserCheck,
        };
      default:
        return {
          label: "Employee",
          bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
          icon: Briefcase,
        };
    }
  };

  const roleInfo = user ? getRoleBadge(user.role) : null;
  const RoleIcon = roleInfo?.icon;

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-slate-900 flex items-center gap-1.5">
              CorpLeave <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-brand-100 text-brand-700">Hub</span>
            </span>
            <p className="text-xs text-slate-500 hidden sm:block">Automated Leave Approval System</p>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-1.5">
              <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center font-semibold text-sm">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="text-left hidden md:block">
                <div className="text-sm font-semibold text-slate-800 leading-tight">{user.name}</div>
                <div className="text-xs text-slate-500">{user.email}</div>
              </div>
              <div className={`flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full border font-medium ${roleInfo?.bg}`}>
                {RoleIcon && <RoleIcon className="w-3 h-3" />}
                <span>{roleInfo?.label}</span>
              </div>
            </div>

            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors border border-transparent hover:border-rose-100"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
