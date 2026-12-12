import { useEffect, useMemo, useState } from "react";
import { HiOutlineBookOpen, HiOutlineCalendar, HiOutlineSearch, HiOutlineUser } from "react-icons/hi";
import api from "../services/api";

export default function Lectures() {
  const [lectures, setLectures] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [grade, setGrade] = useState("ALL");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/lectures"), api.get("/classes"), api.get("/teachers")])
      .then(([lecturesRes, classesRes, teachersRes]) => {
        if (!active) return;
        setLectures(Array.isArray(lecturesRes.data) ? lecturesRes.data : []);
        setClasses(Array.isArray(classesRes.data) ? classesRes.data : []);
        setTeachers(Array.isArray(teachersRes.data) ? teachersRes.data : []);
      })
      .catch((err) => {
        console.error(err);
        if (active) setError("We couldn't load the lecture schedule. Please try again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const teacherById = useMemo(() => new Map(teachers.map((teacher) => [String(teacher.id), teacher.full_name])), [teachers]);
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return lectures.filter((lecture) => {
      const matchesGrade = grade === "ALL" || lecture.class_name === grade;
      const teacher = teacherById.get(String(lecture.teacher_id)) || "";
      const searchable = [lecture.title, lecture.subjects, teacher, lecture.days, lecture.class_name].join(" ").toLowerCase();
      return matchesGrade && (!query || searchable.includes(query));
    }).sort((a, b) => String(a.class_name || "").localeCompare(String(b.class_name || "")) || String(a.title || "").localeCompare(String(b.title || "")));
  }, [lectures, grade, q, teacherById]);

  const gradeCount = useMemo(() => new Set(lectures.map((lecture) => lecture.class_name).filter(Boolean)).size, [lectures]);

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">Loading lectures...</div>;
  if (error) return <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">{error}</div>;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-cyan-700 via-blue-800 to-indigo-900 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-100">Academic timetable</p><h1 className="mt-2 text-2xl font-bold sm:text-3xl">Lectures</h1><p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">Browse the lecture schedule by grade, subject, teacher, or teaching day.</p></div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3"><HiOutlineBookOpen size={26} /><div><p className="text-2xl font-bold">{lectures.length}</p><p className="text-xs text-blue-100">Scheduled lectures</p></div></div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Lectures in view</p><p className="mt-2 text-2xl font-bold text-slate-900">{filtered.length}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Grades with lectures</p><p className="mt-2 text-2xl font-bold text-slate-900">{gradeCount}</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">Teachers listed</p><p className="mt-2 text-2xl font-bold text-slate-900">{teachers.length}</p></div>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-bold text-slate-900">Filter schedule</h2><p className="mt-1 text-sm text-slate-500">Search across lecture titles, subjects, teachers, and days.</p></div><span className="text-sm text-slate-500">{filtered.length} results</span></div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="relative md:col-span-2"><span className="sr-only">Search lectures</span><HiOutlineSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} /><input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search subject, teacher, or day..." className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" /></label>
          <label><span className="sr-only">Filter by grade</span><select value={grade} onChange={(event) => setGrade(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"><option value="ALL">All grades</option>{classes.map((item) => <option key={item.id ?? item.classes_name} value={item.classes_name}>{item.classes_name}</option>)}</select></label>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-slate-900">Lecture directory</h2><span className="text-xs font-medium text-slate-500">Read-only schedule</span></div>
        {filtered.length ? <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filtered.map((lecture) => <article key={lecture.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-cyan-200 hover:shadow-md">
            <div className="flex items-start gap-4 p-5"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700"><HiOutlineBookOpen size={24} /></div><div className="min-w-0 flex-1"><p className="break-words text-base font-bold text-slate-900">{lecture.title || "Untitled lecture"}</p><p className="mt-1 text-sm text-slate-500">{lecture.subjects || "Subject not specified"}</p></div><span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{lecture.class_name || "No grade"}</span></div>
            <div className="grid grid-cols-1 gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:grid-cols-2">
              <div className="flex items-center gap-2 text-sm text-slate-600"><HiOutlineUser className="shrink-0 text-slate-400" size={17} /><span className="truncate">{teacherById.get(String(lecture.teacher_id)) || "Teacher not assigned"}</span></div>
              <div className="flex items-center gap-2 text-sm text-slate-600"><HiOutlineCalendar className="shrink-0 text-slate-400" size={17} /><span>{lecture.days || "Days not specified"}</span></div>
            </div>
            <div className="px-5 py-3 text-right text-xs text-slate-400">Lecture ID: {lecture.id}</div>
          </article>)}
        </div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><HiOutlineBookOpen className="mx-auto text-slate-300" size={32} /><h3 className="mt-3 font-semibold text-slate-800">No lectures found</h3><p className="mt-1 text-sm text-slate-500">Try a different search term or grade.</p><button onClick={() => { setQ(""); setGrade("ALL"); }} className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-900">Clear filters</button></div>}
      </section>
    </div>
  );
}
