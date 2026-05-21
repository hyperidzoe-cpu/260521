import React, { useState } from "react";
import { 
  Languages, 
  Send, 
  Sparkles, 
  Copy, 
  Check, 
  Trash2, 
  Loader2, 
  Bookmark, 
  Globe2,
  Volume2,
  ArrowRightLeft
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TranslationResult, PresetExpression } from "./types";
import AudioPlayer from "./components/AudioPlayer";

const CATEGORIES = ["🌍 전체", "✈️ 여행/공항", "🏨 호텔/숙소", "🍽️ 식당/카페", "🛒 쇼핑/결제", "🚨 긴급상황"];

const PRESET_EXPRESSIONS: PresetExpression[] = [
  {
    id: "preset-1",
    korean: "따뜻한 물 한 잔만 부탁드립니다.",
    category: "🍽️ 식당/카페",
    label: "식당에서 따뜻한 물 부탁하기"
  },
  {
    id: "preset-2",
    korean: "체크아웃 후에 짐을 보관해 주실 수 있나요?",
    category: "🏨 호텔/숙소",
    label: "호텔 체크아웃 후 짐 보관 묻기"
  },
  {
    id: "preset-3",
    korean: "가장 가까운 버스 정류장은 어디에 있나요?",
    category: "✈️ 여행/공항",
    label: "버스 정류장 위치 찾기"
  },
  {
    id: "preset-4",
    korean: "다른 사이즈나 다른 색상 제품이 있을까요?",
    category: "🛒 쇼핑/결제",
    label: "쇼핑 시 다른 사이즈/색상 묻기"
  },
  {
    id: "preset-5",
    korean: "죄송하지만 알레르기가 있어서 고수는 빼고 요리해 주세요.",
    category: "🍽️ 식당/카페",
    label: "알레르기로 고수 제외 요청하기"
  },
  {
    id: "preset-6",
    korean: "지갑을 잃어버렸어요. 경찰서에 연락해 주시겠어요?",
    category: "🚨 긴급상황",
    label: "지갑 분실 시 경찰 연락 지원 요청"
  },
  {
    id: "preset-7",
    korean: "메뉴판을 보여주시겠어요? 추천하시는 것도 말씀해 주세요.",
    category: "🍽️ 식당/카페",
    label: "카페/식당 메뉴판 및 추천 요청"
  },
  {
    id: "preset-8",
    korean: "와이파이 비밀번호가 무엇인가요?",
    category: "🏨 호텔/숙소",
    label: "Wi-Fi 비밀번호 질문하기"
  }
];

export default function App() {
  const [inputText, setInputText] = useState("");
  const [activeCategory, setActiveCategory] = useState("🌍 전체");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [errorString, setErrorString] = useState("");
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

  const handleTranslate = async (textToUse?: string) => {
    const text = textToUse !== undefined ? textToUse : inputText;
    if (!text.trim()) return;

    setIsLoading(true);
    setErrorString("");
    setResult(null);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "번역 및 음성 가이드 추출에 실패했습니다.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setErrorString(err.message || "서버와 통신하는 중 문제가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearInput = () => {
    setInputText("");
    setResult(null);
    setErrorString("");
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedStates(prev => ({ ...prev, [id]: true }));
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [id]: false }));
      }, 1500);
    });
  };

  // Prepares the formatted text for the copyable box matching the requested layout
  const getFormattedLiteralText = () => {
    if (!result) return "";
    return [
      `영어: ${result.english.translation} (음성 포함)`,
      `일본어: ${result.japanese.translation} (음성 포함)`,
      `중국어: ${result.chinese.translation} (음성 포함)`
    ].join("\n");
  };

  const filteredPresets = PRESET_EXPRESSIONS.filter(preset => 
    activeCategory === "🌍 전체" || preset.category === activeCategory
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans flex flex-col select-none dark:bg-slate-950 dark:text-slate-100">
      
      {/* Design Header */}
      <header className="flex items-center justify-between px-6 md:px-8 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-850 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2.5 rounded-lg text-white shadow-sm flex items-center justify-center">
            <Languages className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
              LingoGuide Pro
            </h1>
            <p className="text-xxs text-slate-400 dark:text-slate-500 font-bold -mt-0.5">3개국어 번역 및 음성 가이드</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Voice Engine Ready
          </span>
        </div>
      </header>

      {/* Main Container Section */}
      <main className="flex-1 flex flex-col p-4 md:p-8 gap-6 md:gap-8 max-w-7xl w-full mx-auto">
        
        {/* Intro/Summary Text */}
        <section className="text-center md:text-left">
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            한국어를 입력하면 영어, 일본어, 중국어로 자연스럽게 번역합니다.
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            자연스러운 일상 대화 표현부터 어조 분석, 발음 가이드, 그리고 해당 문장을 완벽히 읽어주는 오디오 음성 기능을 활용해 보세요.
          </p>
        </section>

        {/* Input & Presets Row */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Main Input Card - takes 7 cols in full row */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-850 shadow-sm p-5 md:p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-3 border-b border-slate-50 dark:border-slate-800/60 pb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Source Text (한국어 입력)
                </label>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 font-mono">
                    {inputText.length}/200자
                  </span>
                  {inputText && (
                    <button 
                      onClick={clearInput}
                      className="text-xs font-medium text-red-500 hover:text-red-600 flex items-center gap-1 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>초기화</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="relative">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value.slice(0, 200))}
                  placeholder="번역하고자 하는 한국어 문장을 입력하세요 (예: 안녕하세요, 근처에 가볼 만한 관광 명소가 있을까요?)"
                  rows={4}
                  className="w-full text-base md:text-lg font-medium text-slate-800 dark:text-slate-100 placeholder-slate-350 dark:placeholder-slate-550 border-none resize-none focus:outline-none bg-transparent"
                />
              </div>
            </div>

            {/* Translate Button */}
            <button
              onClick={() => handleTranslate()}
              disabled={isLoading || !inputText.trim()}
              className="w-full md:w-auto self-end px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-white font-bold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs active:scale-[0.99]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>실시간 번역 가이드 분석 중...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 ml-0.5" />
                  <span>3개국어 번역하기</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Presets Favorites Selector - takes 4 cols */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-850 shadow-sm p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <Bookmark className="w-4 h-4 text-blue-600 shrink-0" />
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">상황별 일상 표현 가이드</h3>
            </div>

            {/* Category selection bar */}
            <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none scroll-smooth">
              {CATEGORIES.map(category => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`text-xxs px-2.5 py-1 rounded-md whitespace-nowrap border transition-all ${
                    activeCategory === category 
                      ? "bg-slate-800 text-white border-slate-800 dark:bg-slate-700 dark:border-slate-700" 
                      : "bg-slate-50 text-slate-500 border-slate-100 dark:bg-slate-850 dark:text-slate-400 dark:border-slate-800 hover:bg-slate-100"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* List of presets */}
            <div className="flex flex-col gap-1.5 max-h-40 lg:max-h-56 overflow-y-auto pr-1 scrollbar-thin">
              {filteredPresets.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => {
                    setInputText(preset.korean);
                    handleTranslate(preset.korean);
                  }}
                  className="w-full text-left text-xs p-2.5 rounded-lg border border-slate-50 dark:border-slate-800 hover:border-blue-500/30 bg-slate-50/50 dark:bg-slate-850/50 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-all duration-150 flex items-center justify-between group"
                >
                  <span className="truncate pr-2">{preset.label}</span>
                  <ArrowRightLeft className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-blue-500 transition-all shrink-0" />
                </button>
              ))}
            </div>
          </div>

        </section>

        {/* Translation Output Grid or Ready States */}
        <section className="flex flex-col gap-6">
          
          <AnimatePresence mode="wait">
            
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-850 shadow-sm p-8 flex flex-col items-center justify-center gap-4 text-center min-h-[300px]"
              >
                <div className="relative flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin" />
                  <Sparkles className="w-5 h-5 text-blue-500 absolute animate-pulse" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">AI 일상 표현 가이드 구축 중...</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-400 mt-1 max-w-sm">
                    가장 적합하고 상황에 어울리는 일상적인 발음 가이드와 음역 억양 팁을 구성하고 음성 데이터를 연동하고 있습니다.
                  </p>
                </div>
              </motion.div>
            )}

            {errorString && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 text-red-700 dark:text-red-400 flex flex-col gap-2"
              >
                <p className="text-xs font-bold font-mono uppercase tracking-wider">⚠️ Translation Error</p>
                <p className="text-xs">{errorString}</p>
              </motion.div>
            )}

            {!isLoading && !result && !errorString && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-850 shadow-sm p-12 flex flex-col items-center justify-center gap-4 text-center min-h-[300px] text-slate-400"
              >
                <div className="p-4 bg-slate-50 dark:bg-slate-850 rounded-full text-slate-350 dark:text-slate-500">
                  <Globe2 className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">번역 도구가 준비되었습니다.</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm leading-relaxed">
                    한국어 입력 필드에 가이드가 필요한 문장을 입력하고 번역 버튼을 클릭하면, 영어, 일본어, 중국어로 읽기 편하게 번역됩니다.
                  </p>
                </div>
              </motion.div>
            )}

            {result && (
              <motion.div
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col gap-6"
              >
                
                {/* 3-Column Beautiful grid matching LingoGuide Pro design columns exactly */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                  
                  {/* English Column */}
                  <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-850 shadow-sm flex flex-col justify-between">
                    <div>
                      {/* Card Header matching style */}
                      <div className="p-4 border-b border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/60 rounded-t-xl flex justify-between items-center">
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">English</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 px-2 py-0.5 rounded font-bold uppercase">Casual</span>
                          <button
                            onClick={() => handleCopyText(result.english.translation, "en")}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-700 transition-all shrink-0"
                            title="번역문 복사"
                          >
                            {copiedStates["en"] ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 flex flex-col gap-3 min-h-[140px]">
                        <p className="text-base md:text-lg leading-relaxed text-slate-800 dark:text-slate-100 font-semibold">
                          {result.english.translation}
                        </p>
                        {result.english.pronunciation && (
                          <div className="text-xs text-slate-400 dark:text-slate-500 font-medium bg-blue-50/20 dark:bg-slate-950 px-2.5 py-1 rounded border border-blue-500/10 inline-block self-start">
                            🎤 Tip: {result.english.pronunciation}
                          </div>
                        )}
                        {result.english.note && (
                          <p className="text-xxs text-slate-400 dark:text-slate-500 leading-relaxed border-t border-slate-50 dark:border-slate-850 pt-2">
                            ℹ️ {result.english.note}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Footer Audio Player */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-850 rounded-b-xl">
                      <AudioPlayer lang="en" text={result.english.translation} themeColor="blue" />
                    </div>
                  </div>

                  {/* Japanese Column */}
                  <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-850 shadow-sm flex flex-col justify-between">
                    <div>
                      {/* Card Header matching style */}
                      <div className="p-4 border-b border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/60 rounded-t-xl flex justify-between items-center">
                        <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-widest">Japanese</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 px-2 py-0.5 rounded font-bold uppercase">Polite</span>
                          <button
                            onClick={() => handleCopyText(result.japanese.translation, "ja")}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-700 transition-all shrink-0"
                            title="번역문 복사"
                          >
                            {copiedStates["ja"] ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 flex flex-col gap-3 min-h-[140px]">
                        <p className="text-base md:text-lg leading-relaxed text-slate-800 dark:text-slate-100 font-semibold">
                          {result.japanese.translation}
                        </p>
                        {result.japanese.pronunciation && (
                          <div className="text-xs text-slate-400 dark:text-slate-500 font-mono bg-red-50/20 dark:bg-slate-950 px-2.5 py-1 rounded border border-red-500/10 inline-block self-start">
                            🎤 {result.japanese.pronunciation}
                          </div>
                        )}
                        {result.japanese.note && (
                          <p className="text-xxs text-slate-400 dark:text-slate-500 leading-relaxed border-t border-slate-50 dark:border-slate-850 pt-2">
                            ℹ️ {result.japanese.note}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Footer Audio Player */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-850 rounded-b-xl">
                      <AudioPlayer lang="ja" text={result.japanese.translation} themeColor="red" />
                    </div>
                  </div>

                  {/* Chinese Column */}
                  <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-850 shadow-sm flex flex-col justify-between">
                    <div>
                      {/* Card Header matching style */}
                      <div className="p-4 border-b border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/60 rounded-t-xl flex justify-between items-center">
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Chinese</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 px-2 py-0.5 rounded font-bold uppercase">Standard</span>
                          <button
                            onClick={() => handleCopyText(result.chinese.translation, "zh")}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-700 transition-all shrink-0"
                            title="번역문 복사"
                          >
                            {copiedStates["zh"] ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-5 flex flex-col gap-3 min-h-[140px]">
                        <p className="text-base md:text-lg leading-relaxed text-slate-800 dark:text-slate-100 font-semibold">
                          {result.chinese.translation}
                        </p>
                        {result.chinese.pronunciation && (
                          <div className="text-xs text-slate-400 dark:text-slate-500 font-mono bg-emerald-50/20 dark:bg-slate-950 px-2.5 py-1 rounded border border-emerald-500/10 inline-block self-start">
                            🎤 Pinyin: {result.chinese.pronunciation}
                          </div>
                        )}
                        {result.chinese.note && (
                          <p className="text-xxs text-slate-400 dark:text-slate-500 leading-relaxed border-t border-slate-50 dark:border-slate-850 pt-2">
                            ℹ️ {result.chinese.note}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Footer Audio Player */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-850 rounded-b-xl">
                      <AudioPlayer lang="zh" text={result.chinese.translation} themeColor="emerald" />
                    </div>
                  </div>

                </div>

                {/* literal text output block specified in instructions strictly formatted */}
                <div className="bg-slate-900 border border-slate-800 text-slate-100 p-5 rounded-xl shadow-md flex flex-col gap-3.5 mt-2">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
                      <Volume2 className="w-4 h-4 text-blue-500" />
                      <span>텍스트 답변 형식 결과 (복사용)</span>
                    </div>
                    <button
                      onClick={() => handleCopyText(getFormattedLiteralText(), "literal")}
                      className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all font-semibold cursor-pointer"
                      title="텍스트 형식 복사"
                    >
                      {copiedStates["literal"] ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>복사됨</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>형식 전체 복사</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed select-text text-slate-300 bg-slate-950 p-4 rounded-lg border border-slate-850/50">
                    {getFormattedLiteralText()}
                  </pre>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </section>

      </main>

      {/* Design Footer Info Bar */}
      <footer className="px-6 md:px-8 py-4 bg-slate-800 dark:bg-slate-950 text-slate-400 flex flex-col md:flex-row justify-between items-center gap-3 text-xs border-t border-slate-700 dark:border-slate-900">
        <div className="flex flex-wrap gap-4 md:gap-6 text-xxs font-medium uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-600">Server</span>
            <span className="text-white">Asia-Northeast</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-600">Accuracy</span>
            <span className="text-white">99.8%</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-600">Engine</span>
            <span className="text-white">LingoCore v2.4</span>
          </div>
        </div>
        <div className="text-[11px] italic opacity-85 text-center md:text-right">
          Real-time translation & Voice Guides powered by Gemini 3.5 & Google TTS
        </div>
      </footer>

    </div>
  );
}
