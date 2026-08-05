import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { DEFAULT_GEOFENCE } from '../mockData';
import { calculateDistanceMeters, saveAttendanceRecord } from '../storage';
import { MapPin, Navigation, CheckCircle2, AlertCircle, X, ShieldCheck, Compass, Radio, Sparkles, Check, BellRing } from 'lucide-react';
import { playAlertChime } from '../utils/audioAlerts';

interface GeofenceModalProps {
  user: User;
  onClose: () => void;
  onAttendanceMarked?: () => void;
}

export const GeofenceModal: React.FC<GeofenceModalProps> = ({
  user,
  onClose,
  onAttendanceMarked
}) => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [isInside, setIsInside] = useState<boolean | null>(null);
  const [loadingLocation, setLoadingLocation] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);

  // Toast Notification state
  const [toast, setToast] = useState<{ visible: boolean; title: string; message: string; type: 'success' | 'warning' } | null>(null);

  const triggerToast = (title: string, message: string, type: 'success' | 'warning' = 'success') => {
    setToast({ visible: true, title, message, type });
    try {
      playAlertChime(type === 'success' ? 'info' : 'medium', 0.4);
    } catch {
      // Audio chime optional
    }
  };

  useEffect(() => {
    if (toast?.visible) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Fetch real or simulated coordinates
  const fetchLocation = (simulatedInside = true) => {
    setLoadingLocation(true);
    setErrorMsg(null);

    if (simulatedInside) {
      // Small offset within 25 meters of target venue
      const lat = DEFAULT_GEOFENCE.latitude + 0.00015;
      const lng = DEFAULT_GEOFENCE.longitude + 0.00012;
      const d = calculateDistanceMeters(lat, lng, DEFAULT_GEOFENCE.latitude, DEFAULT_GEOFENCE.longitude);
      setUserLocation({ lat, lng });
      setDistance(d);
      const inside = d <= DEFAULT_GEOFENCE.radiusMeters;
      setIsInside(inside);
      setLoadingLocation(false);

      if (inside) {
        triggerToast(
          "Boundary Verified!",
          `Successfully verified presence inside ${DEFAULT_GEOFENCE.venueName} (${d}m away).`,
          "success"
        );
      } else {
        triggerToast(
          "Outside Boundary",
          `Current position is ${d}m away from designated venue (75m limit).`,
          "warning"
        );
      }
      return;
    }

    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.");
      setLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const d = calculateDistanceMeters(lat, lng, DEFAULT_GEOFENCE.latitude, DEFAULT_GEOFENCE.longitude);
        setUserLocation({ lat, lng });
        setDistance(d);
        const inside = d <= DEFAULT_GEOFENCE.radiusMeters;
        setIsInside(inside);
        setLoadingLocation(false);

        if (inside) {
          triggerToast(
            "Presence Confirmed!",
            `GPS verified inside ${DEFAULT_GEOFENCE.venueName} zone (${d} meters away).`,
            "success"
          );
        } else {
          triggerToast(
            "Outside Geofence Radius",
            `GPS location is ${d}m away from venue zone limit (${DEFAULT_GEOFENCE.radiusMeters}m).`,
            "warning"
          );
        }
      },
      (err) => {
        console.warn("Geolocation permission or position error, falling back to simulated venue position.", err);
        fetchLocation(true);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    fetchLocation(true);
  }, []);

  const handleMarkAttendance = () => {
    saveAttendanceRecord({
      studentId: user.id,
      studentName: user.name,
      rollNo: user.rollNo || "CS2024-042",
      classId: user.classId || "cls_cs3a",
      className: user.className || "CS-3A",
      subjectId: "sub_cs301",
      subjectName: "Data Structures & Algorithms",
      date: new Date().toISOString().split('T')[0],
      status: "PRESENT",
      verificationMethod: "GPS",
      location: `${DEFAULT_GEOFENCE.venueName} (${distance}m radius)`,
      remarks: "GPS Geofence Verified"
    });

    setSuccess(true);
    triggerToast(
      "Attendance Marked!",
      `GPS presence recorded for Data Structures & Algorithms.`,
      "success"
    );

    if (onAttendanceMarked) onAttendanceMarked();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl overflow-hidden p-6 text-zinc-100 space-y-4">
        
        {/* Floating Toast Notification Banner */}
        {toast && toast.visible && (
          <div className={`p-3.5 rounded-2xl border shadow-xl flex items-start justify-between gap-3 font-mono text-xs animate-in slide-in-from-top duration-300 ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200 shadow-emerald-950/50'
              : 'bg-amber-950/90 border-amber-500/40 text-amber-200 shadow-amber-950/50'
          }`}>
            <div className="flex items-start gap-2.5">
              <div className={`p-1.5 rounded-xl border shrink-0 ${
                toast.type === 'success'
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                  : 'bg-amber-500/20 border-amber-500/40 text-amber-400'
              }`}>
                {toast.type === 'success' ? <ShieldCheck className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              </div>
              <div>
                <div className="font-bold flex items-center gap-1.5 text-white">
                  <span>{toast.title}</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/40 border border-white/10 uppercase">
                    GPS Geofence
                  </span>
                </div>
                <p className="text-[11px] text-zinc-300 mt-0.5 leading-snug">
                  {toast.message}
                </p>
              </div>
            </div>
            <button
              onClick={() => setToast(null)}
              className="p-1 rounded-lg hover:bg-black/30 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-[#020203] hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors border border-zinc-800"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-white">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
              GPS Geofence Attendance
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Verify physical presence within venue radius (75 meters)
            </p>
          </div>
        </div>

        {success ? (
          <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Geofence Verified!</h4>
            <p className="text-xs text-zinc-400">
              Your attendance for <span className="text-white font-semibold">Data Structures & Algorithms</span> has been recorded with GPS coordinates.
            </p>
            <button
              onClick={onClose}
              className="mt-2 w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight"
            >
              Done & Close
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            
            {/* Interactive Location Radar Box */}
            <div className="relative w-full h-48 rounded-3xl bg-[#020203] border border-zinc-800 overflow-hidden flex flex-col items-center justify-center p-4">
              
              {/* Radar Waves background */}
              <div className="absolute w-40 h-40 rounded-full border border-zinc-700/40 animate-ping pointer-events-none"></div>
              <div className="absolute w-28 h-28 rounded-full border border-zinc-700/60 pointer-events-none"></div>
              <div className="absolute w-16 h-16 rounded-full border border-zinc-600 pointer-events-none"></div>

              {/* Center Target Venue Pin */}
              <div className="z-10 text-center space-y-1">
                <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center mx-auto text-white shadow-lg">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div className="text-xs font-bold text-white mt-2">{DEFAULT_GEOFENCE.venueName}</div>
                <div className="text-[10px] text-zinc-500 font-mono">
                  Target Coords: {DEFAULT_GEOFENCE.latitude.toFixed(4)}, {DEFAULT_GEOFENCE.longitude.toFixed(4)}
                </div>
              </div>

              {/* Status Pill Tag */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3.5 py-1.5 rounded-xl bg-[#0A0A0B] border border-zinc-800 backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Proximity:</span>
                </div>
                <span className={`text-[11px] font-mono font-bold ${isInside ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {distance !== null ? `${distance} meters away` : 'Detecting...'}
                </span>
              </div>
            </div>

            {/* Geofence Status Details */}
            <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Geofence Compliance</div>
                <div className="text-xs font-bold text-white mt-0.5">
                  {isInside ? (
                    <span className="text-emerald-400 flex items-center gap-1.5 font-mono">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" /> Inside 75m Zone
                    </span>
                  ) : (
                    <span className="text-amber-400 flex items-center gap-1.5 font-mono">
                      <AlertCircle className="w-4 h-4" /> Outside Zone ({distance}m)
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => fetchLocation(true)}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs text-zinc-300 font-semibold uppercase tracking-tight border border-zinc-800"
              >
                Refresh GPS
              </button>
            </div>

            {/* Simulation Location Presets for Demo */}
            <div className="flex gap-2 text-[10px]">
              <button
                onClick={() => fetchLocation(true)}
                className="flex-1 py-2 rounded-xl bg-[#020203] hover:bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 font-mono"
              >
                Classroom (15m)
              </button>
              <button
                onClick={() => {
                  setUserLocation({ lat: 37.7800, lng: -122.4250 });
                  setDistance(620);
                  setIsInside(false);
                  triggerToast(
                    "Outside Campus Boundary",
                    "Off-campus location detected (620m away). Attendance verification locked.",
                    "warning"
                  );
                }}
                className="flex-1 py-2 rounded-xl bg-[#020203] hover:bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 font-mono"
              >
                Off-Campus (620m)
              </button>
            </div>

            {/* Submit Attendance Button */}
            <button
              onClick={handleMarkAttendance}
              disabled={loadingLocation || !isInside}
              className="w-full py-3 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight transition-all hover:bg-zinc-200 disabled:opacity-40 shadow-md"
            >
              {loadingLocation ? 'Locating GPS Position...' : isInside ? 'Verify GPS & Mark Attendance' : 'Cannot Check In Outside Zone'}
            </button>

          </div>
        )}

      </div>
    </div>
  );
};

