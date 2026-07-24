'use client'
import { useRouter } from 'next/navigation';


function HeroAbout() {
    const router = useRouter();
  return (
    <div>
       <h1> Bienvenu ! Au BM Quiz (Biginner to Master)</h1>
        <p>Ce site a ete concue dans le but de vous aider a pratiquer votre apprentissage au cours d'informatique bureautique a CCPS (Theorie seulemnt)</p>
        <p>Quelques avertissements:</p>
        <ul>
            <li>1. Veuillez lire attentivement les message qui ce s'affiche devant  vous.</li>
            <li>2. Ce site est baser seulement sur le bureautique pour l'instant les mise a jour sont en cours.</li>
            <li>3. Vous pouvez refaire le quiz au tant de faois vous voulez.</li>
            <li>4. Ne jamais laissez des information personnels sur le site.</li>
            <li>5. En cas de problem contacter l'administrateur.</li>
            <li>6. Executer des quiz selont votre niveau (1 ou 2).</li>
        </ul>   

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
            </div>

    </div>

  )
}

export default HeroAbout