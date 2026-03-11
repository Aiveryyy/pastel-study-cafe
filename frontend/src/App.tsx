import { ComponentType, useEffect, useMemo, useState } from 'react';
import { useAuth } from './lib/auth';
import { Shell } from './components/Shell';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { PronunciationLab } from './pages/PronunciationLab';
import { StudyAgent } from './pages/StudyAgent';
import { Rooms } from './pages/Rooms';
import { RoomView } from './pages/RoomView';
import { Profile } from './pages/Profile';

type RouteComponent = ComponentType<{ param?: string }>;

const routes: Record<string, { title: string; component: RouteComponent; auth: boolean }> = {
  '/': { title: 'Welcome', component: Home as RouteComponent, auth: false },
  '/login': { title: 'Login', component: Login as RouteComponent, auth: false },
  '/register': { title: 'Join the Café', component: Register as RouteComponent, auth: false },
  '/dashboard': { title: 'Dashboard', component: Dashboard as RouteComponent, auth: true },
  '/pronunciation': { title: 'Pronunciation Lab', component: PronunciationLab as RouteComponent, auth: true },
  '/study': { title: 'Study Agent', component: StudyAgent as RouteComponent, auth: true },
  '/rooms': { title: 'Study Rooms', component: Rooms as RouteComponent, auth: true },
  '/room': { title: 'Room', component: RoomView as RouteComponent, auth: true },
  '/profile': { title: 'Profile & Progress', component: Profile as RouteComponent, auth: true },
};

function useRoute() {
  const [path, setPath] = useState(() => window.location.hash.replace('#', '') || '/');
  useEffect(() => {
    const handler = () => {
      const next = window.location.hash.replace('#', '') || '/';
      setPath(next);
    };
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);
  return path;
}

export function App() {
  const path = useRoute();
  const { user } = useAuth();

  useEffect(() => {
    useAuth.getState().fetchUser();
  }, []);

  const [basePath, param] = useMemo(() => {
    const segments = path.split('/');
    if (segments[1] === 'room' && segments[2]) {
      return [`/room`, segments[2]] as const;
    }
    return [path, undefined] as const;
  }, [path]);

  const route = routes[basePath as keyof typeof routes] ?? routes['/'];

  if (route.auth && !user) {
    window.location.hash = '#/login';
    return null;
  }

  const Component = route.component;
  return (
    <Shell title={route.title}>
      <Component param={param} />
    </Shell>
  );
}