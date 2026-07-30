"use client";

import ButtonConnect from "@/components/buttonConnect"


export default function Home() {
  return (<>
    <div className="min-h-screen bg-gray-50">
      {/* Welcome Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Bienvenue dans Quiz BM
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            De Debutant à Professionnel, progressez à votre rythme avec nos quiz interactifs
          </p>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">À Propos du Site</h2>
          <p className="text-gray-700 leading-relaxed">
            Quiz Platform BM est une plateforme d&apos;apprentissage interactive conçue pour vous aider
            à maîtriser vos connaissances étape par étape. Que vous soyez débutant ou expert,
            nos quiz adaptatifs vous permettent de progresser à votre propre rythme. Avec des
            questions variées et des explications détaillées, chaque session est une opportunité
            d&apos;apprendre et de vous améliorer.
          </p>
        </div>

        {/* Rules Section with Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12 border-l-4 border-blue-500">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Règlement du Quiz</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">1</span>
              <p className="text-gray-700">Lisez attentivement chaque question avant de répondre</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">2</span>
              <p className="text-gray-700">Vous avez un temps limité pour chaque question</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">3</span>
              <p className="text-gray-700">Une seule réponse correcte par question</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">4</span>
              <p className="text-gray-700">Votre score est affiché à la fin de chaque quiz</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">5</span>
              <p className="text-gray-700">Pas de pénalité pour les mauvaises réponses</p>
            </div>
            <div className="flex items-start space-x-3">
              <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">6</span>
              <p className="text-gray-700">Amusez-vous et apprenez en même temps !</p>
            </div>
          </div>
        </div>

        {/* Cards Grid - 3 rows of 3 cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Row 1 */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-100">
            <div className="text-4xl mb-4">📚</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Apprentissage Progressif</h3>
            <p className="text-gray-600">Des niveaux débutant à expert pour un apprentissage adapté</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-100">
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Quiz Interactifs</h3>
            <p className="text-gray-600">Des questions variées pour tester vos connaissances</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-100">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Suivi de Progrès</h3>
            <p className="text-gray-600">Visualisez votre évolution et vos points forts</p>
          </div>

          {/* Row 2 */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-100">
            <div className="text-4xl mb-4">⏱️</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Challenge Temps</h3>
            <p className="text-gray-600">Améliorez votre rapidité avec des quiz chronométrés</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-100">
            <div className="text-4xl mb-4">🏆</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Classement</h3>
            <p className="text-gray-600">Comparez vos scores avec d&apos;autres apprenants</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-100">
            <div className="text-4xl mb-4">💡</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Explications Détaillées</h3>
            <p className="text-gray-600">Apprenez de vos erreurs avec des corrections complètes</p>
          </div>

          {/* Row 3 */}
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-100">
            <div className="text-4xl mb-4">🔄</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Quiz Infinis</h3>
            <p className="text-gray-600">Des milliers de questions pour ne jamais vous ennuyer</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-100">
            <div className="text-4xl mb-4">📱</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Accessible Partout</h3>
            <p className="text-gray-600">Apprenez sur tous vos appareils, où que vous soyez</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-100">
            <div className="text-4xl mb-4">🎓</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Certification</h3>
            <p className="text-gray-600">Obtenez des certificats pour valider vos compétences</p>
          </div>
        </div>


        <div className="relative w-full h-96 md:h-[500px] lg:h-[600px] rounded-2xl overflow-hidden shadow-xl mb-12 bg-gradient-to-br from-black-500 to-purple-600">

          <div className="absolute inset-0 flex items-center justify-center text-white">
            <div className="text-center px-6 sm:px-12">
              <div className="text-6xl mb-4 font-extrabold drop-shadow-lg [text-shadow:_0_2px_4px_rgba(0,0,0,0.8)]">

                Quiz Platform BM
              </div>
            </div>
          </div>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 text-center">
            <div className="rounded-xl bg-white/90 backdrop-blur-sm p-5 sm:bg-transparent sm:p-0">
              <p className="text-gray-900 sm:text-white text-base sm:text-lg font-medium leading-relaxed sm:drop-shadow-lg">
                Nous sommes ravis de vous accueillir sur notre plateforme d&apos;apprentissage interactive.
                Préparez-vous à relever des défis, à tester vos connaissances et à progresser à votre rythme.
                Que vous soyez débutant ou expert, Quiz Platform BM est conçu pour vous aider à atteindre
                vos objectifs d&apos;apprentissage. Bonne chance et amusez-vous bien !
              </p>
            </div>

            <div
              className="
      mt-6 inline-block rounded-lg p-6 shadow-lg
      bg-bleu
      md:hover:ring-2
      md:hover:ring-white/70
      md:hover:shadow-xl
      transition-all duration-300
    "
            >
              <ButtonConnect name="Commencer le Quiz" />
            </div>
          </div>

        </div>
      </div>
    </div>

  </>
  );
}