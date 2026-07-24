'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

function Form() {
  const router = useRouter();
  
  // State pou kenbe done yo
  const [formData, setFormData] = useState({
    username: '',
    code: '',
  });

  // State pou jere chajman oswa erè
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Fonksyon pou mete ajou state lè itilizatè tape
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Netwaye erè a lè itilizatè kòmanse tape
    if (error) setError('');
  };

  // Fonksyon soumisyon fòm nan
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // Anpeche paj la reload

    // Validasyon debaz
    if (!formData.username.trim() || !formData.code.trim()) {
      setError('Tanpri ranpli tout chan yo.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Isit la w ap mete lojik koneksyon ak database pita
      console.log('Done yo:', formData);
      
      // Pou moman an, simulation yon repons
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      // Si tout bagay bon, ou ka redirije itilizatè a
      // router.push('/dashboard'); // Decomante lè w pare
      
      // Reinisyalize fòm nan (si ou vle)
      // setFormData({ username: '', code: '' });
      
    } catch (err) {
      setError('Yon erè te rive. Tanpri eseye ankò.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const backToHome = () => {
    router.push('/');
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-4 text-center">
        Connecter vous avec votre username et votre code precedement donner par le professeur ou L&apos;administrateur.
      </h1>
      
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
        <p className="text-gray-700">Avant de vous connecter veuillez lire attentivement ce message.</p>
        <p className="text-gray-700 mt-2">
          Si vous n&apos;avez pas recu de username ou de code contacter 
          <button 
            onClick={() => router.push('/contact')}
            className="text-blue-600 hover:underline ml-1 font-medium"
          >
            l&apos;administrateur
          </button>

        </p>
        <p>
          <button 
            onClick={backToHome}
            className="text-blue-600 hover:underline mt-2 font-medium"
          >
            Retour à l&apos;accueil
          </button>
        </p>
      </div>

      {/* Afiche mesaj erè si genyen */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
            Username
          </label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Enter your username"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            disabled={isLoading}
          />
        </div>

        <div>
          <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
            Code
          </label>
          <input
            type="password"
            id="code"
            name="code"
            value={formData.code}
            onChange={handleChange}
            placeholder="Enter your code"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Chargement...' : 'Connect'}
        </button>
      </form>
    </div>
  );
}

export default Form;