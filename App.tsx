import React, { useState, useEffect, useRef } from 'react';
import { generateMaturaImage, generateExamFeedback } from './services/geminiService';
import { LiveSessionManager } from './services/liveManager';
import { ExamState, MaturaTopic, ExamResult } from './types';
import { MATURA_TOPICS } from './constants';
import Button from './components/Button';

const App: React.FC = () => {
  const [examState, setExamState] = useState<ExamState>(ExamState.IDLE);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<MaturaTopic | null>(null);
  const [volume, setVolume] = useState(0);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [examResult, setExamResult] = useState<ExamResult | null>(null);

  // Live Manager Reference
  const liveManagerRef = useRef<LiveSessionManager | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (liveManagerRef.current) {
        liveManagerRef.current.disconnect();
      }
    };
  }, []);

  // Update document title based on state
  useEffect(() => {
    if (selectedTopic) {
        document.title = `Egzamin: ${selectedTopic.name}`;
    } else {
        document.title = "Matura Ustna - Egzaminator AI";
    }
  }, [selectedTopic]);

  const startExam = async (topic: MaturaTopic) => {
    setExamState(ExamState.GENERATING_IMAGE);
    setSelectedTopic(topic);
    setCurrentImage(null);
    setExamResult(null);

    try {
        const imageBase64 = await generateMaturaImage(topic.prompt);
        setCurrentImage(imageBase64);
        setExamState(ExamState.EXAM_IN_PROGRESS);
    } catch (e) {
        alert("Failed to generate image. Please check API Key or try again.");
        setExamState(ExamState.IDLE);
    }
  };

  const startLiveSession = async () => {
    if (!currentImage) return;

    try {
        if (liveManagerRef.current) {
            liveManagerRef.current.disconnect();
        }

        liveManagerRef.current = new LiveSessionManager();
        
        liveManagerRef.current.onVolumeChange = (vol) => {
            setVolume(prev => prev * 0.8 + vol * 0.2);
        };

        await liveManagerRef.current.connect(() => {
            setIsLiveConnected(false);
            setVolume(0);
        });

        setIsLiveConnected(true);
        
        setTimeout(() => {
            liveManagerRef.current?.sendImageContext(currentImage);
        }, 500);

    } catch (error) {
        console.error("Failed to connect live session", error);
        setIsLiveConnected(false);
        alert("Błąd połączenia. Sprawdź mikrofon i spróbuj ponownie.");
    }
  };

  const finishAndGrade = async () => {
      if (!liveManagerRef.current) return;

      // 1. Get Transcript
      const transcript = liveManagerRef.current.getTranscript();

      // 2. Disconnect Live Session
      liveManagerRef.current.disconnect();
      setIsLiveConnected(false);

      // 3. Set Loading State
      setExamState(ExamState.GRADING);

      // 4. Call Grading API
      try {
        const result = await generateExamFeedback(transcript);
        setExamResult(result);
        setExamState(ExamState.RESULTS);
      } catch (e) {
        console.error("Error grading:", e);
        setExamState(ExamState.IDLE);
        alert("Wystąpił błąd podczas oceniania.");
      }
  };

  const resetExam = () => {
    if (liveManagerRef.current) {
        liveManagerRef.current.disconnect();
        liveManagerRef.current = null;
    }
    setIsLiveConnected(false);
    setExamState(ExamState.IDLE);
    setCurrentImage(null);
    setSelectedTopic(null);
    setExamResult(null);
    document.title = "Matura Ustna - Egzaminator AI";
  };

  return (
    <div className="flex h-full flex-col md:flex-row bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center overflow-hidden">
        <div className="absolute inset-0 bg-gray-950/90 pointer-events-none z-0"></div>

        {/* Sidebar */}
        <aside className="relative z-10 w-full md:w-80 border-r border-white/10 bg-black/40 backdrop-blur-md flex flex-col h-[30vh] md:h-full">
            <div className="p-6 border-b border-white/10">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    MaturaAI
                </h1>
                <p className="text-gray-400 text-xs mt-2">Symulator Ustny (Live Voice)</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Wybierz Temat</div>
                {MATURA_TOPICS.map(topic => (
                    <button
                        key={topic.id}
                        onClick={() => startExam(topic)}
                        disabled={examState !== ExamState.IDLE && examState !== ExamState.RESULTS}
                        className={`w-full text-left p-3 rounded-lg transition-all text-sm font-medium border
                            ${selectedTopic?.id === topic.id 
                                ? 'bg-blue-600/20 border-blue-500 text-white' 
                                : 'bg-gray-800/40 border-transparent text-gray-400 hover:bg-gray-800 hover:text-white'}
                            disabled:opacity-50 disabled:cursor-not-allowed
                        `}
                    >
                        {topic.name}
                    </button>
                ))}
                
                {(examState !== ExamState.IDLE && examState !== ExamState.RESULTS) && (
                    <button 
                        onClick={resetExam}
                        className="w-full mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/50 text-red-400 hover:bg-red-500/20 text-sm font-medium transition-all"
                    >
                        Anuluj Egzamin
                    </button>
                )}
            </div>
        </aside>

        {/* Main Content */}
        <main className="relative z-10 flex-1 flex flex-col h-[70vh] md:h-full overflow-hidden">
            
            <header className="md:hidden p-4 border-b border-white/10 bg-black/40 flex justify-between items-center">
                <span className="font-bold text-white">{selectedTopic ? selectedTopic.name : 'Wybierz temat'}</span>
            </header>

            <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center justify-center relative">
                
                {/* IDLE */}
                {examState === ExamState.IDLE && (
                    <div className="flex flex-col items-center justify-center text-center max-w-lg animate-in fade-in duration-700">
                        <div className="w-24 h-24 bg-blue-500/10 rounded-full flex items-center justify-center mb-6 ring-1 ring-blue-500/50 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                            <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-4">Matura Ustna - Live AI</h2>
                        <p className="text-gray-400 mb-8 leading-relaxed">
                            Poczuj się jak na prawdziwym egzaminie. <br/>
                            1. Wybierz temat.<br/>
                            2. Otrzymaj obrazek.<br/>
                            3. <strong>Rozmawiaj głosowo</strong> i otrzymaj ocenę.
                        </p>
                    </div>
                )}

                {/* GENERATING IMAGE */}
                {examState === ExamState.GENERATING_IMAGE && (
                    <div className="flex flex-col items-center justify-center animate-pulse">
                         <div className="w-64 h-48 bg-gray-800 rounded-xl mb-4 flex items-center justify-center border border-gray-700">
                            <svg className="w-10 h-10 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                         </div>
                         <p className="text-blue-300 font-medium">Generowanie sceny egzaminacyjnej...</p>
                    </div>
                )}

                {/* GRADING LOADER */}
                {examState === ExamState.GRADING && (
                    <div className="flex flex-col items-center justify-center text-center">
                         <div className="w-20 h-20 relative mb-6">
                            <div className="absolute inset-0 rounded-full border-4 border-gray-700"></div>
                            <div className="absolute inset-0 rounded-full border-4 border-yellow-500 border-t-transparent animate-spin"></div>
                         </div>
                         <h2 className="text-2xl font-bold text-white mb-2">Analiza Wyników</h2>
                         <p className="text-gray-400">Egzaminator ocenia Twoją wypowiedź...</p>
                    </div>
                )}

                {/* RESULTS SCREEN */}
                {examState === ExamState.RESULTS && examResult && (
                    <div className="w-full max-w-2xl bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 animate-in zoom-in-95 duration-500 flex flex-col items-center shadow-2xl">
                        <div className="text-xs font-bold text-yellow-500 uppercase tracking-widest mb-4">Wynik Egzaminu</div>
                        
                        {/* Stars */}
                        <div className="flex gap-2 mb-6">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <svg 
                                    key={star} 
                                    className={`w-12 h-12 transition-all duration-700 ${star <= examResult.score ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'text-gray-700'}`} 
                                    fill="none" 
                                    stroke="currentColor" 
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                </svg>
                            ))}
                        </div>

                        <div className="text-center mb-8">
                            <h2 className="text-4xl font-bold text-white mb-2">{examResult.score} / 5</h2>
                            <p className="text-lg text-gray-300 italic">"{examResult.feedback}"</p>
                        </div>

                        <div className="w-full bg-white/5 rounded-xl p-6 mb-8 border border-white/5">
                            <h3 className="text-sm font-bold text-blue-400 uppercase mb-3 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                Wskazówki
                            </h3>
                            <ul className="space-y-2">
                                {examResult.tips.map((tip, idx) => (
                                    <li key={idx} className="flex gap-2 text-gray-300 text-sm">
                                        <span className="text-blue-500">•</span> {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <Button onClick={resetExam} className="w-full md:w-auto">
                            Rozpocznij Nowy Egzamin
                        </Button>
                    </div>
                )}

                {/* EXAM IN PROGRESS */}
                {examState === ExamState.EXAM_IN_PROGRESS && (
                    <div className="w-full h-full flex flex-col items-center justify-between max-w-5xl gap-6">
                        
                        <div className={`relative transition-all duration-500 ease-in-out ${isLiveConnected ? 'h-1/2 md:h-2/3' : 'h-3/4' } w-full flex justify-center items-center`}>
                            {currentImage && (
                                <img 
                                    src={currentImage} 
                                    alt="Scenario" 
                                    className="max-h-full max-w-full object-contain rounded-2xl shadow-2xl border border-white/10 bg-black/50"
                                />
                            )}
                            
                            {isLiveConnected && (
                                <div className="absolute top-4 right-4 bg-red-500/90 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse shadow-lg flex items-center gap-2">
                                    <span className="w-2 h-2 bg-white rounded-full"></span>
                                    LIVE
                                </div>
                            )}
                        </div>

                        <div className="w-full flex-1 flex flex-col items-center justify-center bg-gray-900/50 backdrop-blur-xl rounded-t-3xl border-t border-white/10 w-screen md:w-full md:rounded-3xl md:mb-6 p-6">
                            
                            {!isLiveConnected ? (
                                <div className="text-center space-y-4">
                                    <p className="text-lg text-white font-medium">Temat: {selectedTopic?.name}</p>
                                    <p className="text-gray-400 text-sm max-w-md mx-auto">
                                        Przyjrzyj się obrazkowi. Gdy będziesz gotowy opisać go i odpowiedzieć na pytania, połącz się z egzaminatorem.
                                    </p>
                                    <Button onClick={startLiveSession} className="px-12 py-4 text-lg shadow-blue-500/25">
                                        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                                        Rozpocznij Rozmowę
                                    </Button>
                                </div>
                            ) : (
                                <div className="w-full flex flex-col items-center gap-6">
                                    
                                    <div className="h-16 flex items-center justify-center gap-1">
                                        {[...Array(8)].map((_, i) => (
                                            <div 
                                                key={i} 
                                                className="w-3 bg-gradient-to-t from-blue-500 to-purple-500 rounded-full transition-all duration-75"
                                                style={{ 
                                                    height: `${Math.max(10, Math.min(64, volume * 1000 * (Math.random() * 1.5 + 0.5)))}px`,
                                                    opacity: 0.8
                                                }}
                                            ></div>
                                        ))}
                                    </div>

                                    <div className="flex gap-4 items-center">
                                        <div className="text-center">
                                            <p className="text-white font-medium mb-1">Egzamin Trwa</p>
                                            <p className="text-xs text-gray-400">Mów wyraźnie do mikrofonu</p>
                                        </div>
                                    </div>

                                    <button 
                                        onClick={finishAndGrade}
                                        className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold rounded-xl px-8 py-3 shadow-lg shadow-yellow-500/20 transition-all hover:scale-105 flex items-center gap-2"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        Zakończ i Oceń
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </main>
    </div>
  );
};

export default App;