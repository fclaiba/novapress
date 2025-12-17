import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { SectionPage } from './pages/SectionPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { SearchPage } from './pages/SearchPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AboutPage } from './pages/AboutPage';
import { FoundationPage } from './pages/FoundationPage';

// ... (imports remain)

{/* Public Routes - Con Header/Footer */ }
<Route path="/*" element={
  <div className="min-h-screen bg-white flex flex-col">
    <Header />
    <div className="flex-1">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/barrios" element={<SectionPage />} />
        <Route path="/politica" element={<SectionPage />} />
        <Route path="/seguridad" element={<SectionPage />} />
        <Route path="/deportes" element={<SectionPage />} />
        <Route path="/servicios" element={<SectionPage />} />
        <Route path="/fundacion" element={<FoundationPage />} />
        <Route path="/noticia/:id" element={<NewsDetailPage />} />
        <Route path="/buscar" element={<SearchPage />} />
        <Route path="/sobre-nosotros" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
    <Footer />
  </div>
} />
        </Routes >
      </Router >
    </AdminProvider >
  );
}

export default App;
