import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { NavigateOptions, RouterContext } from './routerContext';

function readCurrentPathname(): string {
  return window.location.pathname || '/';
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [pathname, setPathname] = useState<string>(readCurrentPathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(readCurrentPathname());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, options?: NavigateOptions) => {
    const target = to.startsWith('/') ? to : `/${to}`;
    if (target === window.location.pathname) {
      return;
    }

    if (options?.replace) {
      window.history.replaceState(null, '', target);
    } else {
      window.history.pushState(null, '', target);
    }

    setPathname(target);
    window.scrollTo(0, 0);
  }, []);

  const value = useMemo(() => ({ pathname, navigate }), [pathname, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}
