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

  return (
    <div className="container py-4" style={{ maxWidth: '900px' }}>
      <nav className="d-flex justify-content-center gap-3 mb-4">
        <Link 
          to="/" 
          className={`btn ${location.pathname === '/' ? 'btn-primary shadow-sm' : 'btn-outline-primary'}`}
        >
          Главная
        </Link>
        <Link 
          to="/profile" 
          className={`btn ${location.pathname === '/profile' ? 'btn-primary shadow-sm' : 'btn-outline-primary'}`}
        >
          Моя страница
        </Link>
        <Link 
          to="/settings" 
          className={`btn ${location.pathname === '/settings' ? 'btn-primary shadow-sm' : 'btn-outline-primary'}`}
        >
          Настройки
        </Link>
        <Link 
          to="/about" 
          className={`btn ${location.pathname === '/about' ? 'btn-primary shadow-sm' : 'btn-outline-primary'}`}
        >
          О проекте
        </Link>
        <Link 
          to="/weather" 
          className={`btn ${location.pathname === '/weather' ? 'btn-primary shadow-sm' : 'btn-outline-primary'}`}
        >
          Погода
        </Link>

        <Link 
          to="/currency" 
          className={`btn ${location.pathname === '/currency' ? 'btn-primary shadow-sm' : 'btn-outline-primary'}`}
        >
          Валюта
        </Link>
        <button onClick={toggleTheme} className='btn btn-primary rounded-2 border-0'>
          {theme === "light" ? " ☀ " : "🌙"}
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
          <Settings data={profileData}/>
        } />
        
        <Route path="/settings" element={
          <Settings data={profileData}/>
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