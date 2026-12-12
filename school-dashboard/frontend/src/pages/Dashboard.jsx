import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiOutlineAcademicCap,
  HiOutlineArrowUpRight,
  HiOutlineBookOpen,
  HiOutlineRefresh,
  HiOutlineUsers,
} from "react-icons/hi";
import { TbChartBarPopular } from "react-icons/tb";
import api from "../services/api";

function StatCard({ label, value, hint, icon: Icon, accent }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_24px_rgba(15,23,42,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(15,23,42,0.08)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-400">{hint}</p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${accent}`}>
          <Icon size={22} />
        </div>
      </div>
      <div className="absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-slate-50 transition-transform duration-500 group-hover:scale-150" />
    </article>
  );
}

function SectionHeading({ title, description, action }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
      <div>
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="px-5 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <HiOutlineBookOpen size={22} />
      </div>
      <p className="mt-3 text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [topStudents, setTopStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [counts, setCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [summaryRes, topStudentsRes, teachersRes, countsRes] =
        await Promise.all([
          api.get("/dashboard/summary"),
          api.get("/dashboard/top-students"),
          api.get("/teachers"),
          api.get("/dashboard/students-per-class"),
        ]);

      setSummary(summaryRes.data);
      setTopStudents(Array.isArray(topStudentsRes.data) ? topStudentsRes.data : []);
      setTeachers(Array.isArray(teachersRes.data) ? teachersRes.data : []);
      setCounts(Array.isArray(countsRes.data) ? countsRes.data : []);
    } catch (err) {
      console.error("Dashboard request failed:", err);
      setError(
        err.response?.data?.message ||
          "We couldn't load the dashboard data. Check your API connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="page-enter space-y-6" aria-label="Loading dashboard">
        <div className="h-28 animate-pulse rounded-3xl bg-slate-200/70" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-2xl bg-white shadow-sm" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-white shadow-sm" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-enter rounded-3xl border border-rose-100 bg-white px-6 py-14 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <HiOutlineRefresh size={25} />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">Dashboard unavailable</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">{error}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#17264b] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/10 transition hover:bg-sky-800"
        >
          <HiOutlineRefresh size={17} />
          Try again
        </button>
      </div>
    );
  }

  const totalStudents = Number(summary?.total_students) || 0;
  const totalTeachers = Number(summary?.total_teachers) || 0;
  const schoolAverage = Number(summary?.school_average) || 0;
  const totalClasses = counts.length;
  const maxStudents = Math.max(
    1,
    ...counts.map((item) => Number(item.total_students) || 0),
  );

  return (
    <div className="page-enter space-y-6 sm:space-y-7">
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#17264b] via-[#203c70] to-[#286b91] px-6 py-7 text-white shadow-xl shadow-blue-950/10 sm:px-8 sm:py-8">
        <div className="absolute -right-12 -top-24 -z-10 h-72 w-72 rounded-full border-[36px] border-white/[0.06]" />
        <div className="absolute -bottom-28 right-1/4 -z-10 h-64 w-64 rounded-full bg-sky-300/10 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-sky-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            SCHOOL OVERVIEW
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome to Al-Aqmar
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80 sm:text-base">
            Your school's academic snapshot, bringing students, teachers, and performance information together.
          </p>
        </div>
        <div className="relative mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate("/students")}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#17264b] shadow-sm transition hover:-translate-y-0.5 hover:bg-sky-50"
          >
            Explore students
            <HiOutlineArrowUpRight size={17} />
          </button>
          <button
            type="button"
            onClick={() => navigate("/reports")}
            className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
          >
            View reports
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total students"
          value={totalStudents.toLocaleString()}
          hint="Registered student records"
          icon={HiOutlineUsers}
          accent="bg-sky-50 text-sky-700"
        />
        <StatCard
          label="Total teachers"
          value={totalTeachers.toLocaleString()}
          hint="Teachers in the directory"
          icon={HiOutlineAcademicCap}
          accent="bg-indigo-50 text-indigo-700"
        />
        <StatCard
          label="School average"
          value={`${schoolAverage.toFixed(1)}%`}
          hint="Based on student averages"
          icon={TbChartBarPopular}
          accent="bg-violet-50 text-violet-700"
        />
        <StatCard
          label="Classes"
          value={totalClasses.toLocaleString()}
          hint="Classes with student records"
          icon={HiOutlineBookOpen}
          accent="bg-emerald-50 text-emerald-700"
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.035)]">
        <SectionHeading
          title="Top students"
          description="Students ranked by their recorded average"
          action={
            <button
              type="button"
              onClick={() => navigate("/students")}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-sky-700 transition hover:bg-sky-50"
            >
              View directory <HiOutlineArrowUpRight size={15} />
            </button>
          }
        />
        {topStudents.length ? (
          <div className="custom-scroll overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Class</th>
                  <th className="px-6 py-3.5 text-right">Average</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topStudents.slice(0, 6).map((student, index) => {
                  const average = Number(student.avgarge) || 0;
                  return (
                    <tr key={student.id} className="transition hover:bg-sky-50/40">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold ${index === 0 ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="font-semibold text-slate-800">{student.full_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{student.class_name || "—"}</td>
                      <td className="px-6 py-4 text-right">
                        <span className="inline-flex rounded-lg bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">
                          {average.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState message="No student ranking data is available yet." />
        )}
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.035)]">
          <SectionHeading
            title="Student distribution"
            description="How students are distributed across classes"
          />
          <div className="space-y-5 p-5 sm:p-6">
            {counts.length ? (
              counts.map((item) => {
                const count = Number(item.total_students) || 0;
                const percentage = Math.round((count / totalStudents) * 100) || 0;
                const width = Math.round((count / maxStudents) * 100);
                return (
                  <div key={item.class_name}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="truncate text-sm font-semibold text-slate-700">{item.class_name}</span>
                      <span className="shrink-0 text-xs font-semibold text-slate-500">
                        {count} students <span className="ml-1 text-slate-400">({percentage}%)</span>
                      </span>
                    </div>
                    <div
                      className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-label={`${item.class_name} student distribution`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percentage}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 transition-all duration-700"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyState message="No class distribution data is available yet." />
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_24px_rgba(15,23,42,0.035)]">
          <SectionHeading
            title="Teacher directory"
            description="A quick look at the teaching team"
            action={
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                {teachers.length} teachers
              </span>
            }
          />
          <div className="max-h-[390px] space-y-2 overflow-y-auto p-4 custom-scroll sm:p-5">
            {teachers.length ? (
              teachers.slice(0, 7).map((teacher) => (
                <div
                  key={teacher.id}
                  className="flex items-center gap-3 rounded-xl border border-transparent px-3 py-3 transition hover:border-slate-100 hover:bg-slate-50"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-100 to-indigo-100 text-sm font-bold text-indigo-700">
                    {(teacher.full_name || "T").trim().charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{teacher.full_name}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{teacher.subject || "Subject not specified"}</p>
                  </div>
                  <span className="hidden text-[11px] text-slate-400 sm:block">ID: {teacher.id}</span>
                </div>
              ))
            ) : (
              <EmptyState message="No teacher records are available yet." />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
