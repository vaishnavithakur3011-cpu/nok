import { useEffect, useState } from 'react';
import Index from '@/pages/Index';
import Story from '@/pages/Story';
import Memory2 from '@/pages/Memory2';

export default function App(): JSX.Element {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = (): void => setPath(window.location.pathname);
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  if (path === '/story') return <Story />;
  if (path === '/memory-2') return <Memory2 />;
  return <Index />;
}
