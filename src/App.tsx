import { HashRouter, Route, Routes } from 'react-router';
import { MotionConfig } from 'motion/react';
import Header from './components/Header';
import Home from './features/home/Home';
import Subject from './features/subject/Subject';
import Mock from './features/mock/Mock';
import NotFound from './features/NotFound';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <div className="aurora" aria-hidden="true" />
        <Header />
        <main className="mx-auto w-full max-w-6xl px-4 pb-28 sm:px-6">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/s/:id" element={<Subject />} />
            <Route path="/s/:id/mock" element={<Mock />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </HashRouter>
    </MotionConfig>
  );
}
