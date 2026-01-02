import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter as Router, Routes, Route, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, CheckCircle, ChevronRight, GraduationCap, Home, Info, Layout, Menu, ArrowLeft, RotateCcw } from 'lucide-react';
import { CURRICULUM } from './constants';
import { Module, Topic, UserProgress } from './types';
import { Visualizer } from './components/Visualizer';
import { icons } from 'lucide-react';

// ------------------- CONTEXT -------------------
const ProgressContext = createContext<{
  progress: UserProgress;
  markQuizComplete: (topicId: string, passed: boolean) => void;
  resetProgress: () => void;
}>({
  progress: { completedTopics: [], quizScores: {} },
  markQuizComplete: () => {},
  resetProgress: () => {}
});

const useProgress = () => useContext(ProgressContext);

// ------------------- COMPONENTS -------------------

const DynamicIcon = ({ name, className }: { name: string; className?: string }) => {
  const LucideIcon = (icons as any)[name];
  if (!LucideIcon) return <Info className={className} />;
  return <LucideIcon className={className} />;
};

// Navbar
const Navbar = () => {
    const { progress } = useProgress();
    const totalTopics = CURRICULUM.reduce((acc, m) => acc + m.topics.length, 0);
    const completed = progress.completedTopics.length;
    
    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold group-hover:scale-105 transition-transform">
                        ∫
                    </div>
                    <span className="font-bold text-slate-800 text-lg tracking-tight">CalcMaster</span>
                </Link>
                <div className="flex items-center gap-4">
                    <div className="hidden md:flex flex-col items-end mr-2">
                        <span className="text-xs text-slate-500 font-medium">Course Progress</span>
                        <div className="w-32 h-2 bg-slate-100 rounded-full mt-1 overflow-hidden">
                            <div 
                                className="h-full bg-indigo-500 transition-all duration-500" 
                                style={{ width: `${(completed/totalTopics)*100}%` }}
                            />
                        </div>
                    </div>
                    <Link to="/" className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
                        <Home size={20} />
                    </Link>
                </div>
            </div>
        </nav>
    );
};

// Footer
const Footer = () => (
    <footer className="bg-slate-900 text-slate-400 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="text-center md:text-left">
                    <h3 className="text-white font-bold text-lg mb-1">CalcMaster</h3>
                    <p className="text-sm text-slate-500">A University Project Submission</p>
                </div>
                
                <div className="flex flex-col items-center md:items-end text-sm space-y-1">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-200">Ashif Sadik Makda</span>
                        <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                        <span>Sem 1</span>
                    </div>
                    <p>B.E. Computer Engineering</p>
                    <p className="text-indigo-400">S.S. Agrawal Institute of Engineering & Technology</p>
                </div>
            </div>
        </div>
    </footer>
);

// Quiz Component
const QuizSection = ({ topic }: { topic: Topic }) => {
    const { progress, markQuizComplete } = useProgress();
    const [selected, setSelected] = useState<number | null>(null);
    const [submitted, setSubmitted] = useState(false);
    const isCorrect = selected === topic.quiz.correctIndex;
    const hasPassedBefore = progress.quizScores[topic.id];

    const handleSubmit = () => {
        setSubmitted(true);
        if (selected === topic.quiz.correctIndex) {
            markQuizComplete(topic.id, true);
        }
    };

    const handleRetry = () => {
        setSelected(null);
        setSubmitted(false);
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
                <div className="bg-indigo-100 p-1.5 rounded-md text-indigo-600">
                    <GraduationCap size={20} />
                </div>
                <h3 className="font-bold text-slate-800">Concept Check</h3>
            </div>
            
            <p className="text-slate-700 font-medium mb-4">{topic.quiz.question}</p>
            
            <div className="space-y-2 mb-6">
                {topic.quiz.options.map((opt, idx) => (
                    <button
                        key={idx}
                        onClick={() => !submitted && setSelected(idx)}
                        disabled={submitted}
                        className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${
                            submitted
                                ? idx === topic.quiz.correctIndex
                                    ? 'bg-green-50 border-green-500 text-green-700 font-medium'
                                    : idx === selected
                                        ? 'bg-red-50 border-red-500 text-red-700'
                                        : 'border-slate-100 text-slate-400'
                                : selected === idx
                                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                    : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span>{opt}</span>
                            {submitted && idx === topic.quiz.correctIndex && <CheckCircle size={18} className="text-green-600" />}
                        </div>
                    </button>
                ))}
            </div>

            {!submitted ? (
                <button 
                    onClick={handleSubmit}
                    disabled={selected === null}
                    className="w-full py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Submit Answer
                </button>
            ) : (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className={`p-4 rounded-lg mb-4 ${isCorrect ? 'bg-green-50 text-green-800' : 'bg-orange-50 text-orange-800'}`}>
                        <p className="font-bold mb-1">{isCorrect ? 'Correct! 🎉' : 'Not quite. 📚'}</p>
                        <p className="text-sm opacity-90">{topic.quiz.explanation}</p>
                    </div>
                    {!isCorrect && (
                        <button onClick={handleRetry} className="text-sm font-semibold text-indigo-600 hover:underline flex items-center gap-1">
                            <RotateCcw size={14} /> Try Again
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

// ------------------- VIEWS -------------------

const HomeView = () => {
    const { progress } = useProgress();
    
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <header className="mb-12 text-center md:text-left">
                <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
                    Engineering Calculus <span className="text-indigo-600">Interactive</span>
                </h1>
                <p className="text-lg text-slate-600 max-w-2xl">
                    Master integration, differentiation, series, and multivariable calculus through interactive visualizations and real-world engineering applications.
                </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {CURRICULUM.map((module, i) => {
                    const moduleCompletedTopics = module.topics.filter(t => progress.completedTopics.includes(t.id)).length;
                    const percent = (moduleCompletedTopics / module.topics.length) * 100;
                    
                    const colors: Record<string, string> = {
                        blue: "border-blue-200 hover:border-blue-400 bg-blue-50/50",
                        emerald: "border-emerald-200 hover:border-emerald-400 bg-emerald-50/50",
                        violet: "border-violet-200 hover:border-violet-400 bg-violet-50/50",
                        orange: "border-orange-200 hover:border-orange-400 bg-orange-50/50",
                    };
                    const textColors: Record<string, string> = {
                        blue: "text-blue-700",
                        emerald: "text-emerald-700",
                        violet: "text-violet-700",
                        orange: "text-orange-700",
                    };

                    return (
                        <Link 
                            key={module.id} 
                            to={`/module/${module.id}`}
                            className={`group relative p-6 rounded-2xl border transition-all duration-300 hover:shadow-lg ${colors[module.color] || colors.blue}`}
                        >
                            <div className="flex flex-col h-full justify-between">
                                <div>
                                    <span className={`text-xs font-bold uppercase tracking-wider ${textColors[module.color] || textColors.blue} mb-2 block`}>
                                        Module {i + 1}
                                    </span>
                                    <h2 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-black">
                                        {module.title.split(': ')[1]}
                                    </h2>
                                    <p className="text-sm text-slate-600 line-clamp-3">
                                        {module.description}
                                    </p>
                                </div>
                                <div className="mt-6">
                                    <div className="flex justify-between text-xs font-medium text-slate-500 mb-1">
                                        <span>Progress</span>
                                        <span>{Math.round(percent)}%</span>
                                    </div>
                                    <div className="w-full bg-white/50 h-1.5 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full ${module.color === 'blue' ? 'bg-blue-500' : module.color === 'emerald' ? 'bg-emerald-500' : module.color === 'violet' ? 'bg-violet-500' : 'bg-orange-500'}`} 
                                            style={{ width: `${percent}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

const ModuleView = () => {
    const { moduleId } = useParams();
    const module = CURRICULUM.find(m => m.id === moduleId);
    const { progress } = useProgress();

    if (!module) return <div className="p-10 text-center">Module not found</div>;

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <Link to="/" className="inline-flex items-center text-sm text-slate-500 hover:text-indigo-600 mb-6 group">
                <ArrowLeft size={16} className="mr-1 group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
            </Link>
            
            <div className="mb-10">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{module.title}</h1>
                <p className="text-slate-600 text-lg">{module.description}</p>
            </div>

            <div className="space-y-4">
                {module.topics.map((topic, index) => {
                    const isCompleted = progress.completedTopics.includes(topic.id);
                    return (
                        <Link 
                            key={topic.id} 
                            to={`/module/${module.id}/topic/${topic.id}`}
                            className="block bg-white border border-slate-200 rounded-xl p-5 hover:border-indigo-400 hover:shadow-md transition-all group"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${isCompleted ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                        {isCompleted ? <CheckCircle size={20} /> : index + 1}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 group-hover:text-indigo-700 transition-colors">{topic.title}</h3>
                                        <p className="text-sm text-slate-500">{topic.description}</p>
                                    </div>
                                </div>
                                <ChevronRight className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

const TopicView = () => {
    const { moduleId, topicId } = useParams();
    const module = CURRICULUM.find(m => m.id === moduleId);
    const topic = module?.topics.find(t => t.id === topicId);
    
    // Scroll to top on load
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [topicId]);

    if (!module || !topic) return <div className="p-10">Topic not found</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 py-6 h-[calc(100vh-64px)] overflow-hidden flex flex-col">
            {/* Header Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-4 shrink-0">
                <Link to="/" className="hover:text-indigo-600">Home</Link>
                <ChevronRight size={14} />
                <Link to={`/module/${moduleId}`} className="hover:text-indigo-600">{module.title.split(': ')[1]}</Link>
                <ChevronRight size={14} />
                <span className="text-slate-900 font-semibold">{topic.title}</span>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
                {/* Left Column: Content & Visualization (Scrollable) */}
                <div className="lg:col-span-8 flex flex-col gap-6 overflow-y-auto custom-scroll pr-2 pb-10">
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                        <h1 className="text-2xl font-bold text-slate-900 mb-4">{topic.title}</h1>
                        <div className="prose prose-slate max-w-none text-slate-600">
                            <p className="whitespace-pre-line">{topic.content}</p>
                        </div>
                    </div>

                    <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-lg border border-slate-700 min-h-[450px] relative flex flex-col">
                        <div className="p-4 bg-slate-800/50 border-b border-slate-700 flex justify-between items-center">
                            <h3 className="text-white font-medium flex items-center gap-2">
                                <Layout size={18} className="text-indigo-400" />
                                Interactive Visualization
                            </h3>
                            <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded">
                                {topic.visualType.toUpperCase()}
                            </span>
                        </div>
                        <div className="flex-1 bg-slate-50 relative p-1">
                            {/* Visualizer Component */}
                            <Visualizer type={topic.visualType} topicId={topic.id} />
                        </div>
                    </div>

                    {/* Real World Card (Mobile only, desktop is sticky right) */}
                    <div className="lg:hidden">
                        <div className="bg-indigo-50 rounded-xl border border-indigo-100 p-5">
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-white rounded-lg text-indigo-600 shadow-sm">
                                    <DynamicIcon name={topic.realWorldApplication.icon} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-indigo-900 uppercase tracking-wide mb-1">Real-World Application</h4>
                                    <h5 className="font-bold text-slate-800 mb-1">{topic.realWorldApplication.title}</h5>
                                    <p className="text-sm text-slate-600">{topic.realWorldApplication.description}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Sticky Sidebar (Formulas, Application, Quiz) */}
                <div className="lg:col-span-4 flex flex-col gap-6 overflow-y-auto custom-scroll pb-10">
                    
                    {/* Formulas Panel */}
                    <div className="bg-slate-800 text-slate-100 rounded-xl p-5 shadow-md">
                        <h3 className="font-semibold text-indigo-300 mb-3 flex items-center gap-2">
                            <BookOpen size={18} /> Key Formulas
                        </h3>
                        <div className="space-y-3">
                            {topic.formulas.map((f, i) => (
                                <div key={i} className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
                                    <div className="text-xs text-slate-400 mb-1">{f.label}</div>
                                    <div className="font-mono text-sm tracking-wide">{f.latex}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Real World Application (Desktop) */}
                    <div className="hidden lg:block bg-gradient-to-br from-indigo-50 to-white rounded-xl border border-indigo-100 p-5 shadow-sm">
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-white rounded-lg text-indigo-600 shadow-sm shrink-0">
                                <DynamicIcon name={topic.realWorldApplication.icon} />
                            </div>
                            <div>
                                <h4 className="text-[10px] font-bold text-indigo-900 uppercase tracking-wide mb-1">Real-World Application</h4>
                                <h5 className="font-bold text-slate-800 mb-1 text-sm">{topic.realWorldApplication.title}</h5>
                                <p className="text-xs text-slate-600 leading-relaxed">{topic.realWorldApplication.description}</p>
                            </div>
                        </div>
                    </div>

                    {/* Quiz */}
                    <QuizSection topic={topic} />
                </div>
            </div>
        </div>
    );
};

// ------------------- MAIN APP -------------------

const AppContent = () => {
    return (
        <div className="min-h-screen flex flex-col font-sans text-slate-900 bg-slate-50 selection:bg-indigo-100 selection:text-indigo-900">
            <Navbar />
            <div className="flex-1">
                <Routes>
                    <Route path="/" element={<HomeView />} />
                    <Route path="/module/:moduleId" element={<ModuleView />} />
                    <Route path="/module/:moduleId/topic/:topicId" element={<TopicView />} />
                </Routes>
            </div>
            <Footer />
        </div>
    );
};

const App = () => {
    // State persistence logic
    const [progress, setProgress] = useState<UserProgress>(() => {
        const saved = localStorage.getItem('calcMasterProgress');
        return saved ? JSON.parse(saved) : { completedTopics: [], quizScores: {} };
    });

    useEffect(() => {
        localStorage.setItem('calcMasterProgress', JSON.stringify(progress));
    }, [progress]);

    const markQuizComplete = (topicId: string, passed: boolean) => {
        setProgress(prev => {
            const newScores = { ...prev.quizScores, [topicId]: passed };
            const newCompleted = passed && !prev.completedTopics.includes(topicId)
                ? [...prev.completedTopics, topicId]
                : prev.completedTopics;
            return {
                quizScores: newScores,
                completedTopics: newCompleted
            };
        });
    };

    const resetProgress = () => {
        setProgress({ completedTopics: [], quizScores: {} });
    };

    return (
        <ProgressContext.Provider value={{ progress, markQuizComplete, resetProgress }}>
            <Router>
                <AppContent />
            </Router>
        </ProgressContext.Provider>
    );
};

export default App;