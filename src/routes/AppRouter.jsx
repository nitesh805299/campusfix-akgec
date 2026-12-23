import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ROLES } from '@/config/college';
import ProtectedRoute from '@/routes/ProtectedRoute';

// Auth
import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';

// Student / Faculty Portal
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

// Staff / Technician Portal
import ManagementLayout from '@/pages/management/ManagementLayout';
import {
  ManagementDashboardPage,
  ManagementNotificationsPage,
  ManagementProfilePage,
  ManagementQueuePage,
} from '@/pages/management/ManagementPages';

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

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Student & Faculty Portal */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT, ROLES.FACULTY]} />}>
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<StudentDashboardPage />} />
            <Route path="register" element={<RegisterComplaintPage />} />
            <Route path="complaints" element={<MyComplaintsPage />} />
            <Route path="common-area" element={<StudentCommonAreaPage />} />
            <Route path="categories" element={<StudentCategoriesPage />} />
            <Route path="notifications" element={<StudentNotificationsPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
          </Route>
        </Route>

        {/* Staff & Technician Portal */}
        <Route
          element={
            <ProtectedRoute allowedRoles={[ROLES.MANAGEMENT, ROLES.STAFF, ROLES.TECHNICIAN]} />
          }
        >
          <Route path="/management" element={<ManagementLayout />}>
            <Route index element={<ManagementDashboardPage />} />
            <Route path="queue" element={<ManagementQueuePage />} />
            <Route path="notifications" element={<ManagementNotificationsPage />} />
            <Route path="profile" element={<ManagementProfilePage />} />
          </Route>
        </Route>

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
