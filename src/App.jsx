import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import LoginScreen from './screens/LoginScreen.jsx';
import RegisterScreen from './screens/RegisterScreen.jsx';
import SetupScreen from './screens/SetupScreen.jsx';
import ModeratorScreen from './screens/ModeratorScreen.jsx';
import CaptainScreen from './screens/CaptainScreen.jsx';
import LiveBoardScreen from './screens/LiveBoardScreen.jsx';
import ViewerScreen from './screens/ViewerScreen.jsx';
import OrderDrawScreen from './screens/OrderDrawScreen.jsx';

function RequireAuth({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-0)', color: 'var(--fg-2)', fontFamily: 'var(--ff-mono)', fontSize: 13 }}>
        Loading…
      </div>
    );
  }

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/draft" replace />;
  return children;
}

function DraftRouter() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'moderator' || user.role === 'auctioneer') {
    return <Navigate to="/setup" replace />;
  }
  if (user.role === 'captain') {
    return <Navigate to={`/draft/${user.league_id}/captain`} replace />;
  }
  return <Navigate to={`/draft/${user.league_id}/live`} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/register" element={<RegisterScreen />} />

        <Route path="/setup" element={
          <RequireAuth roles={['moderator', 'auctioneer']}>
            <SetupScreen />
          </RequireAuth>
        } />

        <Route path="/moderator/:leagueId" element={
          <RequireAuth roles={['moderator', 'auctioneer']}>
            <ModeratorScreen />
          </RequireAuth>
        } />

        <Route path="/draft/:leagueId/captain" element={
          <RequireAuth roles={['captain']}>
            <CaptainScreen />
          </RequireAuth>
        } />

        <Route path="/draft/:leagueId/order-draw" element={
          <RequireAuth>
            <OrderDrawScreen />
          </RequireAuth>
        } />

        {/* Public live board — no auth required */}
        <Route path="/draft/:leagueId/live" element={<LiveBoardScreen />} />
        <Route path="/live" element={<LiveBoardScreen />} />

        <Route path="/draft/:leagueId/viewer" element={<ViewerScreen />} />

        <Route path="/draft" element={
          <RequireAuth>
            <DraftRouter />
          </RequireAuth>
        } />

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
