import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ROLES } from '@/config/college';
import ProtectedRoute from '@/routes/ProtectedRoute';

// Auth Pages
import LoginPage from '@/pages/auth/LoginPage';
import SignupPage from '@/pages/auth/SignupPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import VerifyEmailPage from '@/pages/auth/VerifyEmailPage';

// Student Portal
import StudentLayout from '@/pages/student/StudentLayout';
import StudentDashboardPage from '@/pages/student/StudentDashboardPage';
import RegisterComplaintPage from '@/pages/student/RegisterComplaintPage';
import StudentCategoriesPage from '@/pages/student/StudentCategoriesPage';
import MyComplaintsPage from '@/pages/student/MyComplaintsPage';
import ComplaintTrackingPage from '@/pages/student/ComplaintTrackingPage';
import ComplaintHistoryPage from '@/pages/student/ComplaintHistoryPage';
import StudentFeedbackPage from '@/pages/student/StudentFeedbackPage';
import StudentNotificationsPage from '@/pages/student/StudentNotificationsPage';
import StudentProfilePage from '@/pages/student/StudentProfilePage';

// Admin Portal
import AdminLayout from '@/pages/admin/AdminLayout';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import StudentManagementPage from '@/pages/admin/StudentManagementPage';
import StaffManagementPage from '@/pages/admin/StaffManagementPage';
import AdminComplaintsPage from '@/pages/admin/AdminComplaintsPage';
import AdminCategoriesPage from '@/pages/admin/AdminCategoriesPage';
import AssignComplaintsPage from '@/pages/admin/AssignComplaintsPage';
import ReportsAnalyticsPage from '@/pages/admin/ReportsAnalyticsPage';
import SystemSettingsPage from '@/pages/admin/SystemSettingsPage';
import AdminNotificationsPage from '@/pages/admin/AdminNotificationsPage';

// Management Portal
import ManagementLayout from '@/pages/management/ManagementLayout';
import ManagementDashboardPage from '@/pages/management/ManagementDashboardPage';
import AssignedComplaintsPage from '@/pages/management/AssignedComplaintsPage';
import NewTasksPage from '@/pages/management/NewTasksPage';
import WorkProgressPage from '@/pages/management/WorkProgressPage';
import ManagementFeedbackPage from '@/pages/management/ManagementFeedbackPage';
import ManagementNotificationsPage from '@/pages/management/ManagementNotificationsPage';
import ManagementProfilePage from '@/pages/management/ManagementProfilePage';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        {/* Student Portal Routes */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<StudentDashboardPage />} />
            <Route path="register" element={<RegisterComplaintPage />} />
            <Route path="categories" element={<StudentCategoriesPage />} />
            <Route path="complaints" element={<MyComplaintsPage />} />
            <Route path="tracking" element={<ComplaintTrackingPage />} />
            <Route path="history" element={<ComplaintHistoryPage />} />
            <Route path="feedback" element={<StudentFeedbackPage />} />
            <Route path="notifications" element={<StudentNotificationsPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
          </Route>
        </Route>

        {/* Admin Portal Routes */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="students" element={<StudentManagementPage />} />
            <Route path="staff" element={<StaffManagementPage />} />
            <Route path="complaints" element={<AdminComplaintsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="assign" element={<AssignComplaintsPage />} />
            <Route path="reports" element={<ReportsAnalyticsPage />} />
            <Route path="settings" element={<SystemSettingsPage />} />
            <Route path="notifications" element={<AdminNotificationsPage />} />
          </Route>
        </Route>

        {/* Management Portal Routes */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.MANAGEMENT]} />}>
          <Route path="/management" element={<ManagementLayout />}>
            <Route index element={<ManagementDashboardPage />} />
            <Route path="assigned" element={<AssignedComplaintsPage />} />
            <Route path="new-tasks" element={<NewTasksPage />} />
            <Route path="progress" element={<WorkProgressPage />} />
            <Route path="feedback" element={<ManagementFeedbackPage />} />
            <Route path="notifications" element={<ManagementNotificationsPage />} />
            <Route path="profile" element={<ManagementProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
