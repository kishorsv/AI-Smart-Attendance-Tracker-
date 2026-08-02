import { AttendanceRecord } from './types';

export interface WsSyncMessage {
  type: 'INIT' | 'PRESENCE_UPDATE' | 'ATTENDANCE_UPDATED';
  message?: string;
  onlineCount?: number;
  data?: Partial<AttendanceRecord> & {
    studentName?: string;
    studentId?: string;
    subjectCode?: string;
    subjectName?: string;
    verificationMethod?: string;
    timestamp?: string;
    newRate?: number;
  };
  timestamp?: string;
}

type WsCallback = (msg: WsSyncMessage) => void;

let socket: WebSocket | null = null;
const subscribers = new Set<WsCallback>();
let reconnectTimer: NodeJS.Timeout | null = null;

function getWebSocketUrl(): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = window.location.host;
  return `${protocol}//${host}/ws/attendance`;
}

export function initWebSocketConnection(): WebSocket | null {
  if (typeof window === 'undefined') return null;

  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    return socket;
  }

  try {
    const url = getWebSocketUrl();
    console.log('[AttendanceWS] Connecting to WebSocket:', url);
    socket = new WebSocket(url);

    socket.onopen = () => {
      console.log('[AttendanceWS] WebSocket connection established.');
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    socket.onmessage = (event) => {
      try {
        const data: WsSyncMessage = JSON.parse(event.data);
        subscribers.forEach((cb) => cb(data));
      } catch (err) {
        console.error('[AttendanceWS] Failed to parse incoming WebSocket message:', err);
      }
    };

    socket.onclose = () => {
      console.log('[AttendanceWS] WebSocket closed. Scheduling reconnection...');
      socket = null;
      // Auto-reconnect after 3 seconds
      if (!reconnectTimer) {
        reconnectTimer = setTimeout(() => {
          initWebSocketConnection();
        }, 3000);
      }
    };

    socket.onerror = (err) => {
      console.warn('[AttendanceWS] WebSocket encountered an error:', err);
    };

    return socket;
  } catch (err) {
    console.error('[AttendanceWS] Could not initialize WebSocket:', err);
    return null;
  }
}

export function subscribeAttendanceSync(callback: WsCallback): () => void {
  subscribers.add(callback);

  // Ensure connection is active
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    initWebSocketConnection();
  }

  return () => {
    subscribers.delete(callback);
  };
}

export async function broadcastAttendanceEvent(record: Partial<AttendanceRecord>): Promise<void> {
  const payload = {
    type: 'ATTENDANCE_MARKED',
    payload: {
      ...record,
      timestamp: record.timestamp || new Date().toISOString()
    }
  };

  // 1. Send via active WebSocket if connected
  if (socket && socket.readyState === WebSocket.OPEN) {
    try {
      socket.send(JSON.stringify(payload));
      console.log('[AttendanceWS] Emitted ATTENDANCE_MARKED via WebSocket');
    } catch (e) {
      console.warn('[AttendanceWS] WebSocket send failed, falling back to HTTP broadcast', e);
    }
  }

  // 2. Dual-channel REST API fallback trigger to ensure multi-client broadcast
  try {
    await fetch('/api/attendance/mark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record)
    });
  } catch (err) {
    console.warn('[AttendanceWS] HTTP broadcast fallback error:', err);
  }
}
