import { User, ClassSubject, AttendanceRecord, LeaveRequest, TimetableSlot, GeofenceConfig, NotificationItem, CollegeWorkspace } from './types';

export const DEMO_COLLEGES: CollegeWorkspace[] = [
  {
    id: 'col_1',
    name: 'ABC Institute of Engineering & Technology',
    code: 'ABCEN',
    subdomain: 'abcengineering',
    logo: 'https://images.unsplash.com/photo-1562774053-701939374585?w=120&auto=format&fit=crop&q=80',
    university: 'State Technological University',
    type: 'Autonomous',
    principalName: 'Dr. Arthur Pendelton',
    registrarEmail: 'registrar@abcengineering.edu',
    officePhone: '+1 (555) 019-2831',
    city: 'San Jose',
    state: 'California',
    country: 'United States',
    campuses: [
      { id: 'cam_1', name: 'Main Innovation Campus', city: 'San Jose', studentCount: 3400 },
      { id: 'cam_2', name: 'North Tech Campus', city: 'Palo Alto', studentCount: 1800 }
    ],
    departments: ['Computer Science & Engineering', 'Electronics & Communication', 'Mechanical Engineering', 'Data Science & AI'],
    inviteCode: 'ABC-JOIN-2026',
    superAdminEmail: 'admin@abcengineering.edu',
    verified: true,
    createdAt: '2025-01-15'
  },
  {
    id: 'col_2',
    name: 'Stanford Technology & Sciences University',
    code: 'STFTECH',
    subdomain: 'stanfordtech',
    logo: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=120&auto=format&fit=crop&q=80',
    university: 'Stanford Global Network',
    type: 'Private',
    principalName: 'Prof. Marcus Vance',
    registrarEmail: 'registrar@stanfordtech.edu',
    officePhone: '+1 (555) 888-4321',
    city: 'Stanford',
    state: 'California',
    country: 'United States',
    campuses: [
      { id: 'cam_3', name: 'Palo Alto Central Hub', city: 'Stanford', studentCount: 5200 }
    ],
    departments: ['Computer Science', 'Bioengineering', 'Artificial Intelligence', 'Physics'],
    inviteCode: 'STF-VIP-991',
    superAdminEmail: 'superadmin@stanfordtech.edu',
    verified: true,
    createdAt: '2024-11-01'
  },
  {
    id: 'col_3',
    name: 'City Metropolitan Global College',
    code: 'CITYCOL',
    subdomain: 'citycollege',
    logo: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=120&auto=format&fit=crop&q=80',
    university: 'Metropolitan Higher Education Council',
    type: 'Government',
    principalName: 'Dr. Evelyn Reed',
    registrarEmail: 'office@citycollege.edu',
    officePhone: '+1 (555) 444-1234',
    city: 'New York',
    state: 'New York',
    country: 'United States',
    campuses: [
      { id: 'cam_4', name: 'Manhattan Core Campus', city: 'New York', studentCount: 8900 }
    ],
    departments: ['Information Technology', 'Civil Engineering', 'Electrical Engineering'],
    inviteCode: 'CITY-MEMBERS-2026',
    superAdminEmail: 'admin@citycollege.edu',
    verified: true,
    createdAt: '2025-03-10'
  }
];

export const DEFAULT_GEOFENCE: GeofenceConfig = {
  latitude: 37.774929,
  longitude: -122.419416,
  radiusMeters: 75,
  venueName: "Campus Technology Hall, Block 3 - Room 304"
};

export const DEMO_USERS: User[] = [
  {
    id: "usr_student_1",
    name: "Alex Vance",
    email: "alex.vance@university.edu",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    role: "student",
    studentId: "STU-2024-042",
    rollNo: "CS2024-042",
    classId: "cls_cs3a",
    className: "CS-3A (Computer Science)",
    department: "Computer Science & Engineering",
    phone: "+1 (555) 234-5678",
    parentPhone: "+1 (555) 987-6543",
    attendanceRate: 84.5
  },
  {
    id: "usr_student_2",
    name: "Maya Lin",
    email: "maya.lin@university.edu",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    role: "student",
    studentId: "STU-2024-019",
    rollNo: "CS2024-019",
    classId: "cls_cs3a",
    className: "CS-3A (Computer Science)",
    department: "Computer Science & Engineering",
    phone: "+1 (555) 345-6789",
    parentPhone: "+1 (555) 876-5432",
    attendanceRate: 68.2 // High Risk
  },
  {
    id: "usr_student_3",
    name: "David Chen",
    email: "david.chen@university.edu",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    role: "student",
    studentId: "STU-2024-055",
    rollNo: "CS2024-055",
    classId: "cls_cs3a",
    className: "CS-3A (Computer Science)",
    department: "Computer Science & Engineering",
    phone: "+1 (555) 456-7890",
    parentPhone: "+1 (555) 765-4321",
    attendanceRate: 92.0
  },
  {
    id: "usr_student_4",
    name: "Sophia Rodriguez",
    email: "sophia.r@university.edu",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    role: "student",
    studentId: "STU-2024-088",
    rollNo: "CS2024-088",
    classId: "cls_cs3a",
    className: "CS-3A (Computer Science)",
    department: "Computer Science & Engineering",
    phone: "+1 (555) 567-8901",
    parentPhone: "+1 (555) 654-3210",
    attendanceRate: 74.0 // Low Attendance Threshold
  },
  {
    id: "usr_teacher_1",
    name: "Dr. Robert Thorne",
    email: "robert.thorne@university.edu",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    role: "teacher",
    department: "Computer Science & Engineering",
    phone: "+1 (555) 111-2233"
  },
  {
    id: "usr_admin_1",
    name: "Prof. Sarah Jenkins",
    email: "sarah.jenkins@university.edu",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    role: "admin",
    department: "Academic Operations & Administration",
    phone: "+1 (555) 999-0000"
  },
  {
    id: "usr_parent_1",
    name: "David Vance",
    email: "david.vance@gmail.com",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    role: "parent",
    phone: "+1 (555) 987-6543"
  }
];

export const DEMO_SUBJECTS: ClassSubject[] = [
  {
    id: "sub_cs301",
    code: "CS301",
    name: "Data Structures & Algorithms",
    teacherId: "usr_teacher_1",
    teacherName: "Dr. Robert Thorne",
    department: "Computer Science & Engineering",
    className: "CS-3A",
    totalClasses: 40,
    conductedClasses: 32,
    room: "Hall 304",
    schedule: "Mon, Wed 09:00 - 10:30 AM"
  },
  {
    id: "sub_cs302",
    code: "CS302",
    name: "AI & Machine Learning",
    teacherId: "usr_teacher_1",
    teacherName: "Dr. Robert Thorne",
    department: "Computer Science & Engineering",
    className: "CS-3A",
    totalClasses: 36,
    conductedClasses: 28,
    room: "AI Lab 102",
    schedule: "Tue, Thu 11:00 AM - 12:30 PM"
  },
  {
    id: "sub_cs303",
    code: "CS303",
    name: "Full-Stack Web Architecture",
    teacherId: "usr_teacher_1",
    teacherName: "Prof. Alan Vance",
    department: "Computer Science & Engineering",
    className: "CS-3A",
    totalClasses: 30,
    conductedClasses: 24,
    room: "Software Lab B",
    schedule: "Mon, Fri 01:30 - 03:00 PM"
  },
  {
    id: "sub_cs304",
    code: "CS304",
    name: "Cybersecurity & Cryptography",
    teacherId: "usr_teacher_1",
    teacherName: "Dr. Elena Rostova",
    department: "Computer Science & Engineering",
    className: "CS-3A",
    totalClasses: 32,
    conductedClasses: 25,
    room: "Cyber Center 401",
    schedule: "Wed, Fri 10:30 AM - 12:00 PM"
  }
];

export const INITIAL_TIMETABLE: TimetableSlot[] = [
  { id: "tt_1", day: "Monday", time: "09:00 - 10:30 AM", subjectCode: "CS301", subjectName: "Data Structures & Algorithms", teacherName: "Dr. Robert Thorne", room: "Hall 304" },
  { id: "tt_2", day: "Monday", time: "11:00 AM - 12:30 PM", subjectCode: "CS302", subjectName: "AI & Machine Learning", teacherName: "Dr. Robert Thorne", room: "AI Lab 102" },
  { id: "tt_3", day: "Monday", time: "01:30 - 03:00 PM", subjectCode: "CS303", subjectName: "Full-Stack Web Architecture", teacherName: "Prof. Alan Vance", room: "Software Lab B" },

  { id: "tt_4", day: "Tuesday", time: "09:30 - 11:00 AM", subjectCode: "CS304", subjectName: "Cybersecurity & Cryptography", teacherName: "Dr. Elena Rostova", room: "Cyber Center 401" },
  { id: "tt_5", day: "Tuesday", time: "11:30 AM - 01:00 PM", subjectCode: "CS302", subjectName: "AI & Machine Learning", teacherName: "Dr. Robert Thorne", room: "AI Lab 102" },

  { id: "tt_6", day: "Wednesday", time: "09:00 - 10:30 AM", subjectCode: "CS301", subjectName: "Data Structures & Algorithms", teacherName: "Dr. Robert Thorne", room: "Hall 304" },
  { id: "tt_7", day: "Wednesday", time: "10:30 AM - 12:00 PM", subjectCode: "CS304", subjectName: "Cybersecurity & Cryptography", teacherName: "Dr. Elena Rostova", room: "Cyber Center 401" },

  { id: "tt_8", day: "Thursday", time: "11:00 AM - 12:30 PM", subjectCode: "CS302", subjectName: "AI & Machine Learning", teacherName: "Dr. Robert Thorne", room: "AI Lab 102" },
  { id: "tt_9", day: "Thursday", time: "02:00 - 03:30 PM", subjectCode: "CS303", subjectName: "Full-Stack Web Architecture", teacherName: "Prof. Alan Vance", room: "Software Lab B" },

  { id: "tt_10", day: "Friday", time: "10:30 AM - 12:00 PM", subjectCode: "CS304", subjectName: "Cybersecurity & Cryptography", teacherName: "Dr. Elena Rostova", room: "Cyber Center 401" },
  { id: "tt_11", day: "Friday", time: "01:30 - 03:00 PM", subjectCode: "CS303", subjectName: "Full-Stack Web Architecture", teacherName: "Prof. Alan Vance", room: "Software Lab B" }
];

export const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: "leave_101",
    studentId: "usr_student_1",
    studentName: "Alex Vance",
    rollNo: "CS2024-042",
    className: "CS-3A",
    subjectName: "All Subjects",
    startDate: "2026-07-22",
    endDate: "2026-07-24",
    reason: "Inter-University Hackathon Championship Representation",
    status: "APPROVED",
    submittedAt: "2026-07-20 09:30 AM",
    documentName: "hackathon_invite_letter.pdf",
    reviewerNotes: "Approved. Granted duty leave status."
  },
  {
    id: "leave_102",
    studentId: "usr_student_2",
    studentName: "Maya Lin",
    rollNo: "CS2024-019",
    className: "CS-3A",
    subjectName: "AI & Machine Learning",
    startDate: "2026-07-28",
    endDate: "2026-07-29",
    reason: "Acute Viral Fever - Physician prescribed rest",
    status: "PENDING",
    submittedAt: "2026-07-27 14:15 PM",
    documentName: "medical_certificate.pdf"
  },
  {
    id: "leave_103",
    studentId: "usr_student_4",
    studentName: "Sophia Rodriguez",
    rollNo: "CS2024-088",
    className: "CS-3A",
    subjectName: "Cybersecurity & Cryptography",
    startDate: "2026-07-15",
    endDate: "2026-07-15",
    reason: "Family Emergency Travel",
    status: "REJECTED",
    submittedAt: "2026-07-14 18:00 PM",
    reviewerNotes: "Notice submitted post-deadline without supporting proof."
  }
];

// Helper to generate 365 days (12 months) of attendance logs
export function generatePastAttendanceLogs(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const students = [
    { id: "usr_student_1", name: "Alex Vance", rollNo: "CS2024-042" },
    { id: "usr_student_2", name: "Maya Lin", rollNo: "CS2024-019" },
    { id: "usr_student_3", name: "David Chen", rollNo: "CS2024-055" },
    { id: "usr_student_4", name: "Sophia Rodriguez", rollNo: "CS2024-088" }
  ];

  const subjects = DEMO_SUBJECTS;
  const methods = ["QR", "GPS", "FACE", "MANUAL"] as const;

  // Generate for past 365 days
  const today = new Date();
  let count = 0;

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    // skip weekends
    if (d.getDay() === 0 || d.getDay() === 6) continue;

    const dateStr = d.toISOString().split('T')[0];

    students.forEach((student, sIdx) => {
      // Pick 2 subjects per day
      const sub1 = subjects[sIdx % subjects.length];
      const sub2 = subjects[(sIdx + 1) % subjects.length];

      [sub1, sub2].forEach((sub, subIdx) => {
        count++;
        // Determine realistic status based on student attendance tendencies
        let status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" = "PRESENT";
        const rand = Math.random();

        if (student.name === "Maya Lin") {
          // lower rate
          if (rand < 0.35) status = "ABSENT";
          else if (rand < 0.45) status = "LATE";
        } else if (student.name === "Sophia Rodriguez") {
          if (rand < 0.25) status = "ABSENT";
          else if (rand < 0.35) status = "LATE";
        } else if (student.name === "Alex Vance") {
          if (rand < 0.12) status = "ABSENT";
          else if (rand < 0.18) status = "LATE";
        } else {
          if (rand < 0.05) status = "ABSENT";
        }

        const method = methods[count % methods.length];
        const timeStr = `${9 + subIdx * 2}:${(count * 7) % 60 < 10 ? '0' : ''}${(count * 7) % 60} AM`;

        records.push({
          id: `rec_${count}`,
          studentId: student.id,
          studentName: student.name,
          rollNo: student.rollNo,
          classId: "cls_cs3a",
          className: "CS-3A",
          subjectId: sub.id,
          subjectName: sub.name,
          date: dateStr,
          status,
          verificationMethod: method,
          location: method === "GPS" ? "Tech Building - Room 304 (Verified)" : undefined,
          timestamp: `${dateStr} ${timeStr}`
        });
      });
    });
  }

  return records;
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif_1",
    title: "Low Attendance Risk Flag",
    message: "AI system detected attendance in CS302 (AI & ML) dropped to 74%. Attend next class to stay above requirement.",
    date: "10 mins ago",
    type: "warning",
    read: false
  },
  {
    id: "notif_2",
    title: "Duty Leave Approved",
    message: "Your Hackathon leave request (July 22-24) was officially approved by Dr. Robert Thorne.",
    date: "2 hours ago",
    type: "success",
    read: false
  },
  {
    id: "notif_3",
    title: "Live QR Session Started",
    message: "Dr. Robert Thorne launched dynamic QR attendance for CS301 Data Structures.",
    date: "Yesterday",
    type: "info",
    read: true
  }
];
