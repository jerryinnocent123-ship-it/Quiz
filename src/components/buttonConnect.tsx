'use client';

import { useRouter } from 'next/navigation';
type ButtonConnectProps = {
  name:string
}

function ButtonConnect(props:ButtonConnectProps) {
  const router = useRouter();

  const connect = () => {
    router.push('/form'); // ale nan src/app/form/
  };

  return (
    <div>
      <button onClick={connect}>{props.name}</button>
    </div>
  );
}

export default ButtonConnect;