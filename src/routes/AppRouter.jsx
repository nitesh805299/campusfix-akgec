import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ROLES } from '@/config/college';
import { getDefaultRouteForRole } from '@/context/AuthContext';
import { useAuth } from '@/hooks/useAuth';
import ProtectedRoute from '@/routes/ProtectedRoute';

// Auth
import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';

// Student Portal
import StudentLayout from '@/pages/student/StudentLayout';
import StudentDashboardPage from '@/pages/student/StudentDashboardPage';
import RegisterComplaintPage from '@/pages/student/RegisterComplaintPage';
import {
  MyComplaintsPage,
  StudentCategoriesPage,
  StudentCommonAreaPage,
  StudentNotificationsPage,
  StudentProfilePage,
} from '@/pages/student/StudentSubPages';

// Faculty Portal
import FacultyLayout from '@/pages/faculty/FacultyLayout';
import { FacultyDashboardPage } from '@/pages/faculty/FacultyPages';

// Staff Portal
import StaffLayout from '@/pages/staff/StaffLayout';
import {
  StaffDashboardPage,
  StaffNotificationsPage,
  StaffProfilePage,
  StaffQueuePage,
} from '@/pages/staff/StaffPages';

// Technician Portal
import TechnicianLayout from '@/pages/technician/TechnicianLayout';
import {
  TechnicianDashboardPage,
  TechnicianNotificationsPage,
  TechnicianProfilePage,
  TechnicianQueuePage,
} from '@/pages/technician/TechnicianPages';

// Department Coordinator Portal
import CoordinatorLayout from '@/pages/coordinator/CoordinatorLayout';
import {
  CoordinatorAnalyticsPage,
  CoordinatorDashboardPage,
  CoordinatorNotificationsPage,
  CoordinatorProfilePage,
  CoordinatorQueuePage,
} from '@/pages/coordinator/CoordinatorPages';

// Campus Admin Portal
import AdminLayout from '@/pages/admin/AdminLayout';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import UserManagementPage from '@/pages/admin/UserManagementPage';
import MasterDataPage from '@/pages/admin/MasterDataPage';
import SlaPoliciesPage from '@/pages/admin/SlaPoliciesPage';
import {
  AdminCommonAreaPage,
  AdminNotificationsPage,
  AdminProfilePage,
  AdminQueuePage,
  AdminReportsPage,
} from '@/pages/admin/AdminSubPages';

function LegacyManagementRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Student Portal */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<StudentDashboardPage />} />
            <Route path="register" element={<RegisterComplaintPage />} />
            <Route path="complaints" element={<MyComplaintsPage basePath="/student" />} />
            <Route path="common-area" element={<StudentCommonAreaPage />} />
            <Route path="categories" element={<StudentCategoriesPage basePath="/student" />} />
            <Route path="notifications" element={<StudentNotificationsPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
          </Route>
        </Route>

        {/* Faculty Portal */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.FACULTY]} />}>
          <Route path="/faculty" element={<FacultyLayout />}>
            <Route index element={<FacultyDashboardPage />} />
            <Route path="register" element={<RegisterComplaintPage />} />
            <Route path="complaints" element={<MyComplaintsPage basePath="/faculty" />} />
            <Route path="common-area" element={<StudentCommonAreaPage />} />
            <Route path="categories" element={<StudentCategoriesPage basePath="/faculty" />} />
            <Route path="notifications" element={<StudentNotificationsPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
          </Route>
        </Route>

        {/* Staff Portal */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.STAFF]} />}>
          <Route path="/staff" element={<StaffLayout />}>
            <Route index element={<StaffDashboardPage />} />
            <Route path="queue" element={<StaffQueuePage />} />
            <Route path="notifications" element={<StaffNotificationsPage />} />
            <Route path="profile" element={<StaffProfilePage />} />
          </Route>
        </Route>

        {/* Technician Portal */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.TECHNICIAN]} />}>
          <Route path="/technician" element={<TechnicianLayout />}>
            <Route index element={<TechnicianDashboardPage />} />
            <Route path="queue" element={<TechnicianQueuePage />} />
            <Route path="notifications" element={<TechnicianNotificationsPage />} />
            <Route path="profile" element={<TechnicianProfilePage />} />
          </Route>
        </Route>

        {/* Legacy /management redirect */}
        <Route path="/management/*" element={<LegacyManagementRedirect />} />

        {/* Department Coordinator Portal */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.COORDINATOR]} />}>
          <Route path="/coordinator" element={<CoordinatorLayout />}>
            <Route index element={<CoordinatorDashboardPage />} />
            <Route path="queue" element={<CoordinatorQueuePage />} />
            <Route path="analytics" element={<CoordinatorAnalyticsPage />} />
            <Route path="notifications" element={<CoordinatorNotificationsPage />} />
            <Route path="profile" element={<CoordinatorProfilePage />} />
          </Route>
        </Route>

        {/* Campus Admin Portal */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="queue" element={<AdminQueuePage />} />
            <Route path="common-area" element={<AdminCommonAreaPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="masterdata" element={<MasterDataPage />} />
            <Route path="sla" element={<SlaPoliciesPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="notifications" element={<AdminNotificationsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
