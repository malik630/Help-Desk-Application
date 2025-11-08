import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'
import { ConfigProvider } from 'antd'
import frFR from 'antd/locale/fr_FR'
import 'antd/dist/reset.css'

import { AuthProvider } from './contexts/AuthContext'
import PrivateRoute from './components/PrivateRoute/PrivateRoute'
import HelpDeskLayout from './components/Layout/HelpDeskLayout'

// Pages
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Tickets from './pages/Tickets'
import Users from './pages/Users'
import Departments from './pages/Departments'
import Categories from './pages/Categories'
import SubCategories from './pages/SubCategories'
import Profile from './pages/Profile'

function App() {
  return (
    <ConfigProvider locale={frFR}>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />

            {/* Tickets (accessible à tous les rôles connectés) */}
            <Route
              path="/"
              element={
                <PrivateRoute
                  allowedRoles={[
                    'UTILISATEUR',
                    'INTERVENANT',
                    'UTILISATEUR_PRIVILEGIE',
                    'ADMINISTRATEUR',
                  ]}
                >
                  <HelpDeskLayout>
                    <Tickets />
                  </HelpDeskLayout>
                </PrivateRoute>
              }
            />

            {/* Profile (accessible à tous les utilisateurs connectés) */}
            <Route
              path="/profile"
              element={
                <PrivateRoute
                  allowedRoles={[
                    'UTILISATEUR',
                    'INTERVENANT',
                    'UTILISATEUR_PRIVILEGIE',
                    'ADMINISTRATEUR',
                  ]}
                >
                  <HelpDeskLayout>
                    <Profile />
                  </HelpDeskLayout>
                </PrivateRoute>
              }
            />

            {/* Users (seulement ADMINISTRATEUR) */}
            <Route
              path="/users"
              element={
                <PrivateRoute allowedRoles={['ADMINISTRATEUR']}>
                  <HelpDeskLayout>
                    <Users />
                  </HelpDeskLayout>
                </PrivateRoute>
              }
            />

            {/* Departments (seulement ADMINISTRATEUR) */}
            <Route
              path="/departments"
              element={
                <PrivateRoute allowedRoles={['ADMINISTRATEUR']}>
                  <HelpDeskLayout>
                    <Departments />
                  </HelpDeskLayout>
                </PrivateRoute>
              }
            />

            {/* Categories (INTERVENANT et ADMINISTRATEUR) */}
            <Route
              path="/categories"
              element={
                <PrivateRoute allowedRoles={['INTERVENANT', 'ADMINISTRATEUR']}>
                  <HelpDeskLayout>
                    <Categories />
                  </HelpDeskLayout>
                </PrivateRoute>
              }
            />

            {/* SubCategories (INTERVENANT et ADMINISTRATEUR) */}
            <Route
              path="/subcategories"
              element={
                <PrivateRoute allowedRoles={['INTERVENANT', 'ADMINISTRATEUR']}>
                  <HelpDeskLayout>
                    <SubCategories />
                  </HelpDeskLayout>
                </PrivateRoute>
              }
            />

            {/* Dashboard (UTILISATEUR_PRIVILEGIE) */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute allowedRoles={['UTILISATEUR_PRIVILEGIE']}>
                  <HelpDeskLayout>
                    <Dashboard />
                  </HelpDeskLayout>
                </PrivateRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ConfigProvider>
  )
}

export default App
