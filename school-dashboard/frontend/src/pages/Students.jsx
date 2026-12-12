import { useEffect, useMemo, useState } from "react";
import { HiOutlineAcademicCap, HiOutlineSearch, HiOutlineUserGroup, HiOutlineX } from "react-icons/hi";
import api from "../services/api";

function Modal({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="presentation">
      <button aria-label="Close student grades" className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="student-modal-title" className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <h2 id="student-modal-title" className="text-lg font-bold text-slate-900">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"><HiOutlineX size={21} /></button>
        </header>
        <div className="max-h-[calc(90vh-76px)] overflow-y-auto p-6">{children}</div>
      </section>
    </div>
  );
}

function Metric({ label, value, note }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      {note ? <p className="mt-1 text-xs text-slate-500">{note}</p> : null}
    </div>
  );
}

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [q, setQ] = useState("");
  const [grade, setGrade] = useState("ALL");
  const [sort, setSort] = useState("name");
  const [selectedId, setSelectedId] = useState(null);
  const [selectedExams, setSelectedExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [examLoading, setExamLoading] = useState(false);
  const [error, setError] = useState("");
  const [examError, setExamError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/students"), api.get("/classes")])
      .then(([studentsRes, classesRes]) => {
        if (!active) return;
        setStudents(Array.isArray(studentsRes.data) ? studentsRes.data : []);
        setClasses(Array.isArray(classesRes.data) ? classesRes.data : []);
      })
      .catch((err) => {
        console.error(err);
        if (active) setError("We couldn't load student information. Please try again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedStudent = useMemo(
    () => students.find((student) => String(student.id) === String(selectedId)) || null,
    [students, selectedId],
  );

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const result = students.filter((student) => {
      const matchesGrade = grade === "ALL" || student.class === grade;
      const searchable = [student.full_name, student.phone_number, student.id].join(" ").toLowerCase();
      return matchesGrade && (!query || searchable.includes(query));
    });
    return result.sort((a, b) => {
      if (sort === "average-high") return (Number(b.avgarge) || 0) - (Number(a.avgarge) || 0);
      if (sort === "average-low") return (Number(a.avgarge) || 0) - (Number(b.avgarge) || 0);
      return String(a.full_name || "").localeCompare(String(b.full_name || ""));
    });
  }, [students, q, grade, sort]);

  const average = useMemo(() => {
    if (!filtered.length) return "—";
    return (filtered.reduce((sum, student) => sum + (Number(student.avgarge) || 0), 0) / filtered.length).toFixed(1);
  }, [filtered]);

  const handleOpenGrades = async (student) => {
    setSelectedId(student.id);
    setSelectedExams([]);
    setExamError("");
    setExamLoading(true);
    try {
      const response = await api.get(`/students/${student.id}/results`);
      setSelectedExams(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error(err);
      setExamError("Exam results could not be loaded. Please close this window and try again.");
    } finally {
      setExamLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedId(null);
    setSelectedExams([]);
    setExamError("");
  };

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">Loading students...</div>;
  if (error) return <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">{error}</div>;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-100">Student directory</p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Students</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">Find student records, review class averages, and open individual exam results.</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3">
            <HiOutlineUserGroup size={26} />
            <div><p className="text-2xl font-bold">{students.length}</p><p className="text-xs text-blue-100">Registered students</p></div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Metric label="Students in view" value={filtered.length} note={grade === "ALL" ? "Across all grades" : grade} />
        <Metric label="Average in view" value={average} note="Based on the listed student averages" />
        <Metric label="Classes available" value={classes.length} note="Classes returned by the school API" />
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="font-bold text-slate-900">Find a student</h2><p className="mt-1 text-sm text-slate-500">Search by name, phone number, or student ID.</p></div>
          <span className="text-sm text-slate-500">{filtered.length} of {students.length} shown</span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="relative md:col-span-1">
            <span className="sr-only">Search students</span>
            <HiOutlineSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={19} />
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Search students..." className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100" />
          </label>
          <label><span className="sr-only">Filter by grade</span><select value={grade} onChange={(event) => setGrade(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"><option value="ALL">All grades</option>{classes.map((item) => <option key={item.id ?? item.classes_name} value={item.classes_name}>{item.classes_name}</option>)}</select></label>
          <label><span className="sr-only">Sort students</span><select value={sort} onChange={(event) => setSort(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"><option value="name">Sort: Name (A–Z)</option><option value="average-high">Average: Highest first</option><option value="average-low">Average: Lowest first</option></select></label>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-slate-900">Student records</h2><span className="text-xs font-medium text-slate-500">Select a record to view grades</span></div>
        {filtered.length ? <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filtered.map((student) => {
            const mark = Number(student.avgarge);
            const validMark = Number.isFinite(mark);
            return <article key={student.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><HiOutlineAcademicCap size={25} /></div>
                <div className="min-w-0 flex-1">
                  <button onClick={() => handleOpenGrades(student)} className="text-left text-base font-bold text-slate-900 transition hover:text-blue-700 focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">{student.full_name || "Unnamed student"}</button>
                  <p className="mt-1 text-sm text-slate-500">{student.class || "Class not specified"} <span className="px-1.5 text-slate-300">•</span> ID: {student.id}</p>
                </div>
                <div className="shrink-0 rounded-xl bg-slate-50 px-3 py-2 text-right"><p className="text-lg font-bold text-slate-900">{validMark ? mark.toFixed(1) : "—"}</p><p className="text-[11px] text-slate-500">Average</p></div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <p className="text-sm text-slate-500">{student.phone_number || "No phone number recorded"}</p>
                <button onClick={() => handleOpenGrades(student)} className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">View exam grades <span aria-hidden="true">→</span></button>
              </div>
            </article>;
          })}
        </div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><HiOutlineSearch className="mx-auto text-slate-300" size={32} /><h3 className="mt-3 font-semibold text-slate-800">No students found</h3><p className="mt-1 text-sm text-slate-500">Try another name or change the grade filter.</p><button onClick={() => { setQ(""); setGrade("ALL"); }} className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-900">Clear filters</button></div>}
      </section>

      <Modal open={!!selectedStudent} title={selectedStudent ? `${selectedStudent.full_name} — Exam grades` : "Exam grades"} onClose={closeModal}>
        {selectedStudent ? <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-blue-50 p-4"><div><p className="font-semibold text-slate-900">{selectedStudent.class || "Class not specified"}</p><p className="mt-1 text-xs text-slate-500">Student ID: {selectedStudent.id}</p></div><div className="text-right"><p className="text-xl font-bold text-blue-800">{Number.isFinite(Number(selectedStudent.avgarge)) ? Number(selectedStudent.avgarge).toFixed(1) : "—"}</p><p className="text-xs text-slate-500">Recorded average</p></div></div>
          {examLoading ? <p className="py-8 text-center text-sm text-slate-500">Loading exam results...</p> : examError ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{examError}</p> : <div className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><h3 className="font-semibold text-slate-900">Exam history</h3><span className="text-xs text-slate-500">{selectedExams.length} records</span></div>
            {selectedExams.length ? <div className="overflow-x-auto"><table className="w-full min-w-[440px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3 font-semibold">Subject</th><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 text-right font-semibold">Mark</th></tr></thead><tbody className="divide-y divide-slate-100">{selectedExams.map((exam) => <tr key={exam.exam_id}><td className="px-4 py-3 font-medium text-slate-800">{exam.subject || "—"}</td><td className="px-4 py-3 text-slate-600">{exam.date ? new Date(exam.date).toLocaleDateString() : "—"}</td><td className="px-4 py-3 text-right font-semibold text-slate-900">{exam.mark ?? "—"} / {exam.total_mark ?? 100}</td></tr>)}</tbody></table></div> : <p className="px-4 py-8 text-center text-sm text-slate-500">No exam results are recorded for this student yet.</p>}
          </div>}
        </div> : null}
      </Modal>
    </div>
  );
}
