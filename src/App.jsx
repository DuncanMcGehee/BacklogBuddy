import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BacklogProvider } from './context/BacklogContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Notice from './components/Notice';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import GameDetailsPage from './pages/GameDetailsPage';
import BacklogPage from './pages/BacklogPage';
import AboutPage from './pages/AboutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminPage from './pages/AdminPage';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <BacklogProvider>
        <BrowserRouter>
          <div className="app">
            <Header />
            <Notice />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/games/:id" element={<GameDetailsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route
                  path="/backlog"
                  element={
                    <ProtectedRoute>
                      <BacklogPage />
                    </ProtectedRoute>
                  } />
                  <Route
                  path="/admin"
                  element={
                    <ProtectedRoute adminOnly>
                      <AdminPage />
                    </ProtectedRoute>
                  } />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </BacklogProvider>
    </AuthProvider>
  );
}

export default App;