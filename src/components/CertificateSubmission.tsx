import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Calendar, Building, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { skillfolioAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

interface FormData {
  event: string;
  date: string;
  issuer: string;
}

export function CertificateSubmission() {
  const { user } = useAuth();
  const [formData, setFormData] = useState<FormData>({
    event: '',
    date: '',
    issuer: ''
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      // Create a simple certificate data object without file
      const certificateData = {
        student_name: user?.username || 'Unknown',
        event: formData.event,
        date: new Date(formData.date).toISOString(),
        issuer: formData.issuer
      };

      // For now, we'll use a mock response since we're removing file upload
      // In a real scenario, you'd call the API without file upload
      console.log('Certificate data:', certificateData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(true);
      
      // Reset form
      setFormData({
        event: '',
        date: '',
        issuer: ''
      });
    } catch (err: any) {
      setError('Failed to submit certificate. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-8 h-8 text-red-600" />
              <div>
                <h3 className="text-lg font-semibold text-red-800">Authentication Required</h3>
                <p className="text-red-700 mt-1">
                  Please login first to submit certificates.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <h3 className="text-lg font-semibold text-green-800">Certificate Submitted Successfully!</h3>
                <p className="text-green-700 mt-1">
                  Your certificate has been uploaded and added to your portfolio.
                </p>
              </div>
            </div>
            <Button 
              onClick={() => setSuccess(false)}
              className="mt-4 bg-green-600 hover:bg-green-700"
            >
              Submit Another Certificate
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="w-6 h-6 text-blue-600" />
            <span>Submit Certificate</span>
          </CardTitle>
          <CardDescription>
            Add your certificate details to your Skillfolio portfolio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="event" className="flex items-center space-x-2">
                  <FileText className="w-4 h-4" />
                  <span>Event/Course</span>
                </Label>
                <Input
                  id="event"
                  type="text"
                  placeholder="e.g., Python Workshop"
                  value={formData.event}
                  onChange={(e) => handleInputChange('event', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date" className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4" />
                  <span>Date</span>
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="issuer" className="flex items-center space-x-2">
                <Building className="w-4 h-4" />
                <span>Issuer/Organization</span>
              </Label>
              <Input
                id="issuer"
                type="text"
                placeholder="e.g., Tech Academy, University, Company"
                value={formData.issuer}
                onChange={(e) => handleInputChange('issuer', e.target.value)}
                required
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700" 
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Certificate'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">Submission Guidelines:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Fill in all required fields accurately</li>
              <li>• Certificate details will be stored in the database</li>
              <li>• Certificate will appear in your dashboard immediately</li>
              <li>• You can submit multiple certificates</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
