import { useState, useEffect } from "react";
import {
  Heart,
  Sparkles,
  BookOpen,
  Loader2,
  RefreshCw,
  Share2,
  Moon,
  Star,
  Users,
  Search,
} from "lucide-react";

const fontLink = document.createElement("link");
fontLink.href =
  "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700;800&display=swap";
fontLink.rel = "stylesheet";
if (!document.querySelector('link[href*="Amiri"]')) {
  document.head.appendChild(fontLink);
}

export default function App() {
  const [emotionText, setEmotionText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchCount, setSearchCount] = useState(0);
  const [stats, setStats] = useState({ totalVisitors: 0, totalSearches: 0 });

  useEffect(() => {
    const recordVisit = async () => {
      try {
        const response = await fetch("/api/visitor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        const data = await response.json();
        setStats({
          totalVisitors: data.totalVisitors,
          totalSearches: data.totalSearches,
        });
      } catch (err) {
        console.error("Failed to record visit:", err);
      }
    };
    recordVisit();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch("/api/analytics");
      const data = await response.json();
      setStats({
        totalVisitors: data.totalVisitors,
        totalSearches: data.totalSearches,
      });
    } catch (err) {
      console.error("Failed to fetch analytics:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!emotionText.trim()) {
      setError("الرجاء كتابة مشاعرك");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ emotionText: emotionText.trim() }),
      });

      if (!response.ok) {
        throw new Error("حدث خطأ أثناء التحليل");
      }

      const data = await response.json();
      setResult(data);
      setEmotionText("");
      setSearchCount((prev) => prev + 1);

      await fetchAnalytics();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNewSearch = () => {
    setResult(null);
    setEmotionText("");
    setError("");
  };

  const handleShare = () => {
    const text = `${result.verse.arabic}\n\nسورة ${result.verse.surah} - آية ${result.verse.verse}\n\n${result.dua.arabic}`;

    if (navigator.share) {
      navigator
        .share({
          title: "سَكِينَة",
          text: text,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      alert("تم نسخ النص إلى الحافظة ✨");
    }
  };

  if (result) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l30 30-30 30L0 30 30 0zm0 10L10 30l20 20 20-20-20-20z' fill='%23059669' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          }}
        />

        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 right-10 w-32 h-32">
            <Star className="w-full h-full text-emerald-600 animate-pulse" />
          </div>
          <div className="absolute bottom-20 left-10 w-24 h-24">
            <Moon
              className="w-full h-full text-teal-600 animate-pulse"
              style={{ animationDelay: "1s" }}
            />
          </div>
          <div className="absolute top-1/2 left-1/4 w-20 h-20">
            <Sparkles
              className="w-full h-full text-cyan-600 animate-pulse"
              style={{ animationDelay: "2s" }}
            />
          </div>
        </div>

        <div className="relative container max-w-5xl mx-auto px-4 py-8 md:py-16">
          <div className="bg-white/90 backdrop-blur-md shadow-2xl rounded-3xl overflow-hidden border border-emerald-100">
            <div className="relative bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-6 py-10 md:px-10 md:py-16">
              <div className="absolute inset-0 bg-black/5" />
              <div className="relative text-center space-y-4">
                <h1
                  className="text-4xl md:text-5xl font-bold text-white drop-shadow-lg"
                  style={{
                    fontFamily: "Cairo, system-ui, sans-serif",
                    letterSpacing: "-0.02em",
                  }}
                >
                  سَكِينَة
                </h1>
                <div className="flex items-center justify-center gap-2">
                  <div className="h-px w-12 bg-white/50" />
                  <p
                    className="text-xl md:text-2xl text-white/95"
                    style={{ fontFamily: "Amiri, serif", fontWeight: 500 }}
                  >
                    ﴿ شِفَاءٌ لِّمَا فِي الصُّدُورِ ﴾
                  </p>
                  <div className="h-px w-12 bg-white/50" />
                </div>
              </div>
            </div>

            <div className="p-6 md:p-10 space-y-6">
              <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50 rounded-2xl p-6 md:p-10 border-r-4 border-emerald-500 shadow-md hover:shadow-lg transition-shadow">
                <div className="space-y-6">
                  <p
                    className="text-3xl md:text-4xl text-gray-900 text-center leading-loose"
                    style={{
                      fontFamily: "Amiri, serif",
                      fontWeight: 500,
                      letterSpacing: "0.02em",
                    }}
                  >
                    {result.verse.arabic}
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent" />
                    <Sparkles className="w-4 h-4 text-emerald-500" />
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent" />
                  </div>
                  <p className="text-lg md:text-xl text-gray-700 text-center leading-relaxed">
                    {result.verse.english}
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-2">
                    <div className="px-4 py-2 bg-emerald-100 rounded-full">
                      <p className="text-sm font-semibold text-emerald-800">
                        سورة {result.verse.surah} · آية {result.verse.verse}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 md:p-8 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">
                    التفسير المبسط
                  </h3>
                </div>
                <p className="text-gray-700 leading-relaxed text-base md:text-lg pr-2">
                  {result.verse.tafsir}
                </p>
              </div>

              <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 rounded-2xl p-6 md:p-8 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-md">
                    <Heart className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">
                    دعاء مأثور
                  </h3>
                </div>
                <div className="space-y-4">
                  <p
                    className="text-2xl md:text-3xl text-gray-900 text-center leading-loose"
                    style={{
                      fontFamily: "Amiri, serif",
                      fontWeight: 500,
                      letterSpacing: "0.02em",
                    }}
                  >
                    {result.dua.arabic}
                  </p>
                  <div className="h-px bg-gradient-to-r from-transparent via-purple-300 to-transparent" />
                  <p className="text-base md:text-lg text-gray-600 text-center leading-relaxed">
                    {result.dua.english}
                  </p>
                  <div className="flex items-center justify-center pt-2">
                    <div className="px-4 py-2 bg-purple-100 rounded-full">
                      <p className="text-sm font-medium text-purple-800">
                        {result.dua.source}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 md:p-8 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">
                    كلمة دعم وتشجيع
                  </h3>
                </div>
                <p className="text-gray-700 leading-relaxed text-base md:text-lg pr-2">
                  {result.supportMessage}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  onClick={handleNewSearch}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-4 px-6 rounded-xl font-bold hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2 text-lg"
                >
                  <RefreshCw className="w-5 h-5" />
                  بحث جديد
                </button>
                <button
                  onClick={handleShare}
                  className="sm:w-auto bg-white border-2 border-emerald-600 text-emerald-700 py-4 px-8 rounded-xl font-bold hover:bg-emerald-50 transition-all duration-300 shadow-md hover:shadow-lg hover:scale-[1.02] flex items-center justify-center gap-2 text-lg"
                >
                  <Share2 className="w-5 h-5" />
                  مشاركة
                </button>
              </div>
            </div>
          </div>

          {searchCount > 0 && (
            <div className="mt-8 bg-white/80 backdrop-blur-sm border border-emerald-100 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-center gap-3">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                <p className="text-lg text-gray-700">
                  عدد البحوث في هذه الجلسة:{" "}
                  <span className="font-bold text-emerald-600">
                    {searchCount}
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l30 30-30 30L0 30 30 0zm0 10L10 30l20 20 20-20-20-20z' fill='%23059669' fill-rule='evenodd'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 right-20 w-40 h-40">
          <Star className="w-full h-full text-emerald-600 animate-pulse" />
        </div>
        <div className="absolute bottom-32 left-20 w-32 h-32">
          <Moon
            className="w-full h-full text-teal-600 animate-pulse"
            style={{ animationDelay: "1s" }}
          />
        </div>
        <div className="absolute top-1/3 left-1/3 w-24 h-24">
          <Sparkles
            className="w-full h-full text-cyan-600 animate-pulse"
            style={{ animationDelay: "2s" }}
          />
        </div>
      </div>

      <div className="relative container max-w-5xl mx-auto px-4 py-12 md:py-20">
        <div className="text-center mb-12 md:mb-16 space-y-6">
          <div className="flex justify-center mb-8">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 blur-2xl opacity-30 group-hover:opacity-40 transition-opacity rounded-full" />
            </div>
          </div>

          <h1
            className="text-5xl md:text-7xl font-bold text-gray-900 mb-4 drop-shadow-sm"
            style={{
              fontFamily: "'Scheherazade New', serif",
              letterSpacing: "-0.01em",
            }}
          >
            سَكِينَة
          </h1>
          <br />
          <br />

          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-emerald-400" />
            <p
              className="text-2xl md:text-3xl text-emerald-700 font-semibold"
              style={{ fontFamily: "Amiri, serif", fontWeight: 600 }}
            >
              ﴿ شِفَاءٌ لِّمَا فِي الصُّدُورِ ﴾
            </p>
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-emerald-400" />
          </div>

          <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed px-4">
            شارك مشاعرك وهمومك، واحصل على آية قرآنية مناسبة مع دعاء مأثور وكلمات
            دعم تلامس قلبك وتُطمئن روحك
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-md border border-emerald-100 shadow-2xl rounded-3xl p-8 md:p-12 hover:shadow-3xl transition-shadow">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4">
              <label
                htmlFor="emotion"
                className="text-xl font-bold text-gray-900 flex items-center gap-3"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-md">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                اكتب شعورك أو همّك
              </label>

              <textarea
                id="emotion"
                value={emotionText}
                onChange={(e) => setEmotionText(e.target.value)}
                placeholder="مثال: أشعر بالحزن والضيق  أو أشعر بالقلق من المستقبل  أو أشعر بالامتنان والشكر لله "
                className="w-full min-h-[180px] p-5 border-2 border-gray-200 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none transition-all resize-none text-lg bg-gradient-to-br from-white to-gray-50 shadow-inner"
                disabled={loading}
              />

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <p className="text-red-600 font-medium flex items-center gap-2">
                    <span className="text-xl">⚠️</span>
                    {error}
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !emotionText.trim()}
              className="w-full text-xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-700 hover:via-teal-700 hover:to-cyan-700 text-white py-5 px-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-xl flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  جارٍ البحث عن آيات مناسبة
                </>
              ) : (
                <>
                  ابحث عن السكينة
                  <Sparkles className="w-6 h-6" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-8 bg-white/80 backdrop-blur-sm border border-emerald-100 rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-gray-600 mb-1">
                <Users className="w-5 h-5 text-emerald-600" />
                <span className="text-sm font-medium">الزوار</span>
              </div>
              <p className="text-3xl font-bold text-emerald-600">
                {stats.totalVisitors.toLocaleString()}
              </p>
            </div>
            <div className="w-px h-12 bg-gray-200"></div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-gray-600 mb-1">
                <Search className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium">البحوث</span>
              </div>
              <p className="text-3xl font-bold text-blue-600">
                {stats.totalSearches.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center space-y-4">
          <p
            className="text-sm text-gray-400"
            style={{ fontFamily: "Amiri, serif", fontWeight: 500 }}
          >
            ﴿ وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ
            لِّلْمُؤْمِنِينَ ﴾
          </p>
        </div>
      </div>
    </div>
  );
}
