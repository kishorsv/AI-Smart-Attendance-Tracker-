import { AttendanceRecord, LeaveRequest, QrSession, User, ClassSubject, NotificationItem, GeofenceConfig } from './types';
import { DEMO_USERS, DEMO_SUBJECTS, DEFAULT_GEOFENCE, INITIAL_LEAVES, INITIAL_NOTIFICATIONS, INITIAL_TIMETABLE, generatePastAttendanceLogs } from './mockData';
import { broadcastAttendanceEvent } from './websocket';

const KEYS = {
  USERS: 'ai_attendance_users',
  ACTIVE_USER_ID: 'ai_attendance_active_user_id',
  RECORDS: 'ai_attendance_records',
  LEAVES: 'ai_attendance_leaves',
  SUBJECTS: 'ai_attendance_subjects',
  QR_SESSION: 'ai_attendance_qr_session',
  NOTIFICATIONS: 'ai_attendance_notifications',
  GEOFENCE: 'ai_attendance_geofence',
  THEME: 'ai_attendance_theme'
};

// Initialize default state in localStorage if empty
export function initializeStorage() {
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(DEMO_USERS));
  }
  if (!localStorage.getItem(KEYS.ACTIVE_USER_ID)) {
    localStorage.setItem(KEYS.ACTIVE_USER_ID, DEMO_USERS[0].id); // Alex Vance default
  }
  if (!localStorage.getItem(KEYS.SUBJECTS)) {
    localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(DEMO_SUBJECTS));
  }
  if (!localStorage.getItem(KEYS.RECORDS)) {
    localStorage.setItem(KEYS.RECORDS, JSON.stringify(generatePastAttendanceLogs()));
  }
  if (!localStorage.getItem(KEYS.LEAVES)) {
    localStorage.setItem(KEYS.LEAVES, JSON.stringify(INITIAL_LEAVES));
  }
  if (!localStorage.getItem(KEYS.NOTIFICATIONS)) {
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
  }
  if (!localStorage.getItem(KEYS.GEOFENCE)) {
    localStorage.setItem(KEYS.GEOFENCE, JSON.stringify(DEFAULT_GEOFENCE));
  }
}

// User Helpers
export function getUsers(): User[] {
  try {
    const data = localStorage.getItem(KEYS.USERS);
    return data ? JSON.parse(data) : DEMO_USERS;
  } catch {
    return DEMO_USERS;
  }
}

export function getActiveUserId(): string {
  return localStorage.getItem(KEYS.ACTIVE_USER_ID) || DEMO_USERS[0].id;
}

export function setActiveUserId(id: string) {
  localStorage.setItem(KEYS.ACTIVE_USER_ID, id);
}

export function getActiveUser(): User {
  const users = getUsers();
  const id = getActiveUserId();
  return users.find(u => u.id === id) || users[0];
}

// Attendance Record Helpers
export function getAttendanceRecords(): AttendanceRecord[] {
  try {
    const data = localStorage.getItem(KEYS.RECORDS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveAttendanceRecord(record: Omit<AttendanceRecord, 'id' | 'timestamp'>): AttendanceRecord {
  const records = getAttendanceRecords();
  const now = new Date();
  const timeFormatted = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  const dateFormatted = now.toISOString().split('T')[0];

  const newRecord: AttendanceRecord = {
    ...record,
    id: `rec_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    date: record.date || dateFormatted,
    timestamp: `${record.date || dateFormatted} ${timeFormatted}`
  };

  records.unshift(newRecord);
  localStorage.setItem(KEYS.RECORDS, JSON.stringify(records));

  // Recalculate user attendance rate
  recalculateUserAttendance(record.studentId);

  // Broadcast real-time WebSocket event across all connected clients
  broadcastAttendanceEvent(newRecord);

  return newRecord;
}

export function batchSaveAttendance(records: Omit<AttendanceRecord, 'id' | 'timestamp'>[]): AttendanceRecord[] {
  const existing = getAttendanceRecords();
  const now = new Date();
  const timeFormatted = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  const dateFormatted = now.toISOString().split('T')[0];

  const newRecords: AttendanceRecord[] = records.map((r, i) => ({
    ...r,
    id: `rec_${Date.now()}_${i}`,
    date: r.date || dateFormatted,
    timestamp: `${r.date || dateFormatted} ${timeFormatted}`
  }));

  const updated = [...newRecords, ...existing];
  localStorage.setItem(KEYS.RECORDS, JSON.stringify(updated));

  // Recalculate rates
  const studentIds = Array.from(new Set(records.map(r => r.studentId)));
  studentIds.forEach(recalculateUserAttendance);

  return newRecords;
}

function recalculateUserAttendance(studentId: string) {
  const records = getAttendanceRecords().filter(r => r.studentId === studentId);
  if (records.length === 0) return;

  const total = records.length;
  const attended = records.filter(r => r.status === 'PRESENT' || r.status === 'EXCUSED' || r.status === 'LATE').length;
  const rate = Math.round((attended / total) * 1000) / 10;

  const users = getUsers();
  const updatedUsers = users.map(u => u.id === studentId ? { ...u, attendanceRate: rate } : u);
  localStorage.setItem(KEYS.USERS, JSON.stringify(updatedUsers));
}

// QR Code Session Helpers
export function getActiveQrSession(): QrSession | null {
  try {
    const data = localStorage.getItem(KEYS.QR_SESSION);
    if (!data) return null;
    const session: QrSession = JSON.parse(data);
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(KEYS.QR_SESSION);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function createQrSession(
  subjectId: string,
  subjectName: string,
  teacherId: string,
  className: string,
  durationMinutes: number = 15
): QrSession {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const token = `QR_ATT_${Date.now()}_${code}`;
  const session: QrSession = {
    id: `qrs_${Date.now()}`,
    subjectId,
    subjectName,
    teacherId,
    className,
    token,
    code,
    expiresAt: Date.now() + Math.max(1, durationMinutes) * 60 * 1000,
    active: true,
    geofenceRequired: true
  };
  localStorage.setItem(KEYS.QR_SESSION, JSON.stringify(session));
  return session;
}

export function stopQrSession() {
  localStorage.removeItem(KEYS.QR_SESSION);
}

// Leaves Helpers
export function getLeaveRequests(): LeaveRequest[] {
  try {
    const data = localStorage.getItem(KEYS.LEAVES);
    return data ? JSON.parse(data) : INITIAL_LEAVES;
  } catch {
    return INITIAL_LEAVES;
  }
}

export function createLeaveRequest(req: Omit<LeaveRequest, 'id' | 'submittedAt' | 'status'>): LeaveRequest {
  const leaves = getLeaveRequests();
  const newLeave: LeaveRequest = {
    ...req,
    id: `leave_${Date.now()}`,
    status: 'PENDING',
    submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
  };
  leaves.unshift(newLeave);
  localStorage.setItem(KEYS.LEAVES, JSON.stringify(leaves));
  return newLeave;
}

export function updateLeaveStatus(leaveId: string, status: 'APPROVED' | 'REJECTED', reviewerNotes?: string) {
  const leaves = getLeaveRequests();
  const updated = leaves.map(l => l.id === leaveId ? { ...l, status, reviewerNotes } : l);
  localStorage.setItem(KEYS.LEAVES, JSON.stringify(updated));
}

export function bulkUpdateLeaveStatus(leaveIds: string[], status: 'APPROVED' | 'REJECTED', reviewerNotes?: string) {
  const leaves = getLeaveRequests();
  const updated = leaves.map(l => leaveIds.includes(l.id) ? { ...l, status, reviewerNotes: reviewerNotes || 'Bulk processed by course instructor' } : l);
  localStorage.setItem(KEYS.LEAVES, JSON.stringify(updated));
}

// Notifications Helpers
export function getNotifications(): NotificationItem[] {
  try {
    const data = localStorage.getItem(KEYS.NOTIFICATIONS);
    return data ? JSON.parse(data) : INITIAL_NOTIFICATIONS;
  } catch {
    return INITIAL_NOTIFICATIONS;
  }
}

export function markNotificationsAsRead() {
  const notifs = getNotifications().map(n => ({ ...n, read: true }));
  localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(notifs));
}

// Haversine Distance Calculation for Geofence
export function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

// Export CSV Helper
export function exportAttendanceCSV(records: AttendanceRecord[], filename = 'attendance_report.csv') {
  const headers = ['Record ID', 'Student Name', 'Roll No', 'Class', 'Subject', 'Date', 'Status', 'Verification Method', 'Timestamp'];
  const rows = records.map(r => [
    r.id,
    `"${r.studentName}"`,
    r.rollNo,
    r.className,
    `"${r.subjectName}"`,
    r.date,
    r.status,
    r.verificationMethod,
    `"${r.timestamp}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
