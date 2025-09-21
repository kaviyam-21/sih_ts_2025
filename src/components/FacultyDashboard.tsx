import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { CheckCircle, XCircle, Clock, Users } from 'lucide-react';
import { facultyAPI, getAuthToken } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useDataStore } from '../hooks/useDataStore';

export function FacultyDashboard() {
  const { user } = useAuth();
  const { faculty, mentorshipRequests, updateMentorshipRequestStatus } = useDataStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [welcome, setWelcome] = useState<string>('');

  useEffect(() => {
    const fetchDashboard = async () => {
      const token = getAuthToken();
      if (token === 'dummy') {
        setWelcome(`Welcome to faculty dashboard, ${(user?.full_name || user?.username) ?? 'Faculty'}!`);
        setLoading(false);
        return;
      }
      try {
        // Try to get dashboard data, but don't fail if it doesn't exist
        try {
          const data = await facultyAPI.getDashboard();
          setWelcome(data.message);
        } catch (apiError) {
          // If API fails, just set a welcome message
          setWelcome(`Welcome to faculty dashboard, ${(user?.full_name || user?.username) ?? 'Faculty'}!`);
        }
      } catch (err) {
        setError('Failed to load faculty dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [user]);

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="min-h-[60vh] flex items-center justify-center text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Faculty Dashboard</h1>
          <p className="text-gray-600">{welcome || 'Mentorship overview and management'}</p>
        </div>
      </div>

      {/* Mentorship Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mentorship Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Mentorship Overview</span>
            </CardTitle>
            <CardDescription>Your mentorship statistics and recent activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(() => {
                if (!faculty || faculty.length === 0) {
                  return (
                    <div className="text-center py-4">
                      <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600 text-sm">Loading mentorship data...</p>
                    </div>
                  );
                }
                
                const currentFaculty = faculty.find(f => f.name === user?.full_name) || faculty[0];
                const facultyRequests = mentorshipRequests.filter(req => req.facultyId === currentFaculty?.id);
                const pendingRequests = facultyRequests.filter(req => req.status === 'Pending');
                const acceptedRequests = facultyRequests.filter(req => req.status === 'Accepted');
                
                return (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <Clock className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                        <h3 className="text-lg font-bold text-gray-900">{pendingRequests.length}</h3>
                        <p className="text-xs text-gray-600">Pending Requests</p>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
                        <h3 className="text-lg font-bold text-gray-900">{acceptedRequests.length}</h3>
                        <p className="text-xs text-gray-600">Active Mentorships</p>
                      </div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <Users className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                      <h3 className="text-lg font-bold text-gray-900">{currentFaculty?.currentTeams || 0} / {currentFaculty?.capacity || 0}</h3>
                      <p className="text-xs text-gray-600">Current Capacity</p>
                    </div>
                  </>
                );
              })()}
            </div>
            <div className="mt-4 text-center">
              <a 
                href="/faculty/mentorship" 
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Users className="w-4 h-4 mr-2" />
                Manage Mentorship
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Recent Requests */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Recent Requests</span>
            </CardTitle>
            <CardDescription>Latest mentorship requests from students</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(() => {
                if (!faculty || faculty.length === 0 || !mentorshipRequests) {
                  return (
                    <div className="text-center py-6">
                      <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600 text-sm">Loading recent requests...</p>
                    </div>
                  );
                }
                
                const currentFaculty = faculty.find(f => f.name === user?.full_name) || faculty[0];
                const recentRequests = mentorshipRequests
                  .filter(req => req.facultyId === currentFaculty?.id)
                  .slice(0, 3);
                
                if (recentRequests.length === 0) {
                  return (
                    <div className="text-center py-6">
                      <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600 text-sm">No recent requests</p>
                    </div>
                  );
                }
                
                return recentRequests.map(req => (
                  <div key={req.id} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 text-sm">{req.studentName}</h4>
                        <p className="text-xs text-gray-600 truncate">{req.projectName}</p>
                        <Badge className={`mt-1 text-xs ${
                          req.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                          req.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {req.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ));
              })()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions for Pending Requests */}
      {(() => {
        if (!faculty || faculty.length === 0 || !mentorshipRequests) {
          return null;
        }
        
        const currentFaculty = faculty.find(f => f.name === user?.full_name) || faculty[0];
        const pendingRequests = mentorshipRequests.filter(req => 
          req.facultyId === currentFaculty?.id && req.status === 'Pending'
        );
        
        if (pendingRequests.length > 0) {
          return (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="w-5 h-5" />
                  <span>Quick Actions</span>
                </CardTitle>
                <CardDescription>Pending mentorship requests requiring your attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingRequests.slice(0, 2).map(req => (
                    <div key={req.id} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{req.studentName}</h4>
                          <p className="text-sm text-gray-600">{req.projectName}</p>
                          <p className="text-xs text-gray-500 mt-1">{req.description}</p>
                        </div>
                        <div className="flex space-x-2 ml-4">
                          <Button
                            size="sm"
                            onClick={() => updateMentorshipRequestStatus(req.id, 'Accepted')}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => updateMentorshipRequestStatus(req.id, 'Rejected')}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {pendingRequests.length > 2 && (
                    <div className="text-center">
                      <a 
                        href="/faculty/mentorship" 
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        View all {pendingRequests.length} pending requests →
                      </a>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        }
        return null;
      })()}

    </div>
  );
}