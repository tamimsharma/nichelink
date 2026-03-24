import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import CommunitiesPage from './pages/CommunitiesPage.jsx';
import CommunityPage from './pages/CommunityPage.jsx';
import PostEditorPage from './pages/PostEditorPage.jsx';
import PostPage from './pages/PostPage.jsx';
import DmPage from './pages/DmPage.jsx';
import BillingPage from './pages/BillingPage.jsx';
import ProjectMatchesPage from './pages/ProjectMatchesPage.jsx';
import AdminCreateCommunityPage from './pages/AdminCreateCommunityPage.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import CssBaseline from '@mui/material/CssBaseline';

function App() {
  return (
    <div className="app-root">
      <CssBaseline />
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/communities" element={<CommunitiesPage />} />
          <Route path="/communities/:slug" element={<CommunityPage />} />
          <Route path="/posts/:postId" element={<PostPage />} />
          <Route
            path="/communities/:slug/new-post"
            element={
              <RequireAuth>
                <PostEditorPage />
              </RequireAuth>
            }
          />
          <Route
            path="/project-matches"
            element={
              <RequireAuth>
                <ProjectMatchesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/communities/new"
            element={
              <RequireAuth>
                <AdminCreateCommunityPage />
              </RequireAuth>
            }
          />
          <Route
            path="/dm"
            element={
              <RequireAuth>
                <DmPage />
              </RequireAuth>
            }
          />
          <Route
            path="/billing"
            element={
              <RequireAuth>
                <BillingPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
