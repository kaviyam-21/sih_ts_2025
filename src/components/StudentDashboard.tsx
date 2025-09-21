import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Award, Calendar, Briefcase, Heart, TrendingUp, Star, Users, CheckCircle, Clock, UserPlus } from 'lucide-react';
import { studentAPI, getAuthToken, skillfolioAPI, CertificateResponse } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useDataStore } from '../hooks/useDataStore';
import { ChatbotToggle } from './Chatbot';

export function StudentDashboard() {
  const { user } = useAuth();
  const { events, submissions, faculty, mentorshipRequests } = useDataStore();
  const [welcome, setWelcome] = useState<string>('');
  const [userInfo, setUserInfo] = useState<{ id: number; username: string; email: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [certificates, setCertificates] = useState<CertificateResponse[]>([]);

  // Get user's mentorship data from shared store
  const userMentorships = mentorshipRequests.filter(req => req.studentName === user?.full_name);
  const availableMentors = faculty.filter(f => f.availability).slice(0, 2);

  useEffect(() => {
    const fetchDashboard = async () => {
      const token = getAuthToken();
      if (token === 'dummy') {
        setUserInfo({
          id: user?.id || 0,
          username: user?.username || 'student',
          email: user?.email || '',
          role: 'student'
        });
        setWelcome(`Welcome to student dashboard, ${(user?.full_name || user?.username) ?? 'Student'}!`);
        
        // Fetch certificates from MongoDB
        try {
          const certs = await skillfolioAPI.getAllCertificates();
          setCertificates(certs);
        } catch (err) {
          console.error('Failed to fetch certificates:', err);
        }
        
        setLoading(false);
        return;
      }
      try {
        // For JWT authenticated users, fetch their specific certificates
        const certs = await skillfolioAPI.getStudentCertificates();
        setCertificates(certs);
        
        setUserInfo({
          id: user?.id || 0,
          username: user?.username || 'student',
          email: user?.email || '',
          role: 'student'
        });
        setWelcome(`Welcome to your dashboard, ${(user?.full_name || user?.username) ?? 'Student'}!`);
        
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user]);

  const name = userInfo?.username || 'Student';
  const email = userInfo?.email || '';

  const student = {
    name,
    email,
    avatar: '/api/placeholder/100/100',
    impactIndex: 8.7,
    yearOfStudy: '3rd Year',
    major: 'Computer Science'
  };

  const quickStats = [
    { label: 'Certifications Earned', value: certificates.length, icon: Award, color: 'text-blue-600' },
    { label: 'Events Attended', value: events.length, icon: Calendar, color: 'text-teal-600' },
    { label: 'Pending Reviews', value: submissions.filter(s => s.status === 'Pending').length, icon: Briefcase, color: 'text-purple-600' },
    { label: 'Total Submissions', value: submissions.length, icon: Heart, color: 'text-orange-600' }
  ];

  const participationData = [
    { name: 'Certifications', value: certificates.length, color: '#14B8A6' },
    { name: 'Events', value: events.length, color: '#2563EB' },
    { name: 'Submissions', value: submissions.length, color: '#f59e0b' },
    { name: 'Approved', value: submissions.filter(s => s.status === 'Approved').length, color: '#8b5cf6' },
    { name: 'Pending', value: submissions.filter(s => s.status === 'Pending').length, color: '#ef4444' }
  ];

  const monthlyTrends = [
    { month: 'Jan', activities: 4 },
    { month: 'Feb', activities: 6 },
    { month: 'Mar', activities: 8 },
    { month: 'Apr', activities: 5 },
    { month: 'May', activities: 9 },
    { month: 'Jun', activities: 7 }
  ];

  // Convert certificates from MongoDB to recent achievements format
  const recentAchievements = certificates.slice(0, 4).map(cert => ({
    id: cert.id,
    title: cert.event,
    type: 'Certificate',
    date: new Date(cert.date).toLocaleDateString(),
    issuer: cert.issuer,
    file_url: cert.file_url,
    file_name: cert.file_name,
    status: 'verified' as const
  }));

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">Loading dashboard...</div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-red-600">{error}</div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">{welcome || `Welcome back, ${student.name}!`}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Impact Index</p>
          <div className="flex items-center space-x-2">
            <Star className="w-5 h-5 text-yellow-500 fill-current" />
            <span className="text-2xl font-bold text-gray-900">{student.impactIndex}</span>
          </div>
        </div>
      </div>

      <Card className="bg-gradient-to-r from-blue-600 to-teal-600 text-white border-0">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <Avatar className="w-16 h-16 border-2 border-white">
              <AvatarImage src={student.avatar} alt={student.name} />
              <AvatarFallback className="bg-white text-blue-600 text-xl font-bold">
                {student.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-xl font-bold">{student.name}</h2>
              <p className="text-blue-100">{student.major} • {student.yearOfStudy}</p>
              <p className="text-blue-200 text-sm">{student.email}</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{student.impactIndex}</div>
              <p className="text-blue-200 text-sm">Impact Index</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Events</CardTitle>
          <CardDescription>Opportunities created by your faculty</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {events.length === 0 && (
              <p className="text-sm text-gray-500">No upcoming events yet.</p>
            )}
            {events.map(evt => (
              <div key={evt.id} className="p-4 bg-gray-50 rounded border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{evt.title}</p>
                    <p className="text-sm text-gray-600">{evt.description}</p>
                  </div>
                  <div className="text-sm text-gray-500">{new Date(evt.date).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {quickStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-all duration-300 border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <Icon className={`w-8 h-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Activity Participation</CardTitle>
            <CardDescription>Breakdown of your activities by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={participationData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {participationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Activity Trends</CardTitle>
            <CardDescription>Your activity participation over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="activities" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5" />
            <span>Recent Achievements</span>
          </CardTitle>
          <CardDescription>Your latest accomplishments and their verification status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentAchievements.map((achievement, index) => (
              <div key={achievement.id || index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{achievement.title}</h4>
                  <p className="text-sm text-gray-600">{achievement.type} • {achievement.date}</p>
                  <p className="text-xs text-gray-500">Issued by: {achievement.issuer}</p>
                  {achievement.file_url && (
                    <a 
                      href={`http://localhost:8000${achievement.file_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:text-blue-800 underline mt-1 inline-block"
                    >
                      📄 View Certificate
                    </a>
                  )}
                </div>
                <Badge 
                  variant={achievement.status === 'verified' ? 'default' : 'secondary'}
                  className={achievement.status === 'verified' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                >
                  {achievement.status === 'verified' ? 'Verified' : 'Pending'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Mentorship Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Mentorships */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>My Mentorships</span>
            </CardTitle>
            <CardDescription>Current and pending mentorship relationships</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {userMentorships.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No active mentorships yet.</p>
                  <p className="text-sm text-gray-500">Request mentorship from available faculty.</p>
                </div>
              ) : (
                userMentorships.map((mentorship) => {
                  const mentor = faculty.find(f => f.id === mentorship.facultyId);
                  return (
                    <div key={mentorship.id} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900">{mentor?.name}</h4>
                          <p className="text-sm text-gray-600">{mentorship.projectName}</p>
                        </div>
                        <Badge className={`${
                          mentorship.status === 'Accepted' ? 'bg-green-100 text-green-800' : 
                          mentorship.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'
                        }`}>
                          {mentorship.status === 'Accepted' && <CheckCircle className="w-3 h-3 mr-1" />}
                          {mentorship.status === 'Pending' && <Clock className="w-3 h-3 mr-1" />}
                          {mentorship.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {mentor?.expertise.map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-xs text-gray-500">Requested: {new Date(mentorship.createdAt).toLocaleDateString()}</p>
                    </div>
                  );
                })
              )}
            </div>
            <div className="mt-4 text-center">
              <a 
                href="/mentorship" 
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Users className="w-4 h-4 mr-2" />
                Manage Mentorships
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Available Mentors */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <UserPlus className="w-5 h-5" />
              <span>Available Mentors</span>
            </CardTitle>
            <CardDescription>Faculty mentors ready to guide your projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {availableMentors.length === 0 ? (
                <div className="text-center py-8">
                  <UserPlus className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No available mentors at the moment.</p>
                  <p className="text-sm text-gray-500">Check back later for new opportunities.</p>
                </div>
              ) : (
                availableMentors.map((mentor) => (
                  <div key={mentor.id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{mentor.name}</h4>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span>{mentor.rating}</span>
                          <span>•</span>
                          <span>{mentor.studentsMentored} students</span>
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-800">
                        Available
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {mentor.expertise.map((skill, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 text-center">
              <a 
                href="/mentorship" 
                className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Find More Mentors
              </a>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mentorship Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5" />
            <span>Mentorship Overview</span>
          </CardTitle>
          <CardDescription>Your mentorship journey and progress</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {(() => {
              const acceptedMentorships = userMentorships.filter(req => req.status === 'Accepted');
              const pendingMentorships = userMentorships.filter(req => req.status === 'Pending');
              const rejectedMentorships = userMentorships.filter(req => req.status === 'Rejected');
              
              return (
                <>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <h3 className="text-2xl font-bold text-gray-900">{acceptedMentorships.length}</h3>
                    <p className="text-sm text-gray-600">Active Mentorships</p>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <Clock className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                    <h3 className="text-2xl font-bold text-gray-900">{pendingMentorships.length}</h3>
                    <p className="text-sm text-gray-600">Pending Requests</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <h3 className="text-2xl font-bold text-gray-900">{acceptedMentorships.length}</h3>
                    <p className="text-sm text-gray-600">Completed Projects</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <Star className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <h3 className="text-2xl font-bold text-gray-900">
                      {acceptedMentorships.length > 0 ? '4.8' : '0'}
                    </h3>
                    <p className="text-sm text-gray-600">Average Rating</p>
                  </div>
                </>
              );
            })()}
          </div>
        </CardContent>
      </Card>

      {/* Chatbot Toggle */}
      <ChatbotToggle />
    </div>
  );
}