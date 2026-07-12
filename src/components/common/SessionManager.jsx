import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ConfirmDialog from './ConfirmDialog';
import { useAuth } from '../../context/AuthContext';

const INACTIVITY_WARNING_MS = 60 * 10000;
const INACTIVITY_LOGOUT_MS = 30 * 1000;
const ACTIVITY_EVENTS = ['mousemove', 'click', 'keydown', 'scroll', 'touchstart', 'touchmove'];
const ACTIVITY_LISTENER_OPTIONS = { passive: true, capture: true };

// Mounted once in App.jsx, outside <Routes>, so it never unmounts/remounts while
// navigating between protected pages and only ever has a single set of listeners/timers.
const SessionManager = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = Boolean(currentUser);

  const [showBackConfirm, setShowBackConfirm] = useState(false);
  const [showInactivityWarning, setShowInactivityWarning] = useState(false);

  const warningTimerRef = useRef(null);
  const logoutTimerRef = useRef(null);
  const showWarningRef = useRef(false);

  useEffect(() => {
    showWarningRef.current = showInactivityWarning;
  }, [showInactivityWarning]);

  // Reset any leftover dialog state at the exact moment auth status flips (e.g. on logout),
  // so a stale "Session Timeout" dialog can't reappear the instant a new session starts.
  // This runs during render (React's documented pattern for resetting state on a change),
  // not inside an effect, since it's a plain state adjustment rather than a side effect.
  const [previousIsAuthenticated, setPreviousIsAuthenticated] = useState(isAuthenticated);
  if (previousIsAuthenticated !== isAuthenticated) {
    setPreviousIsAuthenticated(isAuthenticated);
    if (!isAuthenticated) {
      setShowInactivityWarning(false);
      setShowBackConfirm(false);
    }
  }

  const clearInactivityTimers = useCallback(() => {
    if (warningTimerRef.current) {
      window.clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
    if (logoutTimerRef.current) {
      window.clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
  }, []);

  const handleSessionLogout = useCallback(() => {
    clearInactivityTimers();
    setShowInactivityWarning(false);
    setShowBackConfirm(false);
    logout();
    navigate('/', { replace: true });
  }, [clearInactivityTimers, logout, navigate]);

  const startInactivityTimer = useCallback(() => {
    clearInactivityTimers();
    warningTimerRef.current = window.setTimeout(() => {
      setShowInactivityWarning(true);
      logoutTimerRef.current = window.setTimeout(handleSessionLogout, INACTIVITY_LOGOUT_MS);
    }, INACTIVITY_WARNING_MS);
  }, [clearInactivityTimers, handleSessionLogout]);

  const handleActivity = useCallback(() => {
    // Once the warning is up, only the explicit "Stay Logged In" click should dismiss it -
    // otherwise moving the mouse toward the button would silently reset the timer first.
    if (showWarningRef.current) {
      return;
    }

    startInactivityTimer();
  }, [startInactivityTimer]);

  // Inactivity detection - only while authenticated.
  useEffect(() => {
    if (!isAuthenticated) {
      clearInactivityTimers();
      return undefined;
    }

    startInactivityTimer();
    ACTIVITY_EVENTS.forEach((eventName) => window.addEventListener(eventName, handleActivity, ACTIVITY_LISTENER_OPTIONS));

    return () => {
      ACTIVITY_EVENTS.forEach((eventName) => window.removeEventListener(eventName, handleActivity, ACTIVITY_LISTENER_OPTIONS));
      clearInactivityTimers();
    };
  }, [isAuthenticated, handleActivity, startInactivityTimer, clearInactivityTimers]);

  // Keep a duplicate history entry directly behind wherever the user currently is, so the very
  // next Back press lands on an identical URL first - the visible page never changes underneath
  // the user before the prompt appears. Re-armed on every in-app navigation (not just at login),
  // since each navigation elsewhere in the app pushes its own entry on top of the previous guard.
  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }

    window.history.pushState({ sessionGuard: true }, '', window.location.href);
    return undefined;
  }, [isAuthenticated, location.key]);

  // Back-button interception - a Back press pops the duplicate above (no visible change), fires
  // popstate, and we immediately re-arm another duplicate before showing the confirmation prompt.
  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }

    const handlePopState = () => {
      window.history.pushState({ sessionGuard: true }, '', window.location.href);
      setShowBackConfirm(true);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return null;
  }

  const handleStayLoggedIn = () => {
    setShowInactivityWarning(false);
    startInactivityTimer();
  };

  const handleStayOnPage = () => {
    setShowBackConfirm(false);
  };

  return (
    <>
      <ConfirmDialog
        open={showBackConfirm}
        title="Leave Application?"
        message="You are about to leave your current session. Do you want to log out?"
        cancelLabel="Stay Logged In"
        confirmLabel="Logout"
        onCancel={handleStayOnPage}
        onConfirm={handleSessionLogout}
        confirmClassName="bg-rose-600 text-white hover:bg-rose-700"
      />

      <ConfirmDialog
        open={showInactivityWarning}
        title="Session Timeout"
        message="You have been inactive for 1 minute. For your security, your session is about to end."
        cancelLabel="Stay Logged In"
        confirmLabel="Logout Now"
        onCancel={handleStayLoggedIn}
        onConfirm={handleSessionLogout}
        confirmClassName="bg-rose-600 text-white hover:bg-rose-700"
      />
    </>
  );
};

export default SessionManager;
