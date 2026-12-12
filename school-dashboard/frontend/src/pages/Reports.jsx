import { useEffect, useMemo, useState } from "react";
import { HiOutlineChartBar, HiOutlineClipboardList, HiOutlineAcademicCap } from "react-icons/hi";
import api from "../services/api";

function ProgressBar({ label, value, detail }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  return <div className="space-y-2"><div className="flex items-center justify-between gap-3"><span className="text-sm font-medium text-slate-700">{label}</span><span className="text-sm font-bold tabular-nums text-slate-900">{safeValue.toFixed(1)}%</span></div><div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 transition-all duration-500" style={{ width: `${safeValue}%` }} /></div>{detail ? <p className="text-xs text-slate-500">{detail}</p> : null}</div>;
}

function StatCard({ icon: Icon, label, value, caption }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className="rounded-xl bg-blue-50 p-2 text-blue-700"><Icon size={20} /></span></div><p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{value}</p><p className="mt-1 text-xs text-slate-500">{caption}</p></div>;
}

export default function Reports() {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [passRate, setPassRate] = useState(0);
  const [grade, setGrade] = useState("ALL");
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/classes"), api.get("/dashboard/exam-performance"), api.get("/dashboard/pass-rate")])
      .then(([classesRes, performanceRes, passRateRes]) => {
        if (!active) return;
        setClasses(Array.isArray(classesRes.data) ? classesRes.data : []);
        setExams(Array.isArray(performanceRes.data) ? performanceRes.data : []);
        setPassRate(Number(passRateRes.data?.pass_rate) || 0);
      })
      .catch((err) => {
        console.error(err);
        if (active) setError("We couldn't load academic reports. Please try again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredExams = useMemo(() => exams.filter((exam) => grade === "ALL" || exam.class_name === grade), [exams, grade]);
  const metrics = useMemo(() => {
    const examsWithResults = filteredExams.filter((exam) => Number(exam.total_mark) > 0);
    const percentages = examsWithResults.map((exam) => Math.max(0, Math.min(100, (Number(exam.average_score) / Number(exam.total_mark)) * 100)));
    const average = percentages.length ? percentages.reduce((sum, value) => sum + value, 0) / percentages.length : 0;
    const highest = percentages.length ? Math.max(...percentages) : 0;
    const lowest = percentages.length ? Math.min(...percentages) : 0;
    return { average, highest, lowest, count: filteredExams.length, withResults: examsWithResults.length };
  }, [filteredExams]);

  const classPerformance = useMemo(() => {
    const groups = new Map();
    filteredExams.forEach((exam) => {
      const total = Number(exam.total_mark);
      if (!(total > 0)) return;
      const value = Math.max(0, Math.min(100, (Number(exam.average_score) / total) * 100));
      const current = groups.get(exam.class_name) || { total: 0, count: 0 };
      current.total += value;
      current.count += 1;
      groups.set(exam.class_name, current);
    });
    return [...groups.entries()].map(([name, item]) => ({ name, average: item.total / item.count, count: item.count })).sort((a, b) => b.average - a.average);
  }, [filteredExams]);

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">Loading reports...</div>;
  if (error) return <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">{error}</div>;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-violet-700 via-indigo-800 to-blue-900 p-6 text-white shadow-lg sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-100">School insights</p>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h1 className="text-2xl font-bold sm:text-3xl">Academic reports</h1><p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">Review exam performance and compare the available academic results by grade.</p></div><div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3"><p className="text-2xl font-bold">{exams.length}</p><p className="text-xs text-indigo-100">Exams in the report</p></div></div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-bold text-slate-900">Report filters</h2><p className="mt-1 text-sm text-slate-500">The grade filter applies to exam-based metrics and the exam list.</p></div><label className="w-full sm:w-64"><span className="sr-only">Filter reports by grade</span><select value={grade} onChange={(event) => setGrade(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"><option value="ALL">All grades</option>{classes.map((item) => <option key={item.id ?? item.classes_name} value={item.classes_name}>{item.classes_name}</option>)}</select></label></div>
        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Report sections"><button role="tab" aria-selected={tab === "overview"} onClick={() => setTab("overview")} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === "overview" ? "bg-blue-700 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>Overview</button><button role="tab" aria-selected={tab === "exams"} onClick={() => setTab("exams")} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${tab === "exams" ? "bg-blue-700 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>Exam list</button></div>
      </section>

      {tab === "overview" ? <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={HiOutlineChartBar} label="Average exam score" value={`${metrics.average.toFixed(1)}%`} caption={`Across ${metrics.withResults} exams with results`} />
          <StatCard icon={HiOutlineClipboardList} label="Exams in view" value={metrics.count} caption={grade === "ALL" ? "All grades" : grade} />
          <StatCard icon={HiOutlineAcademicCap} label="Highest exam average" value={`${metrics.highest.toFixed(1)}%`} caption="Among exams in the selected view" />
          <StatCard icon={HiOutlineChartBar} label="Lowest exam average" value={`${metrics.lowest.toFixed(1)}%`} caption="Among exams in the selected view" />
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="mb-5"><h2 className="font-bold text-slate-900">Performance by grade</h2><p className="mt-1 text-sm text-slate-500">Average exam score, normalized to a percentage of each exam's total mark.</p></div>{classPerformance.length ? <div className="space-y-5">{classPerformance.map((item) => <ProgressBar key={item.name} label={item.name || "Unassigned grade"} value={item.average} detail={`${item.count} exam${item.count === 1 ? "" : "s"} included`} />)}</div> : <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">No exam averages are available for this grade.</p>}</section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="mb-5"><h2 className="font-bold text-slate-900">School-wide pass rate</h2><p className="mt-1 text-sm text-slate-500">All recorded exam results across the school.</p></div><div className="flex items-end gap-3"><p className="text-5xl font-bold tracking-tight text-slate-900">{passRate.toFixed(1)}%</p><span className="mb-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">School-wide</span></div><div className="mt-5"><ProgressBar label="Students passing (mark ≥ 50)" value={passRate} /></div><p className="mt-5 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">This pass rate is returned by a school-wide API endpoint. It does not change when a specific grade is selected above.</p></section>
        </div>
      </div> : <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div><h2 className="font-bold text-slate-900">Exam performance</h2><p className="mt-1 text-sm text-slate-500">Average marks are shown as a percentage of each exam's total mark.</p></div><span className="text-sm text-slate-500">{filteredExams.length} exams</span></div>
        {filteredExams.length ? <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-6 py-4 font-semibold">Subject</th><th className="px-6 py-4 font-semibold">Grade</th><th className="px-6 py-4 text-right font-semibold">Average mark</th><th className="px-6 py-4 text-right font-semibold">Performance</th></tr></thead><tbody className="divide-y divide-slate-100">{filteredExams.map((exam) => { const total = Number(exam.total_mark); const mark = Number(exam.average_score); const percentage = total > 0 ? Math.max(0, Math.min(100, (mark / total) * 100)) : null; return <tr key={exam.exam_id} className="transition hover:bg-slate-50"><td className="px-6 py-4 font-semibold text-slate-800">{exam.subject || "—"}</td><td className="px-6 py-4 text-slate-600">{exam.class_name || "—"}</td><td className="px-6 py-4 text-right tabular-nums text-slate-700">{Number.isFinite(mark) ? mark.toFixed(1) : "—"} / {total > 0 ? total : "—"}</td><td className="px-6 py-4 text-right font-bold tabular-nums text-slate-900">{percentage === null ? "No results" : `${percentage.toFixed(1)}%`}</td></tr>; })}</tbody></table></div> : <div className="px-6 py-14 text-center"><p className="font-semibold text-slate-800">No exams found</p><p className="mt-1 text-sm text-slate-500">There are no exam records for the selected grade.</p></div>}
      </section>}
    </div>
  );
}
