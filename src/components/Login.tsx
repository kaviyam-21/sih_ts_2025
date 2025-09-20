import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Label } from './ui/label';
import { GraduationCap, Users } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { skillfolioAPI } from '../services/api';

export function Login() {
  const { login, loginDummy } = useAuth();
  const navigate = useNavigate();
  const [studentForm, setStudentForm] = useState({ student_name: '' });
  const [facultyForm, setFacultyForm] = useState({ username: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      // Try certificate-based login with MongoDB
      const response = await skillfolioAPI.certificateLogin({
        student_name: studentForm.student_name
      });
      
      // Store the token
      localStorage.setItem('access_token', response.access_token);
      
      // Create a dummy user object for the frontend
      const studentUser = {
        id: 1,
        username: studentForm.student_name,
        email: `${studentForm.student_name.toLowerCase().replace(' ', '.')}@university.edu`,
        full_name: studentForm.student_name,
        role: 'student',
        is_active: true,
        created_at: new Date().toISOString(),
        student_profile: {
          id: 1,
          user_id: 1,
          student_id: 'CS2021001',
          major: 'Computer Science',
          year_of_study: '3rd Year',
          gpa: '8.7',
          university: 'Demo University',
          bio: 'Aspiring software engineer.'
        }
      };
      
      // Use the dummy login function to set the user
      loginDummy(studentUser as any);
      navigate('/dashboard', { replace: true });
      
    } catch (err) {
      setError('Student name not found. Please submit a certificate first or check your name.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFacultyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      // Dummy credentials: faculty1 / demo123
      if (facultyForm.username === 'faculty1' && facultyForm.password === 'demo123') {
        loginDummy({
          id: 2,
          username: 'faculty1',
          email: 'faculty1@university.edu',
          full_name: 'Dr. Taylor Smith',
          role: 'faculty',
          is_active: true,
          created_at: new Date().toISOString(),
          faculty_profile: {
            id: 1,
            user_id: 2,
            employee_id: 'EMP1023',
            department: 'CSE',
            position: 'Associate Professor',
            university: 'Demo University'
          }
        } as any);
        navigate('/teacher-dashboard', { replace: true });
        return;
      }
      // Otherwise, try real backend login
      await login(facultyForm.username, facultyForm.password);
      navigate('/faculty/dashboard', { replace: true });
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-0">
        <CardHeader className="text-center pb-6">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-600 to-teal-600 rounded-full flex items-center justify-center mb-4">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Welcome to Skillfolio</CardTitle>
          <CardDescription className="text-gray-600">
            Smart Student Hub - Manage your academic achievements
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="student" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="student" className="flex items-center space-x-2">
                <GraduationCap className="w-4 h-4" />
                <span>Student</span>
              </TabsTrigger>
              <TabsTrigger value="faculty" className="flex items-center space-x-2">
                <Users className="w-4 h-4" />
                <span>Teacher</span>
              </TabsTrigger>
            </TabsList>

            {error && (
              <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                {error}
              </div>
            )}

            <TabsContent value="student">
              <form onSubmit={handleStudentLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="student-name">Student Name</Label>
                  <Input
                    id="student-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={studentForm.student_name}
                    onChange={(e) => setStudentForm({ ...studentForm, student_name: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={submitting}>
                  {submitting ? 'Signing in...' : 'Login as Student'}
                </Button>
              </form>
              <div className="mt-4 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                <p><strong>Note:</strong> You must have submitted a certificate first to login. Your name must match exactly as entered when submitting certificates.</p>
              </div>
            </TabsContent>

            <TabsContent value="faculty">
              <form onSubmit={handleFacultyLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="faculty-username">Username</Label>
                  <Input
                    id="faculty-username"
                    type="text"
                    placeholder="faculty_username"
                    value={facultyForm.username}
                    onChange={(e) => setFacultyForm({ ...facultyForm, username: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="faculty-password">Password</Label>
                  <Input
                    id="faculty-password"
                    type="password"
                    placeholder="Enter your password"
                    value={facultyForm.password}
                    onChange={(e) => setFacultyForm({ ...facultyForm, password: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700" disabled={submitting}>
                  {submitting ? 'Signing in...' : 'Login as Teacher'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Students: Login with your name after submitting a certificate<br/>
              Faculty: username <strong>faculty1</strong> (password: <strong>demo123</strong>)
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}