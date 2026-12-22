import { useState, useEffect, useCallback } from 'react';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
const clean = pathname.split('?')[0].split('#')[0].replace(/\/BestFreeaitoolsOnline/i, '');
  return clean || '/';
}

export function useRouter() {
  const [path, setPath] = useState<string>(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const handlePop = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = useCallback((to: string) => {
    const target = normalizePath(to);
    if (target !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', target);
    }
    setPath(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return { path, navigate };
}
