import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  analyticsApi,
  checkBackendHealth,
  masterdataApi,
  notificationsApi,
  slaApi,
  ticketsApi,
  usersApi,
} from '@/backend';
import { ROLES } from '@/config/college';
import { useAuth } from '@/hooks/useAuth';
import {
  MOCK_CATEGORIES,
  MOCK_COMPLAINTS,
  MOCK_LOCATIONS,
  MOCK_MONTHLY_ANALYTICS,
  MOCK_NOTIFICATIONS,
  MOCK_STAFF,
  MOCK_STUDENTS,
} from '@/data/mockPortalData';

const PortalDataContext = createContext(null);

export function formatLocationLabel(loc) {
  if (!loc) return 'AKGEC Campus';
  if (loc.label) return loc.label;
  return [
    loc.campus,
    loc.building,
    loc.block ? `Block ${loc.block}` : '',
    loc.floor ? `Floor ${loc.floor}` : '',
    loc.room,
  ]
    .filter(Boolean)
    .join(' · ');
}

function normalizeTicketFromApi(t) {
  return {
    ...t,
    ticket_code: t.ticket_code || t.id,
    categoryName: t.category_name || t.categoryName || 'General',
    locationLabel: t.location_name || t.locationLabel || 'AKGEC Campus',
    departmentName: t.department_name || t.departmentName || '',
    assigneeName: t.assignee_name || t.assigneeName || null,
    reporterName: t.reporter_name || t.reporterName || t.studentName || '',
    createdAt: t.created_at || t.createdAt,
    updatedAt: t.updated_at || t.updatedAt,
  };
}

export function PortalDataProvider({ children }) {
  const { user, backendConnected } = useAuth();

  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [queueMeta, setQueueMeta] = useState({ count: 0, next: null, previous: null });
  const [commonAreaTickets, setCommonAreaTickets] = useState([]);
  const [commonAreaMeta, setCommonAreaMeta] = useState({ count: 0, next: null, previous: null });
  const [assignees, setAssignees] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [slaPolicies, setSlaPolicies] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notificationsMeta, setNotificationsMeta] = useState({ count: 0, next: null, previous: null });
  const [unreadCount, setUnreadCount] = useState(0);
  const [analyticsSummary, setAnalyticsSummary] = useState(null);
  const [departmentAnalytics, setDepartmentAnalytics] = useState([]);
  const [technicianAnalytics, setTechnicianAnalytics] = useState([]);
  const [monthlyAnalytics] = useState(MOCK_MONTHLY_ANALYTICS);

  const loadMockPreview = useCallback((role) => {
    setDepartments([
      { id: 'dept-el', name: 'Electrical Maintenance', code: 'ELECT', is_active: true, coordinators: [] },
      { id: 'dept-it', name: 'IT Infrastructure Cell', code: 'ITINF', is_active: true, coordinators: [] },
      { id: 'dept-cv', name: 'Civil & Plumbing Wing', code: 'CIVIL', is_active: true, coordinators: [] },
    ]);
    setLocations(
      MOCK_LOCATIONS.map((l) => ({
        id: l.id,
        campus: 'Main Campus',
        building: l.block,
        block: '',
        floor: '',
        room: l.label,
        location_code: l.code,
        is_active: true,
        label: l.label,
      }))
    );
    setCategories(
      MOCK_CATEGORIES.map((c) => ({
        id: c.id,
        name: c.name,
        parent: null,
        default_department: 'dept-el',
        department: c.department,
        default_priority: c.defaultPriority,
        evidence_required: c.evidenceRequired,
        slaHours: c.slaHours,
        description: c.description,
        is_active: c.isActive,
      }))
    );
    setTickets(
      MOCK_COMPLAINTS.map((c) => ({
        ...c,
        ticket_code: c.id,
        category_name: c.categoryName,
        location_name: c.locationLabel,
        department_name: 'Campus Maintenance',
        reporter_name: c.studentName,
        assignee_name: c.assigneeName,
        is_common_area: c.id === 'CF-2026-1034',
        upvote_count: c.id === 'CF-2026-1034' ? 14 : 0,
        activities: (c.timeline || []).map((ev, idx) => ({
          id: `act-${c.id}-${idx}`,
          actor_name: c.assigneeName || c.studentName,
          action: ev.status,
          from_status: null,
          to_status: ev.status,
          message: ev.note,
          visibility: 'PUBLIC',
          created_at: ev.timestamp,
        })),
      }))
    );
    setCommonAreaTickets(
      MOCK_COMPLAINTS.filter((c) => c.id === 'CF-2026-1034' || c.id === 'CF-2026-1021').map((c) => ({
        ...c,
        ticket_code: c.id,
        category_name: c.categoryName,
        location_name: c.locationLabel,
        department_name: 'Campus Maintenance',
        upvote_count: c.id === 'CF-2026-1034' ? 14 : 7,
        has_upvoted: false,
      }))
    );
    setAssignees(
      MOCK_STAFF.map((s) => ({
        id: s.id,
        full_name: s.fullName,
        employee_student_id: s.employeeId,
        user_type: s.userType === 'SUPERVISOR' ? 'STAFF' : s.userType,
        phone: s.phone,
        active_ticket_count: s.activeTasks,
      }))
    );
    setUsersList([
      ...MOCK_STUDENTS.map((s) => ({
        id: s.id,
        full_name: s.fullName,
        employee_student_id: s.studentRollNo,
        phone: s.phone,
        user_type: 'STUDENT',
        is_active: s.isActive,
        created_at: '2026-11-15T10:00:00Z',
      })),
      ...MOCK_STAFF.map((s) => ({
        id: s.id,
        full_name: s.fullName,
        employee_student_id: s.employeeId,
        phone: s.phone,
        user_type: s.userType === 'SUPERVISOR' ? 'STAFF' : s.userType,
        is_active: s.isActive,
        created_at: '2026-10-01T10:00:00Z',
      })),
    ]);
    setSlaPolicies([
      {
        id: 'sla-1',
        name: 'Default Critical Policy',
        department: null,
        department_name: 'All Departments',
        priority: 'CRITICAL',
        response_hours: 2,
        resolution_hours: 8,
        is_active: true,
      },
      {
        id: 'sla-2',
        name: 'Default High Policy',
        department: null,
        department_name: 'All Departments',
        priority: 'HIGH',
        response_hours: 4,
        resolution_hours: 16,
        is_active: true,
      },
    ]);
    const roleNotifs =
      role === ROLES.ADMIN || role === ROLES.COORDINATOR
        ? MOCK_NOTIFICATIONS.admin
        : role === ROLES.STAFF || role === ROLES.TECHNICIAN
          ? MOCK_NOTIFICATIONS.management
          : MOCK_NOTIFICATIONS.student;
    const mappedNotifs = roleNotifs.map((n) => ({
      ...n,
      is_read: n.read,
      created_at: n.time,
      notification_type: n.type?.toUpperCase() || 'GENERAL',
    }));
    setNotifications(mappedNotifs);
    setUnreadCount(mappedNotifs.filter((n) => !n.is_read).length);
    setAnalyticsSummary({
      total_tickets: MOCK_COMPLAINTS.length,
      active_tickets: 3,
      resolved_tickets: 2,
      closed_tickets: 0,
      overdue_tickets: 0,
      avg_resolution_hours: 10.4,
      avg_feedback_rating: 4.8,
      by_status: { SUBMITTED: 1, ASSIGNED: 1, IN_PROGRESS: 1, RESOLVED: 2 },
      by_priority: { CRITICAL: 1, HIGH: 2, MEDIUM: 1, LOW: 1 },
    });
    setDepartmentAnalytics([
      {
        department_id: 'dept-el',
        department_name: 'Electrical Maintenance',
        department_code: 'ELECT',
        total_tickets: 2,
        active_tickets: 1,
        resolved_tickets: 1,
        closed_tickets: 0,
        overdue_tickets: 0,
        avg_resolution_hours: 9.2,
      },
      {
        department_id: 'dept-it',
        department_name: 'IT Infrastructure Cell',
        department_code: 'ITINF',
        total_tickets: 1,
        active_tickets: 1,
        resolved_tickets: 0,
        closed_tickets: 0,
        overdue_tickets: 0,
        avg_resolution_hours: 11.0,
      },
    ]);
    setTechnicianAnalytics(
      MOCK_STAFF.map((s) => ({
        user_id: s.id,
        full_name: s.fullName,
        employee_student_id: s.employeeId,
        user_type: s.userType === 'SUPERVISOR' ? 'STAFF' : s.userType,
        total_assigned: s.activeTasks + s.completedTasks,
        active_assigned: s.activeTasks,
        resolved_count: s.completedTasks,
        overdue_count: 0,
        avg_feedback_rating: s.avgRating,
      }))
    );
  }, []);

  const refreshAll = useCallback(async () => {
    if (!user) return;
    if (!backendConnected || user.isPreviewSession) {
      loadMockPreview(user.role);
      return;
    }

    setLoading(true);
    try {
      const isReporter = user.role === ROLES.STUDENT || user.role === ROLES.FACULTY;
      const isCoordOrAdmin = user.role === ROLES.COORDINATOR || user.role === ROLES.ADMIN;
      const isAdmin = user.role === ROLES.ADMIN;

      const [
        deptsRes,
        locsRes,
        catsRes,
        ticketsRes,
        commonRes,
        notifRes,
        unreadRes,
        summaryRes,
      ] = await Promise.allSettled([
        masterdataApi.listDepartments(),
        masterdataApi.listLocations(),
        masterdataApi.listCategories(),
        isReporter ? ticketsApi.getMyTickets() : ticketsApi.getQueue({ page_size: 50 }),
        ticketsApi.getCommonAreaTickets({ page_size: 30 }),
        notificationsApi.listNotifications({ page_size: 30 }),
        notificationsApi.getUnreadCount(),
        analyticsApi.getSummary(),
      ]);

      if (deptsRes.status === 'fulfilled') setDepartments(deptsRes.value);
      if (locsRes.status === 'fulfilled') {
        setLocations(locsRes.value.map((l) => ({ ...l, label: formatLocationLabel(l) })));
      }
      if (catsRes.status === 'fulfilled') setCategories(catsRes.value);

      if (ticketsRes.status === 'fulfilled') {
        if (isReporter) {
          const arr = Array.isArray(ticketsRes.value) ? ticketsRes.value : [];
          setTickets(arr.map(normalizeTicketFromApi));
          setQueueMeta({ count: arr.length, next: null, previous: null });
        } else {
          const q = ticketsRes.value || {};
          const arr = Array.isArray(q.results) ? q.results : Array.isArray(q) ? q : [];
          setTickets(arr.map(normalizeTicketFromApi));
          setQueueMeta({ count: q.count ?? arr.length, next: q.next || null, previous: q.previous || null });
        }
      }

      if (commonRes.status === 'fulfilled') {
        const ca = commonRes.value;
        const rows = Array.isArray(ca?.results) ? ca.results : Array.isArray(ca) ? ca : [];
        setCommonAreaMeta({ count: ca?.count ?? rows.length, next: ca?.next || null, previous: ca?.previous || null });
        if (rows.length > 0 && (isReporter || isAdmin)) {
          const upvoteResults = await Promise.allSettled(
            rows.map((item) => ticketsApi.getUpvote(item.id))
          );
          setCommonAreaTickets(
            rows.map((item, idx) => {
              const uv = upvoteResults[idx];
              if (uv?.status === 'fulfilled' && uv.value) {
                return {
                  ...item,
                  upvote_count: uv.value.upvote_count ?? item.upvote_count,
                  has_upvoted: Boolean(uv.value.has_upvoted),
                };
              }
              return item;
            })
          );
        } else {
          setCommonAreaTickets(rows);
        }
      }

      if (notifRes.status === 'fulfilled') {
        const n = notifRes.value;
        const rows = Array.isArray(n?.results) ? n.results : Array.isArray(n) ? n : [];
        setNotifications(rows);
        setNotificationsMeta({ count: n?.count ?? rows.length, next: n?.next || null, previous: n?.previous || null });
      }
      if (unreadRes.status === 'fulfilled') setUnreadCount(unreadRes.value);
      if (summaryRes.status === 'fulfilled') setAnalyticsSummary(summaryRes.value);

      // SLA policies are readable by all authenticated users (IsCampusAdminOrReadOnly)
      if (!isAdmin) {
        slaApi.listPolicies({ is_active: true }).then(setSlaPolicies).catch(() => {});
      }

      // Coordinator & Admin scoped calls
      if (isCoordOrAdmin) {
        const [assigneeRes, deptAnalRes, techAnalRes] = await Promise.allSettled([
          ticketsApi.getAssignees(),
          analyticsApi.getDepartments(),
          analyticsApi.getTechnicians(),
        ]);
        if (assigneeRes.status === 'fulfilled') setAssignees(assigneeRes.value);
        if (deptAnalRes.status === 'fulfilled') setDepartmentAnalytics(deptAnalRes.value);
        if (techAnalRes.status === 'fulfilled') setTechnicianAnalytics(techAnalRes.value);
      }

      // Admin-only calls
      if (isAdmin) {
        const [usersRes, slaRes] = await Promise.allSettled([
          usersApi.listUsers(),
          slaApi.listPolicies(),
        ]);
        if (usersRes.status === 'fulfilled') setUsersList(usersRes.value);
        if (slaRes.status === 'fulfilled') setSlaPolicies(slaRes.value);
      }
    } finally {
      setLoading(false);
    }
  }, [user, backendConnected, loadMockPreview]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // --- Ticket Operations ---
  const isUuid = (val) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(val || ''));

  const checkDuplicateComplaints = async ({ title, categoryId, locationId }) => {
    if (backendConnected && !user?.isPreviewSession && isUuid(categoryId) && isUuid(locationId)) {
      return ticketsApi.checkDuplicates({ title, category: categoryId, location: locationId });
    }
    const matches = tickets.filter((t) => {
      if (t.status === 'RESOLVED' || t.status === 'CLOSED') return false;
      return t.locationId === locationId && t.categoryId === categoryId;
    });
    return {
      has_possible_duplicates: matches.length > 0,
      possible_duplicate_count: matches.length,
      message:
        matches.length > 0
          ? `${matches.length} active ticket(s) already exist for this category and location.`
          : 'No matching active tickets found.',
    };
  };

  const registerComplaint = async ({ title, description, categoryId, locationId, attachments = [] }) => {
    const usesDummyMasterdata = !isUuid(categoryId) || !isUuid(locationId);
    if (backendConnected && !user?.isPreviewSession && !usesDummyMasterdata) {
      await ticketsApi.createTicket({
        title: title.trim(),
        description: description.trim(),
        category: categoryId,
        location: locationId,
      });
      const updatedMy = await ticketsApi.getMyTickets();
      const normalized = updatedMy.map(normalizeTicketFromApi);
      setTickets(normalized);
      const newest =
        normalized.find((t) => t.title === title.trim()) || normalized[0];
      if (newest?.id && attachments.length > 0) {
        await Promise.allSettled(
          attachments
            .filter((att) => att.file)
            .map((att) => ticketsApi.uploadAttachment(newest.id, att.file, 'PUBLIC'))
        );
      }
      await refreshAll();
      return newest || { id: 'created', ticket_code: 'NEW' };
    }

    const cat =
      categories.find((c) => c.id === categoryId) ||
      MOCK_CATEGORIES.find((c) => c.id === categoryId);
    const loc =
      locations.find((l) => l.id === locationId) ||
      MOCK_LOCATIONS.find((l) => l.id === locationId);
    const newTicket = normalizeTicketFromApi({
      id: `CF-2026-${1043 + tickets.length}`,
      ticket_code: `CF-2026-${1043 + tickets.length}`,
      title: title.trim(),
      description: description.trim(),
      category: categoryId,
      category_name: cat?.name || 'General',
      location: locationId,
      location_name: loc?.label || formatLocationLabel(loc),
      department_name: cat?.department || 'Maintenance',
      priority: cat?.default_priority || cat?.defaultPriority || 'MEDIUM',
      status: 'SUBMITTED',
      reporter_name: user?.fullName,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      attachments,
      isDummyPreview: usesDummyMasterdata,
      activities: [
        {
          id: `act-${Date.now()}`,
          actor_name: user?.fullName,
          action: 'TICKET_CREATED',
          to_status: 'SUBMITTED',
          message: 'Ticket created in preview mode.',
          visibility: 'PUBLIC',
          created_at: new Date().toISOString(),
        },
      ],
    });
    setTickets((prev) => [newTicket, ...prev]);
    return newTicket;
  };

  const getTicketDetail = async (ticketId) => {
    if (backendConnected && !user?.isPreviewSession && isUuid(ticketId)) {
      const [detail, atts, escalations] = await Promise.all([
        ticketsApi.getTicketDetail(ticketId),
        ticketsApi.listAttachments(ticketId).catch(() => []),
        ticketsApi.getEscalations(ticketId).catch(() => []),
      ]);
      let feedback = null;
      if (detail.status === 'RESOLVED' || detail.status === 'CLOSED') {
        feedback = await ticketsApi.getFeedback(ticketId).catch(() => null);
      }
      return {
        ...normalizeTicketFromApi(detail),
        attachments: atts,
        escalations,
        feedback,
      };
    }
    const found = tickets.find((t) => t.id === ticketId);
    return found || null;
  };

  const fetchQueue = async (params = {}) => {
    if (backendConnected && !user?.isPreviewSession) {
      const q = await ticketsApi.getQueue(params);
      const arr = Array.isArray(q?.results) ? q.results : Array.isArray(q) ? q : [];
      const normalized = arr.map(normalizeTicketFromApi);
      setTickets(normalized);
      setQueueMeta({ count: q?.count ?? arr.length, next: q?.next || null, previous: q?.previous || null });
      return normalized;
    }
    return tickets;
  };

  const fetchMyTickets = async (params = {}) => {
    if (backendConnected && !user?.isPreviewSession) {
      const arr = await ticketsApi.getMyTickets(params);
      const normalized = (Array.isArray(arr) ? arr : []).map(normalizeTicketFromApi);
      setTickets(normalized);
      setQueueMeta({ count: normalized.length, next: null, previous: null });
      return normalized;
    }
    return tickets;
  };

  const fetchCommonArea = async (params = {}) => {
    if (backendConnected && !user?.isPreviewSession) {
      const ca = await ticketsApi.getCommonAreaTickets(params);
      const rows = Array.isArray(ca?.results) ? ca.results : Array.isArray(ca) ? ca : [];
      setCommonAreaMeta({ count: ca?.count ?? rows.length, next: ca?.next || null, previous: ca?.previous || null });
      const isReporterOrAdmin =
        user?.role === ROLES.STUDENT || user?.role === ROLES.FACULTY || user?.role === ROLES.ADMIN;
      if (rows.length > 0 && isReporterOrAdmin) {
        const upvoteResults = await Promise.allSettled(rows.map((item) => ticketsApi.getUpvote(item.id)));
        const enriched = rows.map((item, idx) => {
          const uv = upvoteResults[idx];
          if (uv?.status === 'fulfilled' && uv.value) {
            return {
              ...item,
              upvote_count: uv.value.upvote_count ?? item.upvote_count,
              has_upvoted: Boolean(uv.value.has_upvoted),
            };
          }
          return item;
        });
        setCommonAreaTickets(enriched);
        return enriched;
      }
      setCommonAreaTickets(rows);
      return rows;
    }
    return commonAreaTickets;
  };

  const fetchNotifications = async (params = {}) => {
    if (backendConnected && !user?.isPreviewSession) {
      const n = await notificationsApi.listNotifications(params);
      const rows = Array.isArray(n?.results) ? n.results : Array.isArray(n) ? n : [];
      setNotifications(rows);
      setNotificationsMeta({ count: n?.count ?? rows.length, next: n?.next || null, previous: n?.previous || null });
      return rows;
    }
    return notifications;
  };

  const fetchUsers = async (params = {}) => {
    if (backendConnected && !user?.isPreviewSession) {
      const rows = await usersApi.listUsers(params);
      setUsersList(rows);
      return rows;
    }
    return usersList;
  };

  const getUserDetail = async (id) => {
    if (backendConnected && !user?.isPreviewSession) {
      return usersApi.getUser(id);
    }
    return usersList.find((u) => u.id === id) || null;
  };

  const updateUser = async (id, payload) => {
    if (backendConnected && !user?.isPreviewSession) {
      const updated = await usersApi.updateUser(id, payload);
      await refreshAll();
      return updated;
    }
    setUsersList((prev) => prev.map((u) => (u.id === id ? { ...u, ...payload } : u)));
    return null;
  };

  const getTicketComments = async (id, params = {}) => {
    if (backendConnected && !user?.isPreviewSession) {
      return ticketsApi.getComments(id, params);
    }
    const found = tickets.find((t) => t.id === id);
    const acts = found?.activities || [];
    if (params.visibility) return acts.filter((a) => a.visibility === params.visibility);
    return acts;
  };

  const getTicketEscalations = async (id) => {
    if (backendConnected && !user?.isPreviewSession) {
      return ticketsApi.getEscalations(id);
    }
    return [];
  };

  const getTicketUpvote = async (id) => {
    if (backendConnected && !user?.isPreviewSession) {
      return ticketsApi.getUpvote(id);
    }
    const found = commonAreaTickets.find((t) => t.id === id);
    return {
      ticket: id,
      upvote_count: found?.upvote_count ?? 0,
      has_upvoted: Boolean(found?.has_upvoted),
    };
  };

  const listTicketAttachments = async (id, params = {}) => {
    if (backendConnected && !user?.isPreviewSession) {
      return ticketsApi.listAttachments(id, params);
    }
    const found = tickets.find((t) => t.id === id);
    return found?.attachments || [];
  };

  const fetchAssignees = async (params = {}) => {
    if (backendConnected && !user?.isPreviewSession) {
      const rows = await ticketsApi.getAssignees(params);
      setAssignees(rows);
      return rows;
    }
    return assignees;
  };

  const fetchAnalyticsSummary = async (params = {}) => {
    if (backendConnected && !user?.isPreviewSession) {
      const res = await analyticsApi.getSummary(params);
      setAnalyticsSummary(res);
      return res;
    }
    return analyticsSummary;
  };

  const assignTicket = async (ticketId, { assignee, message = '' }) => {
    if (backendConnected && !user?.isPreviewSession) {
      const updated = await ticketsApi.assignTicket(ticketId, { assignee, message });
      await refreshAll();
      return normalizeTicketFromApi(updated);
    }
    const staffObj = assignees.find((a) => a.id === assignee);
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'ASSIGNED',
              assignee,
              assignee_name: staffObj?.full_name || 'Staff',
              assigneeName: staffObj?.full_name || 'Staff',
            }
          : t
      )
    );
    return null;
  };

  const updateTicketStatus = async (ticketId, { status, message = '' }) => {
    if (backendConnected && !user?.isPreviewSession) {
      const updated = await ticketsApi.updateStatus(ticketId, { status, message });
      await refreshAll();
      return normalizeTicketFromApi(updated);
    }
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status } : t))
    );
    return null;
  };

  const triageTicket = async (ticketId, payload) => {
    if (backendConnected && !user?.isPreviewSession) {
      const updated = await ticketsApi.triageTicket(ticketId, payload);
      await refreshAll();
      return normalizeTicketFromApi(updated);
    }
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, ...payload } : t))
    );
    return null;
  };

  const addTicketComment = async (ticketId, { message, visibility = 'PUBLIC' }) => {
    if (backendConnected && !user?.isPreviewSession) {
      return ticketsApi.addComment(ticketId, { message, visibility });
    }
    const newAct = {
      id: `act-${Date.now()}`,
      actor_name: user?.fullName,
      action: visibility === 'INTERNAL' ? 'INTERNAL_COMMENT_ADDED' : 'PUBLIC_COMMENT_ADDED',
      message,
      visibility,
      created_at: new Date().toISOString(),
    };
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, activities: [...(t.activities || []), newAct] } : t
      )
    );
    return newAct;
  };

  const escalateTicket = async (ticketId, reason) => {
    if (backendConnected && !user?.isPreviewSession) {
      const res = await ticketsApi.escalateTicket(ticketId, reason);
      await refreshAll();
      return res;
    }
    return { reason };
  };

  const submitTicketFeedback = async (ticketId, { rating, comment }) => {
    if (backendConnected && !user?.isPreviewSession) {
      const res = await ticketsApi.submitFeedback(ticketId, { rating, comment });
      await refreshAll();
      return res;
    }
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, feedback: { rating, comment, submitted_by_name: user?.fullName } } : t
      )
    );
    return null;
  };

  const toggleCommonAreaUpvote = async (ticketId, currentlyUpvoted) => {
    if (backendConnected && !user?.isPreviewSession) {
      if (currentlyUpvoted) {
        await ticketsApi.removeUpvote(ticketId);
      } else {
        await ticketsApi.upvoteTicket(ticketId);
      }
      await refreshAll();
      return;
    }
    setCommonAreaTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              has_upvoted: !currentlyUpvoted,
              upvote_count: (t.upvote_count || 0) + (currentlyUpvoted ? -1 : 1),
            }
          : t
      )
    );
  };

  const uploadTicketAttachment = async (ticketId, file, visibility = 'PUBLIC') => {
    if (backendConnected && !user?.isPreviewSession) {
      return ticketsApi.uploadAttachment(ticketId, file, visibility);
    }
    return {
      id: `att-${Date.now()}`,
      file_type: file.type,
      file_size: file.size,
      visibility,
      uploaded_by_name: user?.fullName,
      created_at: new Date().toISOString(),
    };
  };

  const downloadTicketAttachment = async (attachment) => {
    if (backendConnected && !user?.isPreviewSession) {
      const blob = await ticketsApi.downloadAttachment(attachment.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attachment-${attachment.id}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } else if (attachment.previewUrl) {
      const a = document.createElement('a');
      a.href = attachment.previewUrl;
      a.download = attachment.name || 'attachment';
      a.click();
    }
  };

  const deleteTicketAttachment = async (attachmentId) => {
    if (backendConnected && !user?.isPreviewSession) {
      await ticketsApi.deleteAttachment(attachmentId);
    }
  };

  const markNotificationRead = async (notifId) => {
    if (backendConnected && !user?.isPreviewSession) {
      await notificationsApi.markRead(notifId);
      await refreshAll();
      return;
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const markAllNotificationsRead = async () => {
    if (backendConnected && !user?.isPreviewSession) {
      await notificationsApi.markAllRead();
      await refreshAll();
      return;
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  // --- Admin / Masterdata / Users / SLA ---
  const createDepartment = async (payload) => {
    if (backendConnected && !user?.isPreviewSession) {
      const created = await masterdataApi.createDepartment(payload);
      await refreshAll();
      return created;
    }
    const created = { id: `dept-${Date.now()}`, ...payload };
    setDepartments((prev) => [...prev, created]);
    return created;
  };

  const createLocation = async (payload) => {
    if (backendConnected && !user?.isPreviewSession) {
      const created = await masterdataApi.createLocation(payload);
      await refreshAll();
      return created;
    }
    const created = { id: `loc-${Date.now()}`, ...payload, label: formatLocationLabel(payload) };
    setLocations((prev) => [...prev, created]);
    return created;
  };

  const createCategory = async (payload) => {
    if (backendConnected && !user?.isPreviewSession) {
      const created = await masterdataApi.createCategory(payload);
      await refreshAll();
      return created;
    }
    const created = { id: `cat-${Date.now()}`, ...payload };
    setCategories((prev) => [...prev, created]);
    return created;
  };

  const createSlaPolicy = async (payload) => {
    if (backendConnected && !user?.isPreviewSession) {
      const created = await slaApi.createPolicy(payload);
      await refreshAll();
      return created;
    }
    const created = { id: `sla-${Date.now()}`, department_name: 'Default', ...payload };
    setSlaPolicies((prev) => [...prev, created]);
    return created;
  };

  const getDepartmentDetail = async (id) => {
    if (backendConnected && !user?.isPreviewSession) {
      return masterdataApi.getDepartment(id);
    }
    return departments.find((d) => d.id === id) || null;
  };

  const updateDepartment = async (id, payload) => {
    if (backendConnected && !user?.isPreviewSession) {
      const updated = await masterdataApi.updateDepartment(id, payload);
      await refreshAll();
      return updated;
    }
    setDepartments((prev) => prev.map((d) => (d.id === id ? { ...d, ...payload } : d)));
    return null;
  };

  const getLocationDetail = async (id) => {
    if (backendConnected && !user?.isPreviewSession) {
      return masterdataApi.getLocation(id);
    }
    return locations.find((l) => l.id === id) || null;
  };

  const updateLocation = async (id, payload) => {
    if (backendConnected && !user?.isPreviewSession) {
      const updated = await masterdataApi.updateLocation(id, payload);
      await refreshAll();
      return updated;
    }
    setLocations((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, ...payload, label: formatLocationLabel({ ...l, ...payload }) } : l
      )
    );
    return null;
  };

  const getCategoryDetail = async (id) => {
    if (backendConnected && !user?.isPreviewSession) {
      return masterdataApi.getCategory(id);
    }
    return categories.find((c) => c.id === id) || null;
  };

  const updateCategory = async (id, payload) => {
    if (backendConnected && !user?.isPreviewSession) {
      const updated = await masterdataApi.updateCategory(id, payload);
      await refreshAll();
      return updated;
    }
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...payload } : c)));
    return null;
  };

  const getSlaPolicyDetail = async (id) => {
    if (backendConnected && !user?.isPreviewSession) {
      return slaApi.getPolicy(id);
    }
    return slaPolicies.find((p) => p.id === id) || null;
  };

  const updateSlaPolicy = async (id, payload) => {
    if (backendConnected && !user?.isPreviewSession) {
      const updated = await slaApi.updatePolicy(id, payload);
      await refreshAll();
      return updated;
    }
    setSlaPolicies((prev) => prev.map((p) => (p.id === id ? { ...p, ...payload } : p)));
    return null;
  };

  const toggleSlaPolicyActive = async (policy) => {
    return updateSlaPolicy(policy.id, { is_active: !policy.is_active });
  };

  const changeUserRole = async (userId, userType) => {
    if (backendConnected && !user?.isPreviewSession) {
      await usersApi.updateUserRole(userId, userType);
      await refreshAll();
      return;
    }
    setUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, user_type: userType } : u))
    );
  };

  const toggleUserStatus = async (targetUser) => {
    if (backendConnected && !user?.isPreviewSession) {
      await usersApi.updateUserStatus(targetUser.id, !targetUser.is_active);
      await refreshAll();
      return;
    }
    setUsersList((prev) =>
      prev.map((u) => (u.id === targetUser.id ? { ...u, is_active: !u.is_active } : u))
    );
  };

  return (
    <PortalDataContext.Provider
      value={{
        loading,
        refreshAll,
        departments,
        locations,
        categories,
        tickets,
        queueMeta,
        commonAreaTickets,
        commonAreaMeta,
        assignees,
        usersList,
        slaPolicies,
        notifications,
        notificationsMeta,
        unreadCount,
        analyticsSummary,
        departmentAnalytics,
        technicianAnalytics,
        monthlyAnalytics,
        checkBackendHealth,
        fetchQueue,
        fetchMyTickets,
        fetchCommonArea,
        fetchNotifications,
        fetchUsers,
        getUserDetail,
        updateUser,
        fetchAssignees,
        fetchAnalyticsSummary,
        checkDuplicateComplaints,
        registerComplaint,
        getTicketDetail,
        getTicketComments,
        getTicketEscalations,
        getTicketUpvote,
        listTicketAttachments,
        assignTicket,
        updateTicketStatus,
        triageTicket,
        addTicketComment,
        escalateTicket,
        submitTicketFeedback,
        toggleCommonAreaUpvote,
        uploadTicketAttachment,
        downloadTicketAttachment,
        deleteTicketAttachment,
        markNotificationRead,
        markAllNotificationsRead,
        createDepartment,
        getDepartmentDetail,
        updateDepartment,
        createLocation,
        getLocationDetail,
        updateLocation,
        createCategory,
        getCategoryDetail,
        updateCategory,
        createSlaPolicy,
        getSlaPolicyDetail,
        updateSlaPolicy,
        toggleSlaPolicyActive,
        changeUserRole,
        toggleUserStatus,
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
