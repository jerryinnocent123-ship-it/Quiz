'use client';

import { useRouter } from 'next/navigation';

function ButtonConnect() {
  const router = useRouter();

  const navigate = () => {
    router.push('/form'); // ale nan src/app/form/
  };

  return (
    <div>
      <button onClick={navigate}>Connecter vous</button>
    </div>
  );
}

export default ButtonConnect;