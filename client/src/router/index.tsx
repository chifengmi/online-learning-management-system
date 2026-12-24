import { createBrowserRouter } from 'react-router-dom'
import RequireAuth from '../auth/RequireAuth'
import Login from '../pages/Login'
import Layout from '../pages/Layout'
import Dashboard from '../pages/Dashboard'
import Courses from '../pages/Courses'
import Students from '../pages/Students'
import Summary from '../pages/Summary'

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <Layout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'courses', element: <Courses /> },
      { path: 'students', element: <Students /> },
      { path: 'summary', element: <Summary /> },
    ],
  }
])

export default router