"use client";

import { useRouter } from "next/navigation";

export default function About() {
  const router = useRouter()
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            À Propos de BM Quiz
          </h1>
          <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full"></div>
          <p className="mt-4 text-lg text-gray-600">
            De Beginner à Master - Votre plateforme d&apos;apprentissage interactive
          </p>
        </div>


        {/* Main Content Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 md:p-10 mb-8">
          
          {/* Description */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Qu&apos;est-ce que BM Quiz ?
            </h2>
            <p className="text-gray-700 leading-relaxed">
              BM Quiz est une plateforme d&apos;apprentissage en ligne conçue pour aider 
              les apprenants de tous niveaux à progresser dans leurs connaissances 
              à travers des quiz interactifs et adaptatifs. Que vous soyez débutant 
              ou expert, notre plateforme vous offre un parcours d&apos;apprentissage 
              personnalisé pour atteindre vos objectifs.
            </p>
          </div>

          {/* Date de création */}
          <div className="border-t border-gray-200 py-6">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">📅</span>
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                  Date de Création
                </h3>
                <p className="text-lg font-medium text-gray-900">Janvier 2026</p>
              </div>
            </div>
          </div>

          {/* Pourquoi ce site */}
          <div className="border-t border-gray-200 py-6">
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              🎯 Pourquoi ce site existe ?
            </h3>
            <p className="text-gray-700 leading-relaxed">
              Notre mission est de rendre l&apos;apprentissage accessible, amusant et 
              efficace pour tous. Nous croyons que chacun mérite une éducation de 
              qualité, et notre plateforme est conçue pour briser les barrières 
              traditionnelles de l&apos;apprentissage en offrant des quiz interactifs 
              qui s&apos;adaptent à votre rythme.
            </p>
          </div>

          {/* Pourquoi apprendre ici */}
          <div className="border-t border-gray-200 py-6">
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              💡 Pourquoi apprendre sur BM Quiz ?
            </h3>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start space-x-3">
                <span className="text-green-500 mt-1">✓</span>
                <span><strong>Apprentissage progressif</strong> - Des niveaux débutant à master pour évoluer à votre rythme</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-green-500 mt-1">✓</span>
                <span><strong>Quiz variés</strong> - Des milliers de questions pour ne jamais vous ennuyer</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-green-500 mt-1">✓</span>
                <span><strong>Feedback instantané</strong> - Apprenez de vos erreurs avec des explications détaillées</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-green-500 mt-1">✓</span>
                <span><strong>Accessibilité</strong> - Apprenez où que vous soyez, sur tous vos appareils</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-green-500 mt-1">✓</span>
                <span><strong>Communauté</strong> - Rejoignez une communauté d&apos;apprenants passionnés</span>
              </li>
            </ul>
          </div>

          {/* Règlement */}
          <div className="border-t border-gray-200 py-6">
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              📋 Règlement Général
            </h3>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start space-x-3">
                <span className="text-blue-500 font-bold">1.</span>
                <span>Lisez attentivement chaque question avant de répondre</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-blue-500 font-bold">2.</span>
                <span>Chaque question a un temps limité - soyez rapide mais précis</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-blue-500 font-bold">3.</span>
                <span>Une seule réponse correcte par question</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-blue-500 font-bold">4.</span>
                <span>Pas de pénalité pour les mauvaises réponses - apprenez de vos erreurs</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-blue-500 font-bold">5.</span>
                <span>Votre score final est affiché à la fin de chaque quiz</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-blue-500 font-bold">6.</span>
                <span>Amusez-vous et partagez vos progrès avec la communauté</span>
              </li>
            </ul>
          </div>

          {/* Fondateur */}
          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                BM
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                  Fondateur
                </h3>
                <p className="text-xl font-bold text-gray-900">J&J Group and Jey_Services</p>
                <p className="text-sm text-gray-600">Passionnés d&apos;éducation et de technologie</p>
              </div>
            </div>
          </div>

        </div>

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-2">
            Prêt à commencer votre voyage ?
          </h2>
          <p className="text-blue-100 mb-6">
            Rejoignez-nous et devenez un maître dans votre domaine
          </p>
          <button
            onClick={() => router.push("/quiz")}
            className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg"
          >
            Commencer le Quiz
          </button>
        </div>

      </div>
    </div>
  );
}