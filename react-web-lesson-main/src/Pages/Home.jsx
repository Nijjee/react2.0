import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Profile from '../components/Profile';
import PostForm from '../components/PostForm';
import Settings from './Settings.jsx';
import Weather from './Weather.jsx';
import CurrencyPage from './CurrencyPage.jsx';

import { useTheme } from '../context/ThemeContext';

function HomePage({ profileData, postData }) {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const navLinkClass = (path) =>
    `btn ${location.pathname === path ? 'btn-primary shadow-sm' : 'btn-outline-primary'}`;

  return (
    <div className="container py-4" style={{ maxWidth: '900px' }}>
      <nav className="d-flex justify-content-center flex-wrap gap-3 mb-4">
        <Link to="/" className={navLinkClass('/')}>
          Главная
        </Link>
        <Link to="/profile" className={navLinkClass('/profile')}>
          Моя страница
        </Link>
        <Link to="/settings" className={navLinkClass('/settings')}>
          Настройки
        </Link>
        <Link to="/about" className={navLinkClass('/about')}>
          О проекте
        </Link>
        <Link to="/weather" className={navLinkClass('/weather')}>
          Погода
        </Link>
        <Link to="/currency" className={navLinkClass('/currency')}>
          Курс валют
        </Link>
        <button onClick={toggleTheme} className="btn btn-primary rounded-2 border-0">
          {theme === "light" ? "Тёмная тема" : "Светлая тема"}
        </button>
      </nav>

      <Routes>
        <Route path="/" element={
          <>
            <Profile data={profileData} />
            <PostForm data={postData} />
          </>
        } />

        <Route path="/profile" element={
          <>
            <Profile data={profileData} />
            <PostForm data={postData} />
          </>
        } />

        <Route path="/about" element={
          <Settings data={profileData} />
        } />

        <Route path="/settings" element={
          <Settings data={profileData} />
        } />

        <Route path="/weather" element={
          <Weather />
        } />

        <Route path="/currency" element={
          <CurrencyPage />
        } />
      </Routes>
    </div>
  );
}

export default HomePage;