import React, { createContext, useContext, useMemo, useState, useEffect, ReactNode } from 'react';
import { skillfolioAPI, getAuthToken } from '../services/api';

export type SubmissionStatus = 'Pending' | 'Approved' | 'Rejected';

export interface SubmissionItem {
  id: number;
  title: string;
  type?: string;
  description?: string;
  document?: string;
  dateSubmitted?: string;
  status: SubmissionStatus;
  studentName?: string;
  studentId?: string;
}

export interface EventItem {
  id: number;
  title: string;
  description: string;
  date: string; // ISO
  createdBy?: string;
}

interface DataStoreContextType {
  submissions: SubmissionItem[];
  events: EventItem[];
  loading: boolean;
  addSubmission: (item: Omit<SubmissionItem, 'id' | 'dateSubmitted'>) => SubmissionItem;
  updateSubmissionStatus: (id: number, status: SubmissionStatus) => void;
  addEvent: (item: Omit<EventItem, 'id'>) => EventItem;
}

const DataStoreContext = createContext<DataStoreContextType | undefined>(undefined);

export function DataStoreProvider({ children }: { children: ReactNode }) {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Load data from API on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Load certificates as submissions
        const token = getAuthToken();
        if (token && token !== 'dummy') {
          // For authenticated users, load their certificates
          try {
            const certificates = await skillfolioAPI.getStudentCertificates();
            const certificateSubmissions: SubmissionItem[] = certificates.map((cert, index) => ({
              id: parseInt(cert.id) || index + 1000,
              title: cert.event,
              type: "Certificate",
              description: `Certificate from ${cert.issuer}`,
              document: cert.file_name || cert.file_url,
              dateSubmitted: cert.created_at,
              status: "Approved" as SubmissionStatus,
              studentName: cert.student_name,
              studentId: cert.student_name
            }));
            setSubmissions(certificateSubmissions);
          } catch (error) {
            console.error('Failed to load student certificates:', error);
          }
        } else {
          // For demo users, load all certificates
          try {
            const certificates = await skillfolioAPI.getAllCertificates();
            const certificateSubmissions: SubmissionItem[] = certificates.map((cert, index) => ({
              id: parseInt(cert.id) || index + 1000,
              title: cert.event,
              type: "Certificate",
              description: `Certificate from ${cert.issuer}`,
              document: cert.file_name || cert.file_url,
              dateSubmitted: cert.created_at,
              status: "Approved" as SubmissionStatus,
              studentName: cert.student_name,
              studentId: cert.student_name
            }));
            setSubmissions(certificateSubmissions);
          } catch (error) {
            console.error('Failed to load all certificates:', error);
            // Fallback to demo data
            setSubmissions([
              {
                id: 1,
                title: "Python Programming Certificate",
                type: "Certification",
                description: "Completed Python programming course with distinction",
                document: "python_cert.pdf",
                dateSubmitted: "2024-01-15T10:30:00Z",
                status: "Approved",
                studentName: "Alex Johnson",
                studentId: "STU001"
              },
              {
                id: 2,
                title: "Data Science Workshop",
                type: "Workshop",
                description: "Attended 3-day data science workshop",
                document: "data_science_workshop.pdf",
                dateSubmitted: "2024-01-20T14:15:00Z",
                status: "Pending",
                studentName: "Sarah Wilson",
                studentId: "STU002"
              }
            ]);
          }
        }

        // Set demo events (these could be loaded from API in the future)
        setEvents([
          {
            id: 1,
            title: "Tech Innovation Summit 2024",
            description: "Annual technology innovation conference featuring industry leaders and emerging technologies",
            date: "2024-03-15",
            createdBy: "Faculty"
          },
          {
            id: 2,
            title: "Coding Bootcamp",
            description: "Intensive 6-week coding bootcamp for beginners",
            date: "2024-02-20",
            createdBy: "Faculty"
          }
        ]);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const addSubmission = (item: Omit<SubmissionItem, 'id' | 'dateSubmitted'>): SubmissionItem => {
    const newItem: SubmissionItem = {
      ...item,
      id: Date.now(),
      dateSubmitted: new Date().toISOString(),
    };
    setSubmissions(prev => [newItem, ...prev]);
    return newItem;
  };

  const updateSubmissionStatus = (id: number, status: SubmissionStatus) => {
    setSubmissions(prev => prev.map(s => (s.id === id ? { ...s, status } : s)));
  };

  const addEvent = (item: Omit<EventItem, 'id'>): EventItem => {
    const newEvent: EventItem = { ...item, id: Date.now() };
    setEvents(prev => [newEvent, ...prev]);
    return newEvent;
  };

  const value = useMemo(() => ({ submissions, events, loading, addSubmission, updateSubmissionStatus, addEvent }), [submissions, events, loading]);

  return (
    <DataStoreContext.Provider value={value}>{children}</DataStoreContext.Provider>
  );
}

export function useDataStore(): DataStoreContextType {
  const ctx = useContext(DataStoreContext);
  if (!ctx) throw new Error('useDataStore must be used within a DataStoreProvider');
  return ctx;
}
