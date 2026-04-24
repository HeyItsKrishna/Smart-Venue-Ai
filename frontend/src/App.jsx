import { BrowserRouter, Routes, Route } from 'react-router-dom';
import IconNav from './components/IconNav';
import ToastContainer from './components/ToastContainer';
import AttendeeDashboard from './pages/AttendeeDashboard';
import AdminDashboard from './pages/AdminDashboard';
import DemoPlaybook from './pages/DemoPlaybook';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <div
        style={{
          display: 'flex',
          height: '100vh',
          overflow: 'hidden',
          background: 'var(--bg-950)',
        }}
      >
        {/* Fixed left icon nav */}
        <IconNav />

        {/* Main content area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          <Routes>
            <Route path="/" element={<AttendeeDashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/demo" element={<DemoPlaybook />} />
          </Routes>
        </div>

        {/* Global toast overlay */}
        <ToastContainer />
      </div>
    </BrowserRouter>
  );
}
