import { useEffect, useState } from 'react';
import Index from '@/pages/Index';
import Memory2 from '@/pages/Memory2';
import Memory3 from '@/pages/Memory3';
import Memory4 from '@/pages/Memory4';
import Memory5 from '@/pages/Memory5';
import Story from '@/pages/Story';

export default function App(): JSX.Element {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = (): void => setPath(window.location.pathname);
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  if (path === '/story') return <Story />;
  if (path === '/memory-2') return <Memory2 />;
  if (path === '/memory-3') return <Memory3 />;
  if (path === '/memory-4') return <Memory4 />;
  if (path === '/memory-5') return <Memory5 />;
  return <Index />;
}
