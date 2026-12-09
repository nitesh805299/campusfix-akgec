import { createContext, useContext, useState } from 'react';
import {
  MOCK_CATEGORIES,
  MOCK_COMPLAINTS,
  MOCK_LOCATIONS,
  MOCK_MONTHLY_ANALYTICS,
  MOCK_NOTIFICATIONS,
  MOCK_STAFF,
  MOCK_STUDENTS,
} from '@/data/mockPortalData';
import { complaintService } from '@/services/complaintService';
import { adminService } from '@/services/adminService';
import { managementService } from '@/services/managementService';
import { masterdataService } from '@/services/masterdataService';

const PortalDataContext = createContext(null);

export function PortalDataProvider({ children }) {
  const [complaints, setComplaints] = useState(MOCK_COMPLAINTS);
  const [categories, setCategories] = useState(MOCK_CATEGORIES);
  const [locations, setLocations] = useState(MOCK_LOCATIONS);
  const [students, setStudents] = useState(MOCK_STUDENTS);
  const [staff, setStaff] = useState(MOCK_STAFF);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [monthlyAnalytics] = useState(MOCK_MONTHLY_ANALYTICS);

  const checkDuplicateComplaints = async ({ title, categoryId, locationId }) => {
    try {
      const res = await complaintService.checkDuplicateTickets({
        title,
        category: categoryId,
        location: locationId,
      });
      if (Array.isArray(res.data?.duplicates)) {
        return res.data.duplicates;
      }
    } catch {
      // Fallback to local similarity check when backend is offline
    }

    const words = String(title || '')
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3);

    return complaints.filter((c) => {
      if (c.status === 'RESOLVED' || c.status === 'CLOSED') return false;
      const sameLoc = c.locationId === locationId;
      const sameCat = c.categoryId === categoryId;
      const titleOverlap = words.some((w) => c.title.toLowerCase().includes(w));
      return (sameLoc && sameCat) || (sameLoc && titleOverlap);
    });
  };

  const registerComplaint = async ({
    title,
    description,
    categoryId,
    locationId,
    priority,
    student,
    attachments = [],
  }) => {
    const categoryObj = categories.find((c) => c.id === categoryId);
    const locationObj = locations.find((l) => l.id === locationId);

    try {
      const createdRes = await complaintService.createTicket({
        title,
        description,
        category: categoryId,
        location: locationId,
      });
      const createdId = createdRes.data?.id;
      if (createdId && attachments.length > 0) {
        await Promise.allSettled(
          attachments
            .filter((att) => att.file)
            .map((att) => complaintService.uploadAttachment(createdId, att.file))
        );
      }
    } catch {
      // Continue in preview mode if backend is offline
    }

    const attachmentNames = attachments.map((a) => a.name).join(', ');

    const newTicket = {
      id: `CF-2026-${1043 + complaints.length}`,
      title: title.trim(),
      description: description.trim(),
      categoryId,
      categoryName: categoryObj?.name || 'General Maintenance',
      locationId,
      locationLabel: locationObj?.label || 'AKGEC Main Campus',
      priority: priority || categoryObj?.defaultPriority || 'MEDIUM',
      status: 'SUBMITTED',
      studentId: student?.id || 'stu-1',
      studentName: student?.fullName || 'AKGEC Student',
      studentEmail: student?.email || 'student@akgec.ac.in',
      assigneeId: null,
      assigneeName: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completionNotes: '',
      completionPhoto: null,
      attachments,
      feedback: null,
      timeline: [
        {
          status: 'SUBMITTED',
          note: `Complaint registered by ${student?.fullName || 'Student'}${
            attachments.length > 0
              ? ` with ${attachments.length} attachment(s): ${attachmentNames}`
              : ''
          }.`,
          timestamp: 'Just now',
        },
      ],
    };

    setComplaints((prev) => [newTicket, ...prev]);
    setNotifications((prev) => ({
      ...prev,
      admin: [
        {
          id: `notif-a-${Date.now()}`,
          title: `New Complaint ${newTicket.id}`,
          message: `${newTicket.title} (${newTicket.locationLabel}) requires assignment.`,
          time: 'Just now',
          read: false,
          type: 'alert',
        },
        ...prev.admin,
      ],
    }));

    return newTicket;
  };

  const assignComplaint = async (ticketId, staffId, message = '') => {
    const staffObj = staff.find((s) => s.id === staffId);
    try {
      await adminService.assignTicket(ticketId, { assignee: staffId, message });
    } catch {
      // Preview mode fallback
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === ticketId
          ? {
              ...c,
              status: 'ASSIGNED',
              assigneeId: staffId,
              assigneeName: staffObj?.fullName || 'Maintenance Staff',
              updatedAt: new Date().toISOString(),
              timeline: [
                ...c.timeline,
                {
                  status: 'ASSIGNED',
                  note:
                    message ||
                    `Assigned to ${staffObj?.fullName || 'Maintenance Team'} (${
                      staffObj?.department || 'Operations'
                    }).`,
                  timestamp: 'Just now',
                },
              ],
            }
          : c
      )
    );

    setNotifications((prev) => ({
      ...prev,
      management: [
        {
          id: `notif-m-${Date.now()}`,
          title: `New Task Assigned: ${ticketId}`,
          message: message || `You have been assigned ticket ${ticketId}.`,
          time: 'Just now',
          read: false,
          type: 'task',
        },
        ...prev.management,
      ],
    }));
  };

  const updateComplaintStatus = async (
    ticketId,
    { status, message = '', completionPhoto = null }
  ) => {
    try {
      await managementService.updateTicketStatus(ticketId, { status, message });
    } catch {
      // Preview mode fallback
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === ticketId
          ? {
              ...c,
              status,
              completionNotes:
                status === 'RESOLVED' && message ? message : c.completionNotes,
              completionPhoto: completionPhoto || c.completionPhoto,
              updatedAt: new Date().toISOString(),
              timeline: [
                ...c.timeline,
                {
                  status,
                  note: message || `Status updated to ${status}.`,
                  timestamp: 'Just now',
                },
              ],
            }
          : c
      )
    );

    setNotifications((prev) => ({
      ...prev,
      student: [
        {
          id: `notif-s-${Date.now()}`,
          title: `Ticket ${ticketId} Updated`,
          message: `Status changed to ${status.replace('_', ' ')}${
            message ? `: ${message}` : '.'
          }`,
          time: 'Just now',
          read: false,
          type: 'status',
        },
        ...prev.student,
      ],
    }));
  };

  const submitComplaintFeedback = (ticketId, { rating, comment }) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === ticketId
          ? {
              ...c,
              feedback: {
                rating,
                comment: comment.trim(),
                submittedAt: new Date().toISOString(),
              },
            }
          : c
      )
    );

    setNotifications((prev) => ({
      ...prev,
      management: [
        {
          id: `notif-mf-${Date.now()}`,
          title: `New ${rating}-Star Student Feedback`,
          message: `Feedback submitted for ${ticketId}: "${comment.trim()}"`,
          time: 'Just now',
          read: false,
          type: 'feedback',
        },
        ...prev.management,
      ],
    }));
  };

  const addCategory = async (payload) => {
    try {
      await masterdataService.createCategory(payload);
    } catch {
      // Preview fallback
    }
    const newCat = {
      id: `cat-${Date.now()}`,
      name: payload.name,
      department: payload.department || 'General Maintenance',
      defaultPriority: payload.defaultPriority || 'MEDIUM',
      slaHours: Number(payload.slaHours) || 24,
      evidenceRequired: Boolean(payload.evidenceRequired),
      isActive: true,
      description: payload.description || 'AKGEC campus maintenance category.',
    };
    setCategories((prev) => [newCat, ...prev]);
    return newCat;
  };

  const addLocation = async (payload) => {
    try {
      await masterdataService.createLocation(payload);
    } catch {
      // Preview fallback
    }
    const loc = {
      id: `loc-${Date.now()}`,
      label: `${payload.building} · Floor ${payload.floor} · ${payload.room}`,
      block: payload.building,
      code: payload.location_code || `MAIN-${Date.now().toString().slice(-4)}`,
    };
    setLocations((prev) => [loc, ...prev]);
    return loc;
  };

  const toggleStudentActive = async (studentId) => {
    const target = students.find((s) => s.id === studentId);
    const nextState = !target?.isActive;
    try {
      await adminService.setUserActiveStatus(studentId, nextState);
    } catch {
      // Preview fallback
    }
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, isActive: nextState } : s))
    );
  };

  const toggleStaffActive = async (staffId) => {
    const target = staff.find((s) => s.id === staffId);
    const nextState = !target?.isActive;
    try {
      await adminService.setUserActiveStatus(staffId, nextState);
    } catch {
      // Preview fallback
    }
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, isActive: nextState } : s))
    );
  };

  const changeStaffRole = async (staffId, userType) => {
    try {
      await adminService.changeUserRole(staffId, userType);
    } catch {
      // Preview fallback
    }
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, userType } : s))
    );
  };

  const markNotificationRead = (roleKey, notifId) => {
    setNotifications((prev) => ({
      ...prev,
      [roleKey]: prev[roleKey].map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = (roleKey) => {
    setNotifications((prev) => ({
      ...prev,
      [roleKey]: prev[roleKey].map((n) => ({ ...n, read: true })),
    }));
  };

  return (
    <PortalDataContext.Provider
      value={{
        complaints,
        categories,
        locations,
        students,
        staff,
        notifications,
        monthlyAnalytics,
        checkDuplicateComplaints,
        registerComplaint,
        assignComplaint,
        updateComplaintStatus,
        submitComplaintFeedback,
        addCategory,
        addLocation,
        toggleStudentActive,
        toggleStaffActive,
        changeStaffRole,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </PortalDataContext.Provider>
  );
}

export function usePortalData() {
  const ctx = useContext(PortalDataContext);
  if (!ctx) {
    throw new Error('usePortalData must be used within a PortalDataProvider');
  }
  return ctx;
}
