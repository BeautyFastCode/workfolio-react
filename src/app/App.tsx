import { Navigate, Route, Routes } from 'react-router';
import { useTheme } from './hooks/useTheme';
import { PageRoute } from './routes/PageRoute';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const page = <PageRoute theme={theme} toggleTheme={toggleTheme} />;

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/en" replace />} />
      <Route path="/:locale/:slug?" element={page} />
      <Route path="/:locale/*" element={page} />
    </Routes>
  );
}
