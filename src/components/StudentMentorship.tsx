import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Users, UserPlus, Clock, CheckCircle, XCircle, Star, Award } from 'lucide-react';
import { useDataStore } from '../hooks/useDataStore';
import { useAuth } from '../hooks/useAuth';

export function StudentMentorship() {
  const { user } = useAuth();
  const { faculty, mentorshipRequests, addMentorshipRequest } = useDataStore();
  const [projectTopic, setProjectTopic] = useState('AI Healthcare');
  const [projectName, setProjectName] = useState('AI Health Hack');
  const [description, setDescription] = useState('AI for health');

  // Sample project topics for suggestions
  const projectTopics = [
    'AI Healthcare',
    'Blockchain Voting',
    'Web Development',
    'Data Science',
    'Machine Learning',
    'Mobile Development',
    'Cyber Security',
    'IoT Solutions'
  ];

  // Filter requests for current user
  const userRequests = mentorshipRequests.filter(req => req.studentName === user?.full_name);

  // Filter recommended mentors
  const recommended = faculty.filter(fac => fac.availability && fac.expertise.some(t => projectTopic.includes(t)));

  const handleRequest = (facultyId: number) => {
    if (!user) return;
    
    addMentorshipRequest({
      facultyId,
      studentId: user.id,
      studentName: user.full_name || user.username,
      projectName,
      description,
      status: 'Pending'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mentorship Requests</h1>
          <p className="text-gray-600">Find mentors and request guidance for your projects</p>
        </div>
      </div>

      {/* Project Input Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5" />
            <span>Find Mentors</span>
          </CardTitle>
          <CardDescription>Enter your project topic to find suitable mentors</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="projectTopic">Project/Hackathon Topic</Label>
            <Input 
              id="projectTopic"
              value={projectTopic} 
              onChange={e => setProjectTopic(e.target.value)} 
              placeholder="e.g., AI Healthcare, Blockchain Voting, Web Development"
            />
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-sm text-gray-600">Suggestions:</span>
              {projectTopics.map((topic) => (
                <button
                  key={topic}
                  onClick={() => setProjectTopic(topic)}
                  className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="projectName">Project Name</Label>
            <Input 
              id="projectName"
              value={projectName} 
              onChange={e => setProjectName(e.target.value)} 
              placeholder="Enter your project name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Project Description</Label>
            <Input 
              id="description"
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              placeholder="Brief description of your project"
            />
          </div>
        </CardContent>
      </Card>

      {/* Recommended Mentors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <UserPlus className="w-5 h-5" />
            <span>Recommended Mentors</span>
          </CardTitle>
          <CardDescription>Available mentors matching your project topic</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recommended.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No mentors available for this topic.</p>
                <p className="text-sm text-gray-500">Try a different project topic or check back later.</p>
              </div>
            ) : (
              recommended.map(fac => (
                <Card key={fac.id} className="border border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-lg text-gray-900">{fac.name}</h3>
                          {/* <Badge variant="outline" className="bg-blue-100 text-blue-800">
                            {fac.matchScore}% Match
                          </Badge> */}
                        </div>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {fac.expertise.map((skill, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                          <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 text-yellow-500" />
                            <span>{fac.rating}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Award className="w-4 h-4 text-blue-500" />
                            <span>{fac.studentsMentored} students</span>
                          </div>
                          <span>Slots: {fac.currentTeams} / {fac.capacity}</span>
                        </div>
                        <Badge className={`${fac.availability ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {fac.availability ? 'Available' : 'Full'}
                        </Badge>
                      </div>
                      <Button 
                        onClick={() => handleRequest(fac.id)} 
                        className="bg-blue-600 hover:bg-blue-700"
                        disabled={!fac.availability}
                      >
                        <UserPlus className="w-4 h-4 mr-1" />
                        Request Mentorship
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* My Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>My Mentorship Requests</span>
          </CardTitle>
          <CardDescription>Track the status of your mentorship requests</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {userRequests.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No requests yet.</p>
                <p className="text-sm text-gray-500">Request mentorship from available mentors above.</p>
              </div>
            ) : (
              userRequests.map(req => (
                <Card key={req.id} className="border border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-lg text-gray-900">
                            {faculty.find(f => f.id === req.facultyId)?.name}
                          </h3>
                          <Badge variant="outline">{req.projectName}</Badge>
                          <Badge className={`${
                            req.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                            req.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {req.status === 'Accepted' && <CheckCircle className="w-3 h-3 mr-1" />}
                            {req.status === 'Rejected' && <XCircle className="w-3 h-3 mr-1" />}
                            {req.status === 'Pending' && <Clock className="w-3 h-3 mr-1" />}
                            {req.status}
                          </Badge>
                        </div>
                        <p className="text-gray-700">{req.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Requested: {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                      </div>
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