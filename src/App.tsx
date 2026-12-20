import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router';
import CrashScreen from './components/CrashScreen';
import MotionPrefs from './components/MotionPrefs';
import Aurora from './components/ui/Aurora';
import FluxLines from './components/ui/FluxLines';
import SmoothCursor from './components/ui/SmoothCursor';
import Footer from './components/Footer';
import Splash from './components/Splash';
import Header from './components/Header';
import Home from './features/home/Home';
import { loadPage } from './lib/loadPage';
import NotFound from './features/NotFound';
import UpdateToast from './components/UpdateToast';

// Home ships with the first load; the other pages download when opened.
const Subject = lazy(() => loadPage(() => import('./features/subject/Subject')));
const Mock = lazy(() => loadPage(() => import('./features/mock/Mock')));
const Design = lazy(() => loadPage(() => import('./features/design/Design')));

function PageLoading() {
  return <div role="status" aria-label="Loading" className="min-h-[60svh]" />;
}

// Full strength on the home page, a quiet whisper while studying.
function Backdrop() {
  const home = useLocation().pathname === '/';
  return (
    <>
      <Aurora />
      <FluxLines intensity={home ? 1 : 0.3} />
    </>
  );
}

export default function App() {
  return (
    <CrashScreen>
    <MotionPrefs>
      <Splash />
      <HashRouter>
        <Backdrop />
        <Header />
        <main className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/s/:id" element={<Subject />} />
            <Route path="/s/:id/mock" element={<Mock />} />
            <Route path="/design" element={<Design />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </main>
        <Footer />
        <SmoothCursor />
        <UpdateToast />
      </HashRouter>
    </MotionPrefs>
    </CrashScreen>
  );
}
