export type UserRole = 'student' | 'teacher' | 'admin' | 'parent';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export type VerificationMethod = 'QR' | 'GPS' | 'FACE' | 'MANUAL';

export type RiskLevel = 'HIGH' | 'MODERATE' | 'LOW';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  collegeId?: string;
  collegeName?: string;
  studentId?: string;
  rollNo?: string;
  classId?: string;
  className?: string;
  department?: string;
  phone?: string;
  parentPhone?: string;
  attendanceRate?: number;
}

export interface CollegeCampus {
  id: string;
  name: string;
  city: string;
  studentCount: number;
}

export interface CollegeWorkspace {
  id: string;
  name: string;
  code: string;
  subdomain: string;
  logo: string;
  university: string;
  type: 'Government' | 'Private' | 'Deemed' | 'Autonomous';
  principalName: string;
  registrarEmail: string;
  officePhone: string;
  city: string;
  state: string;
  country: string;
  campuses: CollegeCampus[];
  departments: string[];
  inviteCode: string;
  superAdminEmail: string;
  verified: boolean;
  createdAt: string;
}

export interface ClassSubject {
  id: string;
  code: string;
  name: string;
  teacherId: string;
  teacherName: string;
  department: string;
  className: string;
  totalClasses: number;
  conductedClasses: number;
  room: string;
  schedule: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  verificationMethod: VerificationMethod;
  location?: string;
  timestamp: string;
  remarks?: string;
}

export interface QrSession {
  id: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  className: string;
  token: string;
  code: string;
  expiresAt: number; // Unix timestamp ms
  active: boolean;
  geofenceRequired: boolean;
}

export interface GeofenceConfig {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  venueName: string;
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  className: string;
  subjectName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  submittedAt: string;
  documentName?: string;
  reviewerNotes?: string;
}

export interface TimetableSlot {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  time: string;
  subjectCode: string;
  subjectName: string;
  teacherName: string;
  room: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  type: 'alert' | 'info' | 'success' | 'warning';
  read: boolean;
}

export interface AiPredictionResult {
  riskLevel: RiskLevel;
  predictedRateNextMonth: number;
  classesToReach75: number;
  classesToReach85: number;
  summary: string;
  recommendations: string[];
  source?: string;
}

export interface AiClassSummaryResult {
  overallHealth: 'EXCELLENT' | 'NEEDS_ATTENTION' | 'CRITICAL';
  keyInsights: string[];
  actionPlan: string[];
  source?: string;
}
