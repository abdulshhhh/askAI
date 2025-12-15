"use client";

import { useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import type { ExplainResponse } from "@/types";

export default function Home() {
  const { data: session, status } = useSession();
  const [articleText, setArticleText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExplainResponse | null>(null);
  const [imageStyle, setImageStyle] = useState<"diagram" | "illustration" | "minimal" | "detailed">("illustration");
  const [speaking, setSpeaking] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!articleText.trim()) {
      alert("Please enter some article text");
      return;
    }

    setLoading(true);
    setResult(null);
    setShowQuiz(false);
    setQuizAnswers([]);

    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          articleText,
          imageStyle,
          generateDiagram: true
        }),
      });

      const data: ExplainResponse = await response.json();
      setResult(data);
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : "An error occurred",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTextToSpeech = (text: string) => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onend = () => setSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  const shareViaEmail = () => {
    if (!result?.simplifiedText) return;
    const subject = encodeURIComponent("Check out this simplified article");
    const body = encodeURIComponent(result.simplifiedText + (result.oneDriveFolder ? `\n\nView full content: ${result.oneDriveFolder}` : ''));
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const shareViaWhatsApp = () => {
    if (!result?.simplifiedText) return;
    const text = encodeURIComponent(result.simplifiedText.substring(0, 500) + (result.oneDriveFolder ? `\n\n📁 Full content: ${result.oneDriveFolder}` : ''));
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-base text-slate-600">Loading...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
        <div className="bg-white/90 backdrop-blur-sm p-8 rounded-2xl shadow-xl max-w-md w-full border border-white/50">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 mb-3 shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">SimplifyAI</h1>
            <p className="text-sm text-gray-600">Transform complex articles into simple insights</p>
          </div>
          
          <div className="bg-blue-50 rounded-xl p-4 mb-6 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-gray-700">
              <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
              </svg>
              <span>AI-powered simplification</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
              </svg>
              <span>2 AI-generated images saved to Drive</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
              </svg>
              <span>Tamil & Hindi translations included</span>
            </div>
          </div>
          
          <button
            onClick={() => signIn("google")}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2 shadow-md"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="white" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="white" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="white" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="white" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
          
          <p className="text-xs text-gray-500 text-center mt-4">
            🔒 100% Free • No credit card required
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Compact Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h1 className="text-lg font-bold text-gray-900">SimplifyAI</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-600 hidden sm:block">{session.user?.email}</span>
            <button
              onClick={() => signOut()}
              className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Left: Input + Settings */}
          <div className="lg:col-span-2 space-y-3">
            <div className="bg-white rounded-xl shadow-sm p-4 border border-slate-200">
              <h2 className="text-sm font-semibold text-gray-800 mb-3">Article Input</h2>
              <form onSubmit={handleSubmit} className="space-y-3">
                <textarea
                  value={articleText}
                  onChange={(e) => setArticleText(e.target.value)}
                  placeholder="Paste your article here..."
                  className="w-full h-64 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 resize-none text-sm"
                  disabled={loading}
                />

                {/* Settings Panel */}
                <div className="space-y-2">
                  <div>
                    <label className="text-xs font-medium text-gray-700 mb-1.5 block">Image Style</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(['diagram', 'illustration', 'minimal', 'detailed'] as const).map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => setImageStyle(style)}
                          className={`px-2 py-1.5 text-xs rounded-lg border transition ${
                            imageStyle === style
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-gray-700 border-slate-200 hover:border-blue-400'
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-purple-50 rounded-lg p-2 text-xs text-purple-800 border border-purple-200">
                    ✨ Tamil & Hindi translations included automatically
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !articleText.trim()}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2.5 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
                >
                  {loading ? 'Processing...' : 'Simplify & Explain'}
                </button>
              </form>
            </div>
          </div>

          {/* Right: Results */}
          <div className="lg:col-span-3 space-y-3">
            {!result && !loading && (
              <div className="bg-white rounded-xl shadow-sm p-8 border border-slate-200 flex flex-col items-center justify-center text-center h-96">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-600">Paste an article and click "Simplify & Explain"</p>
              </div>
            )}

            {loading && (
              <div className="bg-white rounded-xl shadow-sm p-12 border border-slate-200 flex flex-col items-center justify-center">
                <svg className="animate-spin h-10 w-10 text-blue-600 mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-sm text-gray-600 font-semibold mb-2">AI is working...</p>
                <p className="text-xs text-gray-500">Generating 2 images + Tamil & Hindi translations</p>
              </div>
            )}

            {result && !result.success && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800">
                <strong>Error:</strong> {result.error}
              </div>
            )}

            {result && result.success && (
              <div className="space-y-3">
                {/* Key Takeaways */}
                {result.summaryBullets && result.summaryBullets.length > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <h3 className="text-xs font-bold text-blue-900 mb-2 flex items-center gap-1.5">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                      </svg>
                      KEY TAKEAWAYS
                    </h3>
                    <ul className="space-y-1 text-xs text-blue-900">
                      {result.summaryBullets.map((bullet, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-blue-600 font-bold">•</span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Main Explanation */}
                <div className="bg-white rounded-xl shadow-sm p-4 border border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-gray-900">SIMPLIFIED EXPLANATION</h3>
                    <button
                      onClick={() => handleTextToSpeech(result.simplifiedText || '')}
                      className="p-1.5 rounded-lg hover:bg-slate-100 transition"
                      title="Read aloud"
                    >
                      {speaking ? (
                        <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 002 0V8a1 1 0 00-1-1zm4 0a1 1 0 00-1 1v4a1 1 0 002 0V8a1 1 0 00-1-1z" clipRule="evenodd"/>
                        </svg>
                      ) : (
                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd"/>
                        </svg>
                      )}
                    </button>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{result.simplifiedText}</p>
                </div>

                {/* Translations */}
                {result.translations && (
                  <div className="space-y-2">
                    {result.translations.tamil && (
                      <details className="bg-purple-50 border border-purple-200 rounded-xl overflow-hidden">
                        <summary className="px-4 py-2 text-xs font-bold text-purple-900 cursor-pointer hover:bg-purple-100">தமிழில் (Tamil)</summary>
                        <div className="px-4 py-3 text-sm text-purple-900 border-t border-purple-200">{result.translations.tamil}</div>
                      </details>
                    )}
                    {result.translations.hindi && (
                      <details className="bg-orange-50 border border-orange-200 rounded-xl overflow-hidden">
                        <summary className="px-4 py-2 text-xs font-bold text-orange-900 cursor-pointer hover:bg-orange-100">हिंदी में (Hindi)</summary>
                        <div className="px-4 py-3 text-sm text-orange-900 border-t border-orange-200">{result.translations.hindi}</div>
                      </details>
                    )}
                  </div>
                )}

                {/* Key Terms */}
                {result.keyTerms && result.keyTerms.length > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                    <h3 className="text-xs font-bold text-green-900 mb-2">KEY TERMS</h3>
                    <div className="grid grid-cols-1 gap-2">
                      {result.keyTerms.map((term, i) => (
                        <div key={i} className="bg-white rounded-lg p-2 border border-green-200">
                          <span className="text-xs font-bold text-green-900">{term.term}:</span>
                          <span className="text-xs text-green-800 ml-1">{term.definition}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Visual Images + Diagram */}
                <div className="space-y-3">
                  {result.images && result.images.length > 0 && (
                    <div className="bg-violet-50 border border-violet-200 rounded-xl p-4">
                      <h3 className="text-xs font-bold text-violet-900 mb-3">AI-GENERATED IMAGES</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {result.images.map((img, idx) => (
                          <div key={idx}>
                            <img src={img} alt={`Visual ${idx + 1}`} className="w-full rounded-lg shadow-sm" />
                            <p className="text-xs text-violet-700 mt-1 text-center">Image {idx + 1}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {result.diagram && (
                    <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
                      <h3 className="text-xs font-bold text-teal-900 mb-2">DIAGRAM</h3>
                      <pre className="text-xs text-teal-900 bg-white rounded p-2 overflow-auto">{result.diagram}</pre>
                    </div>
                  )}
                </div>

                {/* Related Topics */}
                {result.relatedTopics && result.relatedTopics.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                    <h3 className="text-xs font-bold text-amber-900 mb-2">RELATED TOPICS</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {result.relatedTopics.map((topic, i) => (
                        <span key={i} className="px-2 py-1 bg-white text-xs text-amber-800 rounded-lg border border-amber-300">{topic}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quiz */}
                {result.quiz && result.quiz.length > 0 && (
                  <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-bold text-indigo-900">TEST YOUR UNDERSTANDING</h3>
                      <button
                        onClick={() => setShowQuiz(!showQuiz)}
                        className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        {showQuiz ? 'Hide' : 'Show'} Quiz
                      </button>
                    </div>
                    {showQuiz && (
                      <div className="space-y-3">
                        {result.quiz.map((q, qIdx) => (
                          <div key={qIdx} className="bg-white rounded-lg p-3 border border-indigo-200">
                            <p className="text-xs font-medium text-gray-900 mb-2">{qIdx + 1}. {q.question}</p>
                            <div className="space-y-1">
                              {q.options.map((opt, oIdx) => (
                                <button
                                  key={oIdx}
                                  onClick={() => {
                                    const newAnswers = [...quizAnswers];
                                    newAnswers[qIdx] = oIdx;
                                    setQuizAnswers(newAnswers);
                                  }}
                                  className={`w-full text-left px-2 py-1.5 rounded text-xs transition ${
                                    quizAnswers[qIdx] === oIdx
                                      ? quizAnswers[qIdx] === q.correctAnswer
                                        ? 'bg-green-100 text-green-900 border border-green-300'
                                        : 'bg-red-100 text-red-900 border border-red-300'
                                      : 'bg-slate-50 text-gray-700 hover:bg-slate-100'
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="bg-white rounded-xl shadow-sm p-4 border border-slate-200">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={shareViaEmail}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      Email
                    </button>
                    <button
                      onClick={shareViaWhatsApp}
                      className="flex items-center justify-center gap-1.5 px-3 py-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg text-xs font-medium transition"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                      WhatsApp
                    </button>
                  </div>
                  {result.oneDriveFolder && (
                    <a
                      href={result.oneDriveFolder}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition w-full"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"/>
                      </svg>
                      Open in Google Drive
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
