import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Calendar, User, Building, FileText, CheckCircle } from 'lucide-react';
import { skillfolioAPI, CertificateData } from '../services/api';

export function CertificateSubmission() {
  const [formData, setFormData] = useState<CertificateData>({
    student_name: '',
    event: '',
    date: '',
    issuer: '',
    pdf_filename: '',
    pdf_data: ''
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
      const response = await skillfolioAPI.submitCertificate(formData);
      setSuccess(true);
      // Reset form
      setFormData({
        student_name: '',
        event: '',
        date: '',
        issuer: '',
        pdf_filename: '',
        pdf_data: ''
      });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit certificate. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof CertificateData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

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
                  Your certificate has been added to the database. You can now login using your name: <strong>{formData.student_name}</strong>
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
            Add your certificate details to the Skillfolio database. Once submitted, you can login using your name.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="student_name" className="flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>Student Name</span>
                </Label>
                <Input
                  id="student_name"
                  type="text"
                  placeholder="Your full name"
                  value={formData.student_name}
                  onChange={(e) => handleInputChange('student_name', e.target.value)}
                  required
                />
              </div>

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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

              <div className="space-y-2">
                <Label htmlFor="issuer" className="flex items-center space-x-2">
                  <Building className="w-4 h-4" />
                  <span>Issuer</span>
                </Label>
                <Input
                  id="issuer"
                  type="text"
                  placeholder="e.g., Tech Academy"
                  value={formData.issuer}
                  onChange={(e) => handleInputChange('issuer', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pdf_filename">PDF Filename (Optional)</Label>
              <Input
                id="pdf_filename"
                type="text"
                placeholder="certificate.pdf"
                value={formData.pdf_filename}
                onChange={(e) => handleInputChange('pdf_filename', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pdf_data">PDF Data (Base64 - Optional)</Label>
              <Textarea
                id="pdf_data"
                placeholder="Base64 encoded PDF data..."
                value={formData.pdf_data}
                onChange={(e) => handleInputChange('pdf_data', e.target.value)}
                rows={3}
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
            <h4 className="font-semibold text-blue-800 mb-2">After Submission:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Your name will be added to the users database</li>
              <li>• You can login using your exact name</li>
              <li>• Your certificate will appear on the dashboard</li>
              <li>• All data is stored in MongoDB</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
