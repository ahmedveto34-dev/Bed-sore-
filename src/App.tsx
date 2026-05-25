import { useState } from "react";
import { 
  ShieldAlert, 
  Activity, 
  ClipboardList, 
  AlertTriangle,
  QrCode,
  Loader2
} from "lucide-react";
import Markdown from "react-markdown";

export default function App() {
  const [clinicalLog, setClinicalLog] = useState("");
  const [isDelayed, setIsDelayed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinicalLog.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clinicalLog, isDelayed }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to process log");
      }

      setResult(data.evaluation);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setClinicalLog("");
    setIsDelayed(false);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-slate-100 text-slate-900 font-sans p-0 m-0" dir="rtl">
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md border-b-4 border-red-600 shrink-0">
        <div className="flex items-center gap-4">
          <div className="bg-red-600 p-2 rounded-sm text-2xl font-bold tracking-tighter hidden sm:block">BG</div>
          <div>
            <div className="flex items-center m-0">
              <ShieldAlert className="text-white w-6 h-6 ml-2 hidden sm:block" />
              <h1 className="text-xl font-bold uppercase tracking-tight m-0">BedSore Guardian | حارس القرح</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">محرك الذكاء الاصطناعي الطبي المرجعي - نظام الامتثال الإلزامي</p>
          </div>
        </div>
        <div className="text-left flex flex-col items-start sm:items-end ml-4">
          <div className="text-xs text-slate-400">رقم الجناح: 4B - العناية المركزة</div>
          <div className="flex items-center justify-end space-x-2 space-x-reverse text-xs font-mono font-bold text-lg mt-1 whitespace-nowrap">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1"></span>
            <span className="hidden sm:inline">CORE ACTIVE</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden p-4 sm:p-8 gap-4 justify-center">
        <div className="w-full max-w-4xl flex flex-col overflow-y-auto">
          {!result ? (
            <section className="bg-white border border-slate-300 shadow-sm p-6 rounded-lg flex flex-col gap-6 w-full">
              <div className="border-r-4 border-red-600 bg-slate-50 p-4 rounded-l-md">
                <h2 className="text-slate-900 font-bold flex items-center mb-2">
                  <ClipboardList className="ml-2 w-5 h-5 text-red-600" />
                  تسجيل الحالة السريرية
                </h2>
                <p className="text-sm text-slate-600">
                  (Braden Scale) الرجاء إدخال تفاصيل حركة المريض، الإحساس، الرطوبة، والنشاط لتقييم المخاطر.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label htmlFor="log" className="block text-sm font-bold text-slate-700">
                     ملاحظات التمريض (Clinical Log)
                  </label>
                  <textarea
                    id="log"
                    value={clinicalLog}
                    onChange={(e) => setClinicalLog(e.target.value)}
                    placeholder="مثال: المريض لا يتحرك أبداً، الجلد رطب باستمرار بسبب التعرق..."
                    className="w-full p-4 border border-slate-300 rounded-lg min-h-[160px] focus:ring-2 focus:ring-red-600 focus:border-red-600 resize-none text-slate-900 shadow-sm"
                    required
                  />
                </div>

                <div 
                  className={`border border-slate-300 rounded-lg p-4 transition-colors ${
                    isDelayed ? 'border-amber-500 bg-amber-50' : 'bg-slate-50'
                  }`}
                >
                  <label className="flex items-start cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isDelayed}
                      onChange={(e) => setIsDelayed(e.target.checked)}
                      className="w-5 h-5 mt-0.5 text-amber-600 border-slate-300 rounded focus:ring-amber-500 cursor-pointer accent-red-600 ml-3"
                    />
                    <div>
                      <span className="block font-bold text-slate-900 flex items-center">
                        تأخير في التقليب؟
                        {isDelayed && <AlertTriangle className="mr-2 text-amber-600 w-4 h-4" />}
                      </span>
                      <span className="block text-sm text-slate-600 mt-1">
                        تعليم هذا المربع سيقوم بتفعيل بروتوكول الإنذار وإشعار رئيسة الممرضين.
                      </span>
                    </div>
                  </label>
                </div>

                {error && (
                  <div className="bg-red-100 text-red-800 p-4 rounded flex items-start gap-4 border border-red-200">
                    <div className="text-2xl mt-[-2px]">⚠️</div>
                    <div>
                      <p className="font-bold text-red-900 text-sm">حدث خطأ</p>
                      <p className="text-sm text-red-800 break-words">{error}</p>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !clinicalLog.trim()}
                  className="w-full bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold py-4 rounded-lg flex items-center justify-center transition disabled:opacity-50"
                  dir="ltr"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin mr-2 w-5 h-5" />
                      PROCESSING LOG...
                    </>
                  ) : (
                    <>
                      <Activity className="mr-2 w-5 h-5" />
                      ANALYZE & ENFORCE
                    </>
                  )}
                </button>
              </form>
            </section>
          ) : (
            <section className="bg-white border border-slate-300 shadow-sm rounded-lg overflow-hidden flex flex-col w-full flex-1">
              <div className="bg-slate-800 text-white px-4 py-3 flex justify-between items-center">
                <span className="text-sm font-bold flex items-center">
                  <AlertTriangle className="ml-2 w-4 h-4 text-yellow-500" />
                  استجابة النظام
                </span>
                <span className="bg-red-500 text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-widest">إلزامي</span>
              </div>
              
              <div className="p-6 space-y-6 flex-1 flex flex-col">
                <div className="border-r-4 border-red-600 pr-4 markdown-body prose prose-slate marker:text-slate-400 max-w-none prose-h1:text-xl prose-h1:text-slate-900 prose-h2:text-lg prose-strong:text-slate-800 text-slate-700 leading-relaxed">
                  <Markdown>{result}</Markdown>
                </div>

                <div className="mt-auto pt-6">
                  <button
                    onClick={handleReset}
                    className="w-full bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold py-4 rounded-lg flex items-center justify-center transition"
                  >
                    تسجيل حالة جديدة
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {result && (
        <footer className="bg-amber-400 p-3 sm:px-6 flex flex-col sm:flex-row justify-between items-center text-amber-950 font-bold border-t border-amber-500 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] shrink-0 gap-3 z-10 relative">
          <div className="flex items-center gap-3">
            <div className="bg-black text-white w-8 h-8 flex items-center justify-center rounded-full shrink-0">!</div>
            <span className="text-xs sm:text-sm">متطلبات المسح: لن يتم اعتبار المهمة مكتملة ولن يتم تحديث السجلات القانونية إلا بمسح رمز QR الفعلي بجانب سرير المريض.</span>
          </div>
          <div className="bg-black/10 px-4 py-1 rounded border border-black/10 text-xs whitespace-nowrap">الحالة: قيد الانتظار [Pending]</div>
        </footer>
      )}
    </div>
  );
}
