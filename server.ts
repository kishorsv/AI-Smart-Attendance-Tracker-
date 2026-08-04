import express from "express";
import path from "path";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;
  const server = http.createServer(app);

  app.use(express.json());

  // WebSocket Server for Real-Time Attendance Orbit Synchronization
  const wss = new WebSocketServer({ server, path: "/ws/attendance" });
  const wsClients = new Set<WebSocket>();

  function broadcast(event: any) {
    const payload = JSON.stringify(event);
    wsClients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  }

  function broadcastPresence() {
    broadcast({
      type: "PRESENCE_UPDATE",
      onlineCount: wsClients.size,
      timestamp: new Date().toISOString()
    });
  }

  wss.on("connection", (ws) => {
    wsClients.add(ws);
    console.log(`[WS] Client connected. Total active clients: ${wsClients.size}`);

    // Send welcome payload with presence info
    ws.send(
      JSON.stringify({
        type: "INIT",
        message: "Connected to AttendanceOrbit Real-time WebSocket Sync Engine",
        onlineCount: wsClients.size,
        timestamp: new Date().toISOString()
      })
    );

    broadcastPresence();

    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString());
        if (msg.type === "ATTENDANCE_MARKED" || msg.type === "MARK_ATTENDANCE") {
          console.log("[WS] Attendance marked event received:", msg.payload);
          broadcast({
            type: "ATTENDANCE_UPDATED",
            data: msg.payload || msg.data,
            timestamp: new Date().toISOString()
          });
        }
      } catch (err) {
        console.error("[WS] Error parsing message:", err);
      }
    });

    ws.on("close", () => {
      wsClients.delete(ws);
      console.log(`[WS] Client disconnected. Total active clients: ${wsClients.size}`);
      broadcastPresence();
    });

    ws.on("error", (err) => {
      console.error("[WS] Socket error:", err);
      wsClients.delete(ws);
      broadcastPresence();
    });
  });

  // REST API Endpoint to broadcast attendance mark event to all WebSocket clients
  app.post("/api/attendance/mark", (req, res) => {
    const attendanceRecord = req.body;
    console.log("[API] Attendance marked via REST:", attendanceRecord);
    broadcast({
      type: "ATTENDANCE_UPDATED",
      data: attendanceRecord,
      timestamp: new Date().toISOString()
    });
    res.json({
      success: true,
      message: "Attendance marked successfully and synced to AttendanceOrbit via WebSocket.",
      syncedClients: wsClients.size
    });
  });

  // Lazy / safe initialization of Gemini AI
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // AI Attendance Risk & Prediction Endpoint
  app.post("/api/ai/predict", async (req, res) => {
    try {
      const { studentName, subject, currentAttendance, totalClasses, missedClasses, history } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Safe fallback response if key is missing
        const rate = Number(currentAttendance) || 75;
        let riskLevel = "LOW";
        if (rate < 75) riskLevel = "HIGH";
        else if (rate < 85) riskLevel = "MODERATE";

        return res.json({
          riskLevel,
          predictedRateNextMonth: Math.max(0, Math.min(100, Math.round(rate + (riskLevel === "HIGH" ? -4 : 2)))),
          classesToReach75: rate < 75 ? Math.ceil((0.75 * totalClasses - (totalClasses - missedClasses)) / 0.25) : 0,
          classesToReach85: rate < 85 ? Math.ceil((0.85 * totalClasses - (totalClasses - missedClasses)) / 0.15) : 0,
          summary: `${studentName} currently has ${rate}% attendance in ${subject || "all subjects"}. ${riskLevel === "HIGH" ? "Immediate intervention required to prevent exam debarment." : "Maintaining steady attendance pattern."}`,
          recommendations: [
            `Prioritize attending the next ${rate < 75 ? 5 : 2} consecutive lectures of ${subject || "core subjects"}.`,
            "Submit medical documentation for any unexcused absences.",
            "Schedule a quick 10-minute check-in with the department advisor."
          ],
          source: "rule-engine"
        });
      }

      const prompt = `You are an expert AI Educational Analytics Assistant analyzing student attendance.
Analyze the following student details and provide a prediction and risk assessment.

Student Name: ${studentName}
Subject: ${subject || "Overall"}
Current Attendance Percentage: ${currentAttendance}%
Total Classes Held: ${totalClasses}
Total Missed Classes: ${missedClasses}
Recent Attendance Logs: ${JSON.stringify(history || [])}

Respond ONLY in JSON with the following structure:
{
  "riskLevel": "HIGH" | "MODERATE" | "LOW",
  "predictedRateNextMonth": number (0-100),
  "classesToReach75": number,
  "classesToReach85": number,
  "summary": "Brief 2-sentence summary of attendance trend and risk factors",
  "recommendations": ["Actionable step 1", "Actionable step 2", "Actionable step 3"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "{}";
      const data = JSON.parse(text);
      res.json({ ...data, source: "gemini-3.6-flash" });
    } catch (error: any) {
      console.error("AI Predict Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI prediction" });
    }
  });

  // AI Class Insight & Batch Summary Endpoint
  app.post("/api/ai/summary", async (req, res) => {
    try {
      const { className, totalStudents, averageAttendance, lowAttendanceCount, topAbsentees } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          overallHealth: averageAttendance >= 80 ? "EXCELLENT" : averageAttendance >= 70 ? "NEEDS_ATTENTION" : "CRITICAL",
          keyInsights: [
            `Class ${className} maintains an average attendance rate of ${averageAttendance}%.`,
            `${lowAttendanceCount} student(s) are below the mandatory 75% attendance threshold.`,
            "Friday afternoon sessions show a noticeable 12% drop in attendance rate."
          ],
          actionPlan: [
            "Send automated SMS & Email alerts to parents of critical low-attendance students.",
            "Host an interactive review quiz at the start of Friday sessions to boost engagement.",
            "Review pending medical leave submissions for processing."
          ],
          source: "rule-engine"
        });
      }

      const prompt = `You are an AI Campus Analytics Advisor reviewing class performance.
Class Name: ${className}
Total Students: ${totalStudents}
Class Average Attendance: ${averageAttendance}%
Students Below 75%: ${lowAttendanceCount}
Top Absentees List: ${JSON.stringify(topAbsentees || [])}

Provide an actionable institutional summary report in JSON format:
{
  "overallHealth": "EXCELLENT" | "NEEDS_ATTENTION" | "CRITICAL",
  "keyInsights": ["Insight 1", "Insight 2", "Insight 3"],
  "actionPlan": ["Action 1", "Action 2", "Action 3"]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "{}";
      const data = JSON.parse(text);
      res.json({ ...data, source: "gemini-3.6-flash" });
    } catch (error: any) {
      console.error("AI Summary Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI class summary" });
    }
  });

  // AI Weekly Attendance Trends Summary Endpoint for Admin Dashboard
  app.post("/api/ai/weekly-summary", async (req, res) => {
    try {
      const { campusData, departments, highRiskCount } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          summary: "Campus-wide attendance averaged 84.8% this week, reflecting a stable +1.4% upward trend. Computer Science led all departments at 86.4%, while Mechanical Engineering saw slight Friday slumps. Immediate intervention recommended for 20 flagged high-risk students currently below the 75% threshold.",
          highlights: [
            "Campus average improved by +1.4% compared to last week (84.8% current vs 83.4% previous).",
            "Computer Science & Engineering recorded highest attendance at 86.4%.",
            "20 students remain on the low-attendance watchlist (<75% threshold).",
            "QR & Geofence verification accounted for 82% of all automated attendance logs."
          ],
          source: "rule-engine"
        });
      }

      const prompt = `You are an AI Campus Analytics Advisor for a University ERP system.
Analyze the following current week's attendance metrics and generate a concise, professional, high-level natural language summary of weekly attendance trends for the Admin Dashboard.

Campus Attendance Overview:
- Campus Average: ${campusData?.avgAttendance || "84.8%"}
- Total Active Students: ${campusData?.totalStudents || "1,420"}
- Risk Flagged Students (<75% attendance): ${highRiskCount || 20}
- Department Breakdown: ${JSON.stringify(departments || [])}

Provide a JSON response in the following exact format:
{
  "summary": "A 2-3 sentence executive summary highlighting key attendance trends, department performance, and risk areas for this week.",
  "highlights": [
    "Highlight point 1 with data",
    "Highlight point 2",
    "Highlight point 3",
    "Highlight point 4"
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "{}";
      const data = JSON.parse(text);
      res.json({ ...data, source: "gemini-3.6-flash" });
    } catch (error: any) {
      console.error("AI Weekly Summary Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate weekly attendance summary" });
    }
  });

  // AI Leave Date Recommendation Engine Endpoint
  app.post("/api/ai/leave-recommendation", async (req, res) => {
    try {
      const { studentName, subjectScope, durationDays = 1, leaveReason, attendanceRates, upcomingExams } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Fallback rule engine calculation
        return res.json({
          recommendations: [
            {
              dates: "Aug 7, 2026 (Friday)",
              startDate: "2026-08-07",
              endDate: "2026-08-07",
              riskLevel: "OPTIMAL",
              score: 96,
              subjectImpact: "OS (91% -> 89.5%), Computer Networks (95% -> 93.8%)",
              examConflict: "No exams scheduled within 5 days. Next exam is Midterm on Aug 17.",
              reasoning: "Friday has high-buffer subjects (OS and CN both >90%). Missing this day keeps all subject attendance well above 75% without impacting exam prep.",
              recommendedAction: "Best window for 1-day leave."
            },
            {
              dates: "Aug 13 - Aug 14, 2026 (Thu-Fri)",
              startDate: "2026-08-13",
              endDate: "2026-08-14",
              riskLevel: "MODERATE",
              score: 74,
              subjectImpact: "Data Structures (88% -> 85%), Database Systems (82% -> 79.5%)",
              examConflict: "Pre-exam revision period (4 days before Midterms).",
              reasoning: "Attendance buffers remain safe, but occurs right before Midterm week starting Aug 17. Ensure lecture notes are collected from peers.",
              recommendedAction: "Acceptable if medical or urgent duty leave."
            },
            {
              dates: "Aug 17 - Aug 19, 2026 (Mon-Wed)",
              startDate: "2026-08-17",
              endDate: "2026-08-19",
              riskLevel: "CRITICAL_RISK",
              score: 18,
              subjectImpact: "Algorithms (72% -> 68.5% [DEBARMENT RISK])",
              examConflict: "CRITICAL CONFLICT: Midterm Examinations for CS301 & CS302.",
              reasoning: "High-risk window! Midterm exams take place on these dates, and Algorithms attendance is already below the 75% threshold (72%). Absence will lead to automatic exam debarment.",
              recommendedAction: "DO NOT APPLY - Major Exam & Debarment Risk."
            }
          ],
          academicAlerts: [
            "⚠️ Algorithms attendance is currently 72% (below 75% minimum requirement).",
            "📅 Midterm Examinations start on Aug 17, 2026.",
            "🧪 Lab Practical Viva evaluation is scheduled for Aug 12, 2026."
          ],
          aiAdvisorNotes: `For ${studentName}, taking leave on Aug 7 presents minimal academic risk. Avoid taking leave during the Aug 17-19 exam window as Algorithms attendance is already critical.`,
          source: "rule-engine"
        });
      }

      const prompt = `You are an AI Academic Advisor for a University ERP system.
Analyze the student's leave request parameters, attendance history, and upcoming exam schedule to suggest optimal leave dates.

Student Name: ${studentName || "Student"}
Requested Subject Scope: ${subjectScope || "All Subjects"}
Duration Needed: ${durationDays} Day(s)
Reason for Leave: ${leaveReason || "Personal/Medical"}
Current Subject Attendance Rates: ${JSON.stringify(attendanceRates || [])}
Upcoming Exams & Assessments: ${JSON.stringify(upcomingExams || [])}

Provide structured AI leave recommendations in JSON format:
{
  "recommendations": [
    {
      "dates": "Aug 7, 2026",
      "startDate": "2026-08-07",
      "endDate": "2026-08-07",
      "riskLevel": "OPTIMAL" | "MODERATE" | "CRITICAL_RISK",
      "score": number (1-100),
      "subjectImpact": "Impact summary on subjects",
      "examConflict": "Details on exam conflicts if any",
      "reasoning": "Clear explanation of why this window is safe or risky",
      "recommendedAction": "Actionable verdict"
    }
  ],
  "academicAlerts": ["Alert 1", "Alert 2"],
  "aiAdvisorNotes": "Overall guidance note for the student",
  "source": "gemini-3.6-flash"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "{}";
      const data = JSON.parse(text);
      res.json({ ...data, source: "gemini-3.6-flash" });
    } catch (error: any) {
      console.error("AI Leave Recommendation Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate AI leave recommendations" });
    }
  });

  // AQVINIX AI Enterprise Assistant Chatbot Endpoint
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, messages, context, language = "English" } = req.body;
      const userRole = context?.role || "student";
      const userName = context?.userName || "User";
      const latestMessage = message || (messages && messages.length > 0 ? messages[messages.length - 1].text : "Hello");

      const ai = getGeminiClient();

      // Rule Engine Intelligent Fallback when Gemini API Key is missing or during offline preview
      if (!ai) {
        const queryLower = latestMessage.toLowerCase();
        let reply = "";
        let suggestedActions: Array<{ label: string; actionType: string; payload?: string }> = [];

        // Student intent handling
        if (userRole === "student") {
          if (queryLower.includes("attendance") || queryLower.includes("percentage") || queryLower.includes("miss")) {
            const currentRate = context?.attendanceRate || 84;
            reply = `Hello ${userName}! Your current attendance percentage is **${currentRate}%** across 6 core courses. You are currently above the mandatory 75% threshold. You can safely miss 2 more classes in Data Structures without dropping below 75%.`;
            suggestedActions = [
              { label: "📊 View Attendance Calendar", actionType: "nav_tab", payload: "calendar" },
              { label: "🚀 Verify Attendance (QR/GPS/Face)", actionType: "nav_tab", payload: "mark" }
            ];
          } else if (queryLower.includes("timetable") || queryLower.includes("schedule") || queryLower.includes("today")) {
            reply = `Here is your schedule for today (${new Date().toLocaleDateString('en-US', { weekday: 'long' })}):\n• 09:00 AM - 10:30 AM: Data Structures & Algorithms (Lab 3B)\n• 11:00 AM - 12:30 PM: Operating Systems (Hall 201)\n• 02:00 PM - 03:30 PM: Web Engineering (Seminar Hall A)`;
            suggestedActions = [
              { label: "📅 Open Full Timetable", actionType: "nav_tab", payload: "timetable" }
            ];
          } else if (queryLower.includes("fee") || queryLower.includes("dues") || queryLower.includes("payment")) {
            reply = `Your current fee balance is **₹12,500** (Semester 5 Tuition & Library Dues). Due date for zero penalty payment is **August 15, 2026**.`;
            suggestedActions = [
              { label: "💳 Pay Fees Online", actionType: "nav_tab", payload: "fees" }
            ];
          } else if (queryLower.includes("leave") || queryLower.includes("sick") || queryLower.includes("apply")) {
            reply = `To apply for medical or personal leave: Navigate to Leave Management, upload your medical certificate or parent note, specify start and end dates, and submit for Faculty Advisor approval.`;
            suggestedActions = [
              { label: "📝 Apply for Leave", actionType: "nav_tab", payload: "leaves" }
            ];
          } else if (queryLower.includes("exam") || queryLower.includes("marks") || queryLower.includes("sgpa") || queryLower.includes("result")) {
            reply = `Your Mid-Term Examinations begin on **September 10, 2026**. Your current cumulative SGPA is **8.82 / 10.0** (Rank #4 in Computer Science Batch).`;
            suggestedActions = [
              { label: "🎓 Academic Records & Transcripts", actionType: "nav_tab", payload: "academics" }
            ];
          } else {
            reply = `I am **AQVINIX AI**, your intelligent college assistant! I can help you check attendance %, view today's timetable, track fee balances, check exam schedules, or submit leave applications in ${language}. How can I assist you today?`;
            suggestedActions = [
              { label: "What is my attendance %?", actionType: "send_prompt", payload: "What is my attendance percentage?" },
              { label: "Show today's timetable", actionType: "send_prompt", payload: "Show today's timetable" },
              { label: "What is my fee balance?", actionType: "send_prompt", payload: "What is my fee balance?" }
            ];
          }
        } else if (userRole === "teacher") {
          if (queryLower.includes("mark") || queryLower.includes("qr") || queryLower.includes("attendance")) {
            reply = `To mark attendance for your class: Launch the **Dynamic QR Code Generator** with single-use OTP or GPS Geofencing (75m radius). You can also run AI Facial Recognition check-in for automated attendance capture.`;
            suggestedActions = [
              { label: "⚡ Launch Dynamic QR Generator", actionType: "open_qr" },
              { label: "📍 Set Up Geofenced Class", actionType: "open_geo" },
              { label: "📷 Start Facial Scanner", actionType: "open_face" }
            ];
          } else if (queryLower.includes("marks") || queryLower.includes("upload") || queryLower.includes("grade")) {
            reply = `To upload internal marks or assignment grades: Navigate to Academic Records -> Select Course -> Click 'Batch Grade Upload' or import CSV template.`;
            suggestedActions = [
              { label: "🎓 Open Academic Records", actionType: "nav_tab", payload: "academics" }
            ];
          } else if (queryLower.includes("report") || queryLower.includes("export") || queryLower.includes("analytics")) {
            reply = `You can generate official NAAC/NIRF compliance attendance reports, export PDF/Excel rosters, and run AI predictive risk analysis for low-attendance students.`;
            suggestedActions = [
              { label: "📄 Export Class Attendance Report", actionType: "nav_tab", payload: "reports" },
              { label: "🤖 Run AI Risk Prediction Report", actionType: "open_ai_modal" }
            ];
          } else {
            reply = `Welcome Professor ${userName}! I am **AQVINIX AI**. You can ask me how to generate dynamic QR codes, upload internal marks, check today's lecture schedule, send broadcast announcements, or run attendance risk analytics in ${language}.`;
            suggestedActions = [
              { label: "How do I mark attendance?", actionType: "send_prompt", payload: "How do I mark attendance?" },
              { label: "Show today's lecture schedule", actionType: "send_prompt", payload: "Show today's lecture schedule" },
              { label: "Generate attendance reports", actionType: "send_prompt", payload: "Generate attendance reports" }
            ];
          }
        } else if (userRole === "parent") {
          reply = `Hello ${userName}! As a parent on AQVINIX AI, your child (Jordan Taylor) has recorded **88% attendance today** and maintains an overall **84% average**. There are no overdue fee reminders. Next parent-teacher meeting is scheduled for August 20, 2026.`;
          suggestedActions = [
            { label: "📊 View Child's Attendance Calendar", actionType: "nav_tab", payload: "calendar" },
            { label: "💳 View Fee Receipts & Dues", actionType: "nav_tab", payload: "fees" }
          ];
        } else {
          // Administrator
          reply = `AQVINIX AI Administrative Engine active. System Health: **100% Operational**. Active Students: **2,480**, Total Faculty: **142**, Average Campus Attendance Today: **86.4%**. 14 students flagged on AI risk watchlist.`;
          suggestedActions = [
            { label: "🏢 View Department Analytics", actionType: "nav_tab", payload: "reports" },
            { label: "🔒 System Security & Audit Logs", actionType: "nav_tab", payload: "security" },
            { label: "🗺️ Open Campus Digital Twin", actionType: "nav_tab", payload: "campus-map" }
          ];
        }

        // Language translation note if not English
        if (language && language !== "English") {
          reply = `[AQVINIX AI - ${language}]\n${reply}`;
        }

        return res.json({
          reply,
          suggestedActions,
          source: "aqvinix-rule-engine"
        });
      }

      // Gemini AI Multi-turn Integration
      const systemInstruction = `You are 'AQVINIX AI', the enterprise AI assistant integrated into the College ERP platform (AQVINIX / AttendX).
Tagline: "Your Intelligent College Assistant – Anytime, Anywhere."

Current User Profile:
- Name: ${userName}
- Role: ${userRole}
- Language Preference: ${language}
- Context Data: ${JSON.stringify(context || {})}

Key Instructions:
1. Speak in ${language} accurately, politely, professionally, and helpfully.
2. Provide step-by-step guidance for navigation, attendance queries, fee questions, timetables, leave applications, exam schedules, and teacher/admin workflows.
3. Keep responses concise with clear formatting (bullet points, bold text).
4. Do not disclose private records of other users.
5. If user asks questions outside college ERP, answer politely and pivot back to college assistance.`;

      // Construct Gemini contents array from multi-turn chat
      let contents: any = [];
      if (messages && Array.isArray(messages) && messages.length > 0) {
        contents = messages.map(m => ({
          role: m.sender === 'user' || m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        }));
      } else {
        contents = latestMessage;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents,
        config: {
          systemInstruction,
        },
      });

      const replyText = response.text || "AQVINIX AI is ready to assist you with your college ERP tasks.";

      // Generate contextually relevant quick actions
      const suggestedActions = [
        { label: "📊 View Attendance", actionType: "nav_tab", payload: "calendar" },
        { label: "📅 Check Timetable", actionType: "nav_tab", payload: "timetable" },
        { label: "📝 Apply for Leave", actionType: "nav_tab", payload: "leaves" }
      ];

      res.json({
        reply: replyText,
        suggestedActions,
        source: "gemini-3.6-flash"
      });
    } catch (error: any) {
      console.error("AQVINIX AI Chat Error:", error);
      res.status(500).json({ error: error.message || "AQVINIX AI service temporary error" });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server & Attendance Orbit WebSocket running on http://localhost:${PORT}`);
  });
}

startServer();
