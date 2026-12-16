import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { supabase } from './supabase';
import { questions } from './data/questions';

// --- Componentes ---

const Welcome = ({ onStart }) => {
  const [name, setName] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length > 0) {
      onStart(name);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-100 relative">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
        <h1 className="text-3xl font-bold text-[#345D9D] mb-2">Evaluación</h1>
        <h2 className="text-xl font-medium text-gray-600 mb-8">IA en el entorno laboral</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-semibold text-gray-700 text-left mb-2">
              Ingresa tu nombre completo:
            </label>
            <input
              type="text"
              id="name"
              required
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#345D9D] focus:ring-0 transition-colors text-lg"
              placeholder="Ej. Juan Pérez"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#345D9D] hover:bg-[#2a4c82] text-white font-bold py-4 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-[0.98] text-lg"
          >
            Comenzar Evaluación
          </button>
        </form>
      </div>

      <button
        onClick={() => navigate('/admin')}
        className="absolute bottom-4 right-4 text-gray-300 hover:text-gray-500 transition-colors opacity-50 hover:opacity-100 p-2"
        title="Admin"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </button>
    </div>
  );
};

const Quiz = ({ userName, onComplete }) => {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const question = questions[currentQuestionIdx];
  const isLastQuestion = currentQuestionIdx === questions.length - 1;

  const handleSelectOption = (optionIndex) => {
    setAnswers({
      ...answers,
      [question.id]: optionIndex
    });
  };

  const handleNext = async () => {
    if (answers[question.id] === undefined) return; // Validación obligatoria

    if (isLastQuestion) {
      setIsSubmitting(true);
      setError(null);

      // Calcular puntaje
      let score = 0;
      questions.forEach(q => {
        if (answers[q.id] === q.correctAnswerIndex) {
          score++;
        }
      });

      try {
        const { error } = await supabase
          .from('evaluations')
          .insert([
            {
              user_name: userName,
              score: score,
              total_questions: questions.length,
              answers: answers
            }
          ]);

        if (error) throw error;

        onComplete(score);
      } catch (err) {
        console.error('Error saving:', err);
        setError('Hubo un problema guardando tus respuestas. Por favor, intenta de nuevo.');
        setIsSubmitting(false);
      }
    } else {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    }
  };

  return (
    <div className="min-h-screen flex flex-col p-4 bg-gray-100">
      <div className="max-w-2xl w-full mx-auto bg-white rounded-2xl shadow-xl overflow-hidden mt-4 md:mt-10 flex flex-col flex-grow md:flex-grow-0">

        {/* Header Progress */}
        <div className="bg-[#345D9D] p-6 text-white">
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold opacity-80">Pregunta {currentQuestionIdx + 1} de {questions.length}</span>
            <span className="font-bold text-sm bg-white/20 px-3 py-1 rounded-full">
              {Math.round(((currentQuestionIdx + 1) / questions.length) * 100)}%
            </span>
          </div>
          <div className="w-full bg-white/30 rounded-full h-2">
            <div
              className="bg-white h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${((currentQuestionIdx + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Question Content */}
        <div className="p-6 md:p-8 flex flex-col flex-grow justify-between">
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-6 leading-tight">
              {question.text}
            </h3>

            <div className="space-y-3">
              {question.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${answers[question.id] === idx
                      ? 'border-[#345D9D] bg-blue-50 text-[#345D9D] font-medium shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700'
                    }`}
                >
                  <div className="flex items-center">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 flex-shrink-0 transition-colors ${answers[question.id] === idx ? 'border-[#345D9D]' : 'border-gray-300'
                      }`}>
                      {answers[question.id] === idx && <div className="w-3 h-3 bg-[#345D9D] rounded-full"></div>}
                    </div>
                    <span className="text-[15px] md:text-base leading-snug">{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100">
            {error && <p className="text-red-500 mb-4 text-center text-sm font-medium">{error}</p>}
            <button
              onClick={handleNext}
              disabled={answers[question.id] === undefined || isSubmitting}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-md ${answers[question.id] !== undefined && !isSubmitting
                  ? 'bg-[#345D9D] hover:bg-[#2a4c82] text-white hover:shadow-lg active:scale-[0.98]'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
            >
              {isSubmitting ? 'Guardando...' : (isLastQuestion ? 'Finalizar Examen' : 'Siguiente Pregunta')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Result = ({ score, total }) => {
  const percentage = (score / total) * 100;
  let message = "";
  if (percentage === 100) message = "¡Excelente trabajo! Dominas el tema.";
  else if (percentage >= 70) message = "¡Buen trabajo! Tienes buenos conocimientos.";
  else message = "Te recomendamos repasar los conceptos de la capacitación.";

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-100">
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl w-full max-w-md text-center border-t-8 border-[#345D9D]">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">¡Examen Completado!</h2>
        <p className="text-gray-500 font-medium mb-8">Tus respuestas han sido guardadas.</p>

        <div className="w-40 h-40 mx-auto rounded-full border-[12px] flex items-center justify-center mb-8 border-[#345D9D]">
          <div className="text-center">
            <span className="text-5xl font-black text-[#345D9D]">{score}</span>
            <span className="text-2xl text-gray-400 font-bold">/{total}</span>
          </div>
        </div>

        <p className="text-xl text-gray-700 font-semibold mb-2">{message}</p>
        <p className="text-sm text-gray-400">Ya puedes cerrar esta ventana.</p>
      </div>
    </div>
  );
};

// --- App Principal ---

function MainApp() {
  const [userName, setUserName] = useState(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [score, setScore] = useState(0);

  if (!userName) {
    return <Welcome onStart={setUserName} />;
  }

  if (isCompleted) {
    return <Result score={score} total={questions.length} />;
  }

  return (
    <Quiz
      userName={userName}
      onComplete={(finalScore) => {
        setScore(finalScore);
        setIsCompleted(true);
      }}
    />
  );
}

import Admin from './pages/Admin';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainApp />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  );
}

export default App;
