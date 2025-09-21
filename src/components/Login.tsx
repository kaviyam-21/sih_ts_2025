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
  const [studentForm, setStudentForm] = useState({ username: '', password: '' });
  const [facultyForm, setFacultyForm] = useState({ username: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      // Check for demo credentials first
      if (studentForm.username === 'Aakash S' && studentForm.password === 'demo123') {
        loginDummy({
          id: 1,
          username: 'Aakash S',
          email: 'aakash@university.edu',
          full_name: 'Aakash S',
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
        } as any);
        navigate('/dashboard', { replace: true });
        return;
      }
      
      // Try real backend login
      await login(studentForm.username, studentForm.password);
      navigate('/dashboard', { replace: true });
      
    } catch (err) {
      setError('Invalid credentials. Please try again.');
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
      if (facultyForm.username === 'Kavya' && facultyForm.password === 'demo123') {
        loginDummy({
          id: 2,
          username: 'Kavya',
          email: 'kavya@university.edu',
          full_name: 'Prof. Kavya',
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
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-red-600 to-red-600 rounded-full flex items-center justify-center mb-4">
            <img src="/favicon.png" alt="Skillfolio" className="w-16 h-16" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Welcome to Skillfolio</CardTitle>
          <CardDescription className="text-gray-600">
            Smart Student Hub - Manage all your achievements at one place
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
                  <Label htmlFor="student-username">Username</Label>
                  <Input
                    id="student-username"
                    type="text"
                    placeholder="Enter your username"
                    value={studentForm.username}
                    onChange={(e) => setStudentForm({ ...studentForm, username: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-password">Password</Label>
                  <Input
                    id="student-password"
                    type="password"
                    placeholder="Enter your password"
                    value={studentForm.password}
                    onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={submitting}>
                  {submitting ? 'Signing in...' : 'Login as Student'}
                </Button>
              </form>
              <div className="mt-4 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                <p><strong>Demo Credentials:</strong></p>
                <p>Username: <code>Aakash S</code></p>
                <p>Password: <code>demo123</code></p>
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
              <div className="mt-4 text-sm text-gray-600 bg-teal-50 p-3 rounded-lg">
                <p><strong>Demo Credentials:</strong></p>
                <p>Username: <code>Kavya</code></p>
                <p>Password: <code>demo123</code></p>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Students: Login with your name after submitting a certificate<br/>
              Faculty: username <strong>Kavya</strong> (password: <strong>demo123</strong>)
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}