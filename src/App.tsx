import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './AppLayout';
import { CatalogPage } from './pages/CatalogPage';
import { CharacterDetails } from './pages/CharacterDetails';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';
import './app.css';

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/characters?page=1" replace />} />
        <Route path="characters" element={<CatalogPage />}>
          <Route path=":id" element={<CharacterDetails />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
