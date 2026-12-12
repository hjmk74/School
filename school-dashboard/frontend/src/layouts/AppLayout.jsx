import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { TbLayoutDashboard } from "react-icons/tb";
import { PiStudentFill } from "react-icons/pi";
import { GiBookshelf } from "react-icons/gi";
import { MdReportGmailerrorred } from "react-icons/md";
import { HiOutlineAcademicCap, HiOutlineBell, HiOutlineMenuAlt2, HiOutlineX } from "react-icons/hi";

const navigation = [
  {
    to: "/dashboard",
    label: "Dashboard",
    description: "School overview and key metrics",
    icon: TbLayoutDashboard,
  },
  {
    to: "/students",
    label: "Students",
    description: "Student directory and grades",
    icon: PiStudentFill,
  },
  {
    to: "/lectures",
    label: "Lectures",
    description: "Classes and learning schedule",
    icon: GiBookshelf,
  },
  {
    to: "/reports",
    label: "Reports",
    description: "Academic performance insights",
    icon: MdReportGmailerrorred,
  },
];

const pageDetails = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "A clear view of what's happening across your school.",
  },
  "/students": {
    title: "Students",
    subtitle: "Manage student records and follow academic progress.",
  },
  "/lectures": {
    title: "Lectures",
    subtitle: "Explore class schedules and teaching assignments.",
  },
  "/reports": {
    title: "Reports",
    subtitle: "Understand exam results and school performance.",
  },
};

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const currentPage = pageDetails[location.pathname] || pageDetails["/dashboard"];

  const closeMenu = () => setOpen(false);

  return (
    <div className="min-h-screen bg-[#f5f7fc] text-slate-900">
      {open && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMenu}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/10 bg-[#111c3a] text-slate-200 shadow-2xl shadow-slate-950/10 transition-transform duration-300 md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-lg shadow-sky-950/30">
            <HiOutlineAcademicCap size={25} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold tracking-tight text-white">Al-Aqmar</p>
            <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              School Portal
            </p>
          </div>
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white md:hidden"
          >
            <HiOutlineX size={20} />
          </button>
        </div>

        <div className="px-6 pb-2 pt-7 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Workspace
        </div>
        <nav className="flex-1 space-y-2 px-4 py-2">
          {navigation.map(({ to, label, description, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeMenu}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-2xl px-4 py-3.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${isActive
                  ? "bg-gradient-to-r from-sky-500/20 to-indigo-500/15 text-white shadow-inner shadow-white/5 ring-1 ring-inset ring-sky-300/20"
                  : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${isActive ? "bg-sky-400 text-[#102044]" : "bg-white/[0.06] text-slate-400 group-hover:bg-white/10 group-hover:text-sky-300"}`}>
                    <Icon size={21} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{label}</span>
                    <span className={`mt-0.5 block truncate text-[11px] ${isActive ? "text-sky-100/70" : "text-slate-500"}`}>
                      {description}
                    </span>
                  </span>
                  {isActive && <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-500/20 to-sky-500/10 p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-sky-300">
              <HiOutlineAcademicCap size={20} />
            </div>
            <p className="text-sm font-semibold text-white">Learning together</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              One place for your school's academic information.
            </p>
          </div>
          <p className="px-2 pb-1 pt-5 text-[10px] font-medium tracking-wide text-slate-600">
            SCHOOL MANAGEMENT · 2026
          </p>
        </div>
      </aside>

      <div className="min-h-screen md:pl-[270px]">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
          <div className="flex min-h-[78px] items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:border-sky-200 hover:text-sky-700 md:hidden"
              >
                <HiOutlineMenuAlt2 size={21} />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  <span>Al-Aqmar</span>
                  <span className="text-slate-300">/</span>
                  <span className="truncate text-sky-700">{currentPage.title}</span>
                </div>
                <h1 className="mt-1 truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {currentPage.title}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-800">School Admin</p>
                <p className="mt-0.5 text-xs text-slate-500">Management portal</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-indigo-100 text-sm font-bold text-indigo-700 ring-1 ring-indigo-100">
                SA
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          <p className="mb-6 hidden text-sm text-slate-500 sm:block">
            {currentPage.subtitle}
          </p>
          <Outlet />
          <footer className="mt-10 border-t border-slate-200/80 py-5 text-center text-xs text-slate-400">
            Al-Aqmar School Portal <span className="mx-1">·</span> Academic information at a glance
          </footer>
        </main>
      </div>
    </div>
  );
}
