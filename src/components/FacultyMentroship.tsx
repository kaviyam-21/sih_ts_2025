import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Users, UserCheck, UserX, Clock } from 'lucide-react';
import { useDataStore } from '../hooks/useDataStore';
import { useAuth } from '../hooks/useAuth';

export function FacultyMentorship() {
  const { user } = useAuth();
  const { faculty, mentorshipRequests, updateMentorshipRequestStatus, updateFacultyCapacity } = useDataStore();
  const [topics, setTopics] = useState('');
  const [capacity, setCapacity] = useState(4);

  // Find current faculty member
  const currentFaculty = faculty.find(f => f.name === user?.full_name) || faculty[0];
  
  // Filter requests for current faculty
  const facultyRequests = mentorshipRequests.filter(req => req.facultyId === currentFaculty?.id);

  // Initialize topics and capacity from current faculty
  React.useEffect(() => {
    if (currentFaculty) {
      setTopics(currentFaculty.expertise.join(', '));
      setCapacity(currentFaculty.capacity);
    }
  }, [currentFaculty]);

  // Handle topic update
  const handleTopicsChange = (e: React.ChangeEvent<HTMLInputElement>) => setTopics(e.target.value);
  const saveTopics = () => {
    // Note: In a real app, this would update the faculty profile via API
    console.log('Topics updated:', topics.split(',').map(t => t.trim()));
  };

  // Handle capacity update
  const handleCapacityChange = (e: React.ChangeEvent<HTMLInputElement>) => setCapacity(parseInt(e.target.value) || 1);
  const saveCapacity = () => {
    if (currentFaculty && capacity > 0) {
      updateFacultyCapacity(currentFaculty.id, capacity);
    }
  };

  // Accept/Reject logic
  const handleRequest = (reqId: number, action: 'Accepted' | 'Rejected') => {
    updateMentorshipRequestStatus(reqId, action);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mentorship Management</h1>
          <p className="text-gray-600">Manage your mentorship profile and requests</p>
        </div>
      </div>

      {/* Profile Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5" />
            <span>Mentorship Profile</span>
          </CardTitle>
          <CardDescription>Update your expertise and manage capacity</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="topics">Topics of Expertise</Label>
            <Input 
              id="topics"
              value={topics} 
              onChange={handleTopicsChange} 
              placeholder="Enter topics separated by commas"
            />
            <Button onClick={saveTopics} className="bg-blue-600 hover:bg-blue-700">
              Save Topics
            </Button>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="capacity">Mentorship Capacity</Label>
            <div className="flex items-center space-x-2">
              <Input 
                id="capacity"
                type="number"
                min="1"
                max="10"
                value={capacity} 
                onChange={handleCapacityChange}
                className="w-20"
              />
              <Button onClick={saveCapacity} className="bg-green-600 hover:bg-green-700">
                Update Capacity
              </Button>
            </div>
            <p className="text-xs text-gray-500">Maximum number of students you can mentor simultaneously</p>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-gray-500" />
              <span className="font-medium">Current:</span>
              <span>{currentFaculty?.currentTeams || 0} / {currentFaculty?.capacity || 0}</span>
            </div>
            <Badge className={`${currentFaculty?.availability ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {currentFaculty?.availability ? 'Open for Mentorship' : 'At Capacity'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Requests Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Mentorship Requests</span>
          </CardTitle>
          <CardDescription>Review and respond to student mentorship requests</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {facultyRequests.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No mentorship requests yet.</p>
                <p className="text-sm text-gray-500">Students will appear here when they request mentorship.</p>
              </div>
            ) : (
              facultyRequests.map(req => (
                <Card key={req.id} className="border border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-lg text-gray-900">{req.studentName}</h3>
                          <Badge variant="outline" className="bg-blue-100 text-blue-800">{req.projectName}</Badge>
                          <Badge className={`${
                            req.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                            req.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {req.status}
                          </Badge>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg mb-2">
                          <h4 className="font-medium text-gray-900 text-sm mb-1">Project Details:</h4>
                          <p className="text-gray-700 text-sm">{req.description}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-500">
                            Requested: {new Date(req.createdAt).toLocaleDateString()}
                          </p>
                          {req.status === 'Accepted' && (
                            <Badge className="bg-green-100 text-green-800 text-xs">
                              Active Mentorship
                            </Badge>
                          )}
                        </div>
                      </div>
                      {req.status === 'Pending' && (
                        <div className="flex space-x-2 ml-4">
                          <Button
                            size="sm"
                            onClick={() => handleRequest(req.id, 'Accepted')}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <UserCheck className="w-4 h-4 mr-1" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRequest(req.id, 'Rejected')}
                          >
                            <UserX className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}