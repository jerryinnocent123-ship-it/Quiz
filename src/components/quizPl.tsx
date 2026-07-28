// components/QuizPl.tsx
"use client";

import { useState } from "react";

// ===== FAKE DATA =====
const QUIZ_DATA = {
  "info-1": {
    title: "Quiz Info 1",
    description: "Testez vos connaissances en informatique niveau débutant.",
    questions: [
      {
        id: 1,
        question: "Que signifie 'CPU' ?",
        options: ["Central Processing Unit", "Computer Personal Unit", "Central Process Unit", "Control Processing Unit"],
        correct: 0,
      },
      {
        id: 2,
        question: "Quel est le langage de programmation le plus utilisé pour le web ?",
        options: ["Python", "Java", "JavaScript", "C++"],
        correct: 2,
      },
      {
        id: 3,
        question: "Que signifie 'RAM' ?",
        options: ["Random Access Memory", "Read Access Memory", "Run Application Memory", "Real-time Access Memory"],
        correct: 0,
      },
      {
        id: 4,
        question: "Quel est le système d'exploitation développé par Microsoft ?",
        options: ["Linux", "macOS", "Windows", "Android"],
        correct: 2,
      },
      {
        id: 5,
        question: "Que signifie 'HTML' ?",
        options: ["HyperText Markup Language", "HighTech Machine Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"],
        correct: 0,
      },
    ],
  },
  "info-2": {
    title: "Quiz Info 2",
    description: "Quiz avancé pour tester vos compétences en informatique.",
    questions: [
      {
        id: 1,
        question: "Quelle est la différence entre TCP et UDP ?",
        options: [
          "TCP est fiable, UDP ne l'est pas",
          "UDP est fiable, TCP ne l'est pas",
          "Les deux sont fiables",
          "Aucune différence",
        ],
        correct: 0,
      },
      {
        id: 2,
        question: "Que signifie 'SQL' ?",
        options: [
          "Structured Query Language",
          "Simple Query Language",
          "Sequential Query Language",
          "System Query Language",
        ],
        correct: 0,
      },
      {
        id: 3,
        question: "Qu'est-ce qu'une adresse IP ?",
        options: [
          "Un identifiant unique pour un appareil sur un réseau",
          "Un nom de domaine",
          "Un protocole de communication",
          "Un type de serveur",
        ],
        correct: 0,
      },
      {
        id: 4,
        question: "Quelle est la différence entre HTTP et HTTPS ?",
        options: [
          "HTTPS est sécurisé, HTTP ne l'est pas",
          "HTTP est plus rapide",
          "HTTPS utilise le port 80",
          "Aucune différence",
        ],
        correct: 0,
      },
      {
        id: 5,
        question: "Que signifie 'API' ?",
        options: [
          "Application Programming Interface",
          "Advanced Programming Interface",
          "Application Process Interface",
          "Automated Programming Interface",
        ],
        correct: 0,
      },
    ],
  },
};

export default function QuizPl() {
  const [selectedQuiz, setSelectedQuiz] = useState<"info-1" | "info-2" | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);

  const quiz = selectedQuiz ? QUIZ_DATA[selectedQuiz] : null;
  const totalQuestions = quiz?.questions.length || 0;
  const question = quiz?.questions[currentQuestion];

  const handleSelectQuiz = (key: "info-1" | "info-2") => {
    setSelectedQuiz(key);
    setCurrentQuestion(0);
    setScore(0);
    setShowResults(false);
    setSelectedOption(null);
    setAnswered(false);
  };

  const handleOptionClick = (index: number) => {
    if (answered) return;
    setSelectedOption(index);
    setAnswered(true);

    if (question && index === question.correct) {
      setScore(score + 1);
    }

    setTimeout(() => {
      if (currentQuestion + 1 < totalQuestions) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedOption(null);
        setAnswered(false);
      } else {
        setShowResults(true);
      }
    }, 1200);
  };

  const handleRestart = () => {
    setSelectedQuiz(null);
    setCurrentQuestion(0);
    setScore(0);
    setShowResults(false);
    setSelectedOption(null);
    setAnswered(false);
  };

  // ===== RENDU =====
  if (!selectedQuiz) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-center text-gray-800 mb-2">
          🧠 Quiz Platform
        </h1>
        <p className="text-center text-gray-500 mb-8">
          Choisissez un quiz pour commencer
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <QuizCard
            title="Info 1"
            description="Quiz débutant en informatique"
            emoji="💻"
            onClick={() => handleSelectQuiz("info-1")}
          />
          <QuizCard
            title="Info 2"
            description="Quiz avancé en informatique"
            emoji="🚀"
            onClick={() => handleSelectQuiz("info-2")}
          />
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
            Résultats
          </h2>
          <p className="text-gray-600 mb-6">
            Vous avez terminé <strong>{quiz?.title}</strong>
          </p>

          <div className="text-5xl font-extrabold text-blue-600 mb-2">
            {score} / {totalQuestions}
          </div>
          <p className="text-gray-500 mb-6">
            {score === totalQuestions
              ? "Parfait ! Vous êtes un expert ! 🌟"
              : score >= totalQuestions * 0.6
              ? "Bon travail ! Continuez à apprendre. 💪"
              : "N'abandonnez pas, révisez et réessayez. 📚"}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleRestart}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition shadow-md hover:shadow-lg"
            >
              🔄 Choisir un autre quiz
            </button>
            <button
              onClick={() => {
                setCurrentQuestion(0);
                setScore(0);
                setShowResults(false);
                setSelectedOption(null);
                setAnswered(false);
              }}
              className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-xl transition"
            >
              🔁 Refaire le quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      {/* En-tête du quiz */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
            {quiz?.title}
          </h2>
          <p className="text-sm text-gray-500">
            Question {currentQuestion + 1} / {totalQuestions}
          </p>
        </div>
        <div className="mt-2 sm:mt-0 flex items-center gap-3">
          <span className="text-sm font-medium text-gray-600">Score :</span>
          <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
            {score} / {totalQuestions}
          </span>
        </div>
      </div>

      {/* Barre de progression */}
      <div className="w-full h-2 bg-gray-200 rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-blue-600 transition-all duration-300"
          style={{
            width: `${((currentQuestion + 1) / totalQuestions) * 100}%`,
          }}
        />
      </div>

      {/* Question */}
      <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        <h3 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">
          {question.question}
        </h3>

        <div className="space-y-3">
          {question.options.map((option, index) => {
            let bgClass = "bg-gray-50 hover:bg-gray-100 border-gray-200";
            let textClass = "text-gray-800";

            if (answered) {
              if (index === question.correct) {
                bgClass = "bg-green-100 border-green-400";
                textClass = "text-green-700";
              } else if (index === selectedOption && index !== question.correct) {
                bgClass = "bg-red-100 border-red-400";
                textClass = "text-red-700";
              } else {
                bgClass = "bg-gray-50 border-gray-200 opacity-60";
              }
            } else if (selectedOption === index) {
              bgClass = "bg-blue-50 border-blue-400";
            }

            return (
              <button
                key={index}
                onClick={() => handleOptionClick(index)}
                disabled={answered}
                className={`w-full text-left px-5 py-4 border-2 rounded-xl transition-all duration-200 flex items-center gap-3 ${bgClass} ${textClass} ${
                  answered ? "cursor-default" : "hover:shadow-md"
                }`}
              >
                <span className="font-mono text-sm bg-gray-200/50 px-2 py-0.5 rounded-md text-gray-600">
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{option}</span>
                {answered && index === question.correct && (
                  <span className="ml-auto text-green-600 text-xl">✅</span>
                )}
                {answered && index === selectedOption && index !== question.correct && (
                  <span className="ml-auto text-red-600 text-xl">❌</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Indicateur de progression */}
        <div className="mt-6 text-center text-sm text-gray-400">
          {!answered ? "Choisissez une réponse" : "Passage à la question suivante..."}
        </div>
      </div>

      {/* Bouton Retour */}
      <div className="mt-6 text-center">
        <button
          onClick={handleRestart}
          className="text-sm text-gray-500 hover:text-gray-700 underline underline-offset-2 transition"
        >
          ← Retour à la sélection des quiz
        </button>
      </div>
    </div>
  );
}

// ===== CARTE DE QUIZ =====
function QuizCard({
  title,
  description,
  emoji,
  onClick,
}: {
  title: string;
  description: string;
  emoji: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl p-6 text-left transition-all duration-300 transform hover:-translate-y-1 border border-gray-100"
    >
      <div className="text-4xl mb-3">{emoji}</div>
      <h3 className="text-xl font-bold text-gray-800 group-hover:text-blue-600 transition">
        {title}
      </h3>
      <p className="text-gray-500 text-sm mt-1">{description}</p>
      <div className="mt-4 text-blue-600 font-medium text-sm flex items-center gap-1">
        Commencer <span className="group-hover:translate-x-1 transition">→</span>
      </div>
    </button>
  );
}