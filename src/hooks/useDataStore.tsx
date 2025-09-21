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

export interface Faculty {
  id: number;
  name: string;
  expertise: string[];
  capacity: number;
  currentTeams: number;
  availability: boolean;
  rating?: number;
  studentsMentored?: number;
}

export interface MentorshipRequest {
  id: number;
  facultyId: number;
  studentId: number;
  studentName: string;
  projectName: string;
  description: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  createdAt: string;
  updatedAt: string;
}

interface DataStoreContextType {
  submissions: SubmissionItem[];
  events: EventItem[];
  faculty: Faculty[];
  mentorshipRequests: MentorshipRequest[];
  loading: boolean;
  addSubmission: (item: Omit<SubmissionItem, 'id' | 'dateSubmitted'>) => SubmissionItem;
  updateSubmissionStatus: (id: number, status: SubmissionStatus) => void;
  addEvent: (item: Omit<EventItem, 'id'>) => EventItem;
  addMentorshipRequest: (item: Omit<MentorshipRequest, 'id' | 'createdAt' | 'updatedAt'>) => MentorshipRequest;
  updateMentorshipRequestStatus: (id: number, status: 'Pending' | 'Accepted' | 'Rejected') => void;
  updateFacultyCapacity: (facultyId: number, newCapacity: number) => void;
  updateFacultyAvailability: (facultyId: number) => void;
}

const DataStoreContext = createContext<DataStoreContextType | undefined>(undefined);

export function DataStoreProvider({ children }: { children: ReactNode }) {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [mentorshipRequests, setMentorshipRequests] = useState<MentorshipRequest[]>([]);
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
              },
              {
                id: 3,
                title: "Machine Learning Project",
                type: "Project",
                description: "Completed advanced machine learning project with 95% accuracy",
                document: "ml_project_report.pdf",
                dateSubmitted: "2024-01-25T09:45:00Z",
                status: "Pending",
                studentName: "Mike Chen",
                studentId: "STU003"
              },
              {
                id: 4,
                title: "Web Development Internship",
                type: "Internship",
                description: "6-month internship at TechCorp working on React applications",
                document: "internship_certificate.jpg",
                dateSubmitted: "2024-02-01T16:20:00Z",
                status: "Approved",
                studentName: "Emily Davis",
                studentId: "STU004"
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

        // Set demo faculty data
        setFaculty([
          {
            id: 1,
            name: 'Dr. Balasubramanium',
            expertise: ['Cyber Security', 'Blockchain', 'AI'],
            capacity: 4,
            currentTeams: 2,
            availability: true,
            rating: 4.9,
            studentsMentored: 25,
          },
          {
            id: 2,
            name: 'Prof. Kavya',
            expertise: ['AI', 'Web Dev', 'Machine Learning'],
            capacity: 4,
            currentTeams: 3,
            availability: true,
            rating: 4.7,
            studentsMentored: 18,
          },
          {
            id: 3,
            name: 'Dr. Sarah Wilson',
            expertise: ['Data Science', 'Python', 'Analytics'],
            capacity: 5,
            currentTeams: 2,
            availability: true,
            rating: 4.8,
            studentsMentored: 32,
          },
          {
            id: 4,
            name: 'Prof. Michael Chen',
            expertise: ['Web Development', 'React', 'Node.js'],
            capacity: 4,
            currentTeams: 1,
            availability: true,
            rating: 4.9,
            studentsMentored: 28,
          },
          {
            id: 5,
            name: 'Dr. Emily Davis',
            expertise: ['Mobile Development', 'Flutter', 'iOS'],
            capacity: 3,
            currentTeams: 3,
            availability: false,
            rating: 4.6,
            studentsMentored: 15,
          },
        ]);

        // Set demo mentorship requests
        setMentorshipRequests([
          {
            id: 1,
            facultyId: 1,
            studentId: 1,
            studentName: 'Aakash S',
            projectName: 'AI Healthcare System',
            description: 'Developing an AI-powered healthcare diagnostic system',
            status: 'Accepted',
            createdAt: '2024-01-15T10:30:00Z',
            updatedAt: '2024-01-15T10:30:00Z'
          },
          {
            id: 2,
            facultyId: 2,
            studentId: 1,
            studentName: 'Aakash S',
            projectName: 'Blockchain Voting Platform',
            description: 'Creating a secure blockchain-based voting system',
            status: 'Pending',
            createdAt: '2024-02-01T14:15:00Z',
            updatedAt: '2024-02-01T14:15:00Z'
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

  const addMentorshipRequest = (item: Omit<MentorshipRequest, 'id' | 'createdAt' | 'updatedAt'>): MentorshipRequest => {
    const newRequest: MentorshipRequest = {
      ...item,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setMentorshipRequests(prev => [newRequest, ...prev]);
    
    // Note: We don't update faculty capacity here since it's just a request
    // Capacity is only updated when faculty accepts the request
    
    return newRequest;
  };

  const updateMentorshipRequestStatus = (id: number, status: 'Pending' | 'Accepted' | 'Rejected') => {
    setMentorshipRequests(prev => {
      const updatedRequests = prev.map(r => 
        r.id === id 
          ? { ...r, status, updatedAt: new Date().toISOString() }
          : r
      );
      
      // If request is accepted, update faculty capacity
      if (status === 'Accepted') {
        const request = updatedRequests.find(r => r.id === id);
        if (request) {
          setFaculty(facultyList => facultyList.map(f => 
            f.id === request.facultyId 
              ? { ...f, currentTeams: f.currentTeams + 1, availability: f.currentTeams + 1 < f.capacity }
              : f
          ));
        }
      }
      
      return updatedRequests;
    });
  };

  const updateFacultyCapacity = (facultyId: number, newCapacity: number) => {
    setFaculty(prev => prev.map(f => 
      f.id === facultyId 
        ? { ...f, capacity: newCapacity, availability: f.currentTeams < newCapacity }
        : f
    ));
  };

  const updateFacultyAvailability = (facultyId: number) => {
    setFaculty(prev => prev.map(f => 
      f.id === facultyId 
        ? { ...f, availability: f.currentTeams < f.capacity }
        : f
    ));
  };

  const value = useMemo(() => ({ 
    submissions, 
    events, 
    faculty, 
    mentorshipRequests, 
    loading, 
    addSubmission, 
    updateSubmissionStatus, 
    addEvent,
    addMentorshipRequest,
    updateMentorshipRequestStatus,
    updateFacultyCapacity,
    updateFacultyAvailability
  }), [submissions, events, faculty, mentorshipRequests, loading]);

  return (
    <DataStoreContext.Provider value={value}>{children}</DataStoreContext.Provider>
  );
}

export function useDataStore(): DataStoreContextType {
  const ctx = useContext(DataStoreContext);
  if (!ctx) throw new Error('useDataStore must be used within a DataStoreProvider');
  return ctx;
}
