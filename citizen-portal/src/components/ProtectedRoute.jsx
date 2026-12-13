import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { getCurrentCitizen } from '../api/authApi';
import Sidebar from './Sidebar';
import { startPortalReceiptSync } from '../../../shared/messageReceipts';

export default function ProtectedRoute() {
  const location = useLocation();
  const [attempt, setAttempt] = useState(0);
  const [session, setSession] = useState(null);
  const requestKey = `${location.key}:${attempt}`;

  useEffect(() => {
    let active = true;

    getCurrentCitizen().then((data) => {
      if (!data?.citizen) throw new Error('Your session could not be verified.');
      if (active) setSession({ requestKey, status: 'authenticated', citizen: data.citizen });
    }).catch((error) => {
      if (active) {
        setSession({
          requestKey,
          status: [401, 403, 404].includes(error.status) ? 'unauthenticated' : 'error',
        });
      }
    });

    return () => { active = false; };
  }, [requestKey]);

  const isAuthenticated = session?.requestKey === requestKey && session.status === 'authenticated';
  useEffect(() => {
    if (!isAuthenticated) return undefined;
    return startPortalReceiptSync('citizen');
  }, [isAuthenticated]);

  if (session?.requestKey !== requestKey) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-600" role="status">
        Checking your session...
      </div>
    );
  }

  if (session.status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (session.status === 'error') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-gray-600" role="alert">We couldn't verify your session. Please try again.</p>
        <button
          type="button"
          onClick={() => setAttempt((value) => value + 1)}
          className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
        >
          Try again
        </button>
        <Link to="/login" className="text-sm text-blue-600 hover:underline">Go to login</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar citizen={session.citizen} />
      <main className="flex-1 ml-[240px]">
        <Outlet context={{ citizen: session.citizen }} />
      </main>
    </div>
  );
}
