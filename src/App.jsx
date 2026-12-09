import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Plan from './pages/Plan.jsx';
import Fares from './pages/Fares.jsx';
import Community from './pages/Community.jsx';
import Pricing from './pages/Pricing.jsx';
import Survey from './pages/Survey.jsx';
import About from './pages/About.jsx';
import MyTrips from './pages/MyTrips.jsx';
import NotFound from './pages/NotFound.jsx';

const titles = {
  '/': 'RouteSense - Choose Better. Move Smarter.',
  '/plan': 'Plan a trip | RouteSense',
  '/fares': 'Fares and price simulator | RouteSense',
  '/community': 'Community updates | RouteSense',
  '/pricing': 'Pricing | RouteSense',
  '/survey': 'Survey | RouteSense',
  '/about': 'About | RouteSense',
  '/my-trips': 'My trips | RouteSense',
};

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    document.title = titles[pathname] || 'Page not found | RouteSense';
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <ScrollManager />
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/fares" element={<Fares />} />
          <Route path="/community" element={<Community />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/survey" element={<Survey />} />
          <Route path="/about" element={<About />} />
          <Route path="/my-trips" element={<MyTrips />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
