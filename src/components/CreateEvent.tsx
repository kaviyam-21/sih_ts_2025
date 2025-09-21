import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Plus } from 'lucide-react';
import { useDataStore } from '../hooks/useDataStore';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';

export function CreateEvent() {
  const { events, addEvent } = useDataStore();
  const [eventForm, setEventForm] = useState({ title: '', description: '', date: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateEvent = async () => {
    if (!eventForm.title || !eventForm.description || !eventForm.date) {
      alert('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const newEvent = {
        id: Date.now().toString(),
        title: eventForm.title,
        description: eventForm.description,
        date: eventForm.date,
        created_at: new Date().toISOString()
      };
      
      addEvent(newEvent);
      setEventForm({ title: '', description: '', date: '' });
    } catch (error) {
      console.error('Error creating event:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Events: Create & List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>Create Event</span>
          </CardTitle>
          <CardDescription>Share upcoming opportunities with students</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="event-title">Title</Label>
              <Input id="event-title" value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} placeholder="AI Workshop" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-date">Date</Label>
              <Input id="event-date" type="date" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} />
            </div>
            <div className="space-y-2 md:col-span-3">
              <Label htmlFor="event-description">Description</Label>
              <Textarea id="event-description" value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} placeholder="Details about the event..." />
            </div>
          </div>
          <div className="flex justify-end">
            <Button 
              className="bg-teal-600 hover:bg-teal-700" 
              onClick={handleCreateEvent}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Save Event'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Created Events</CardTitle>
          <CardDescription>All events created by faculty</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {events.length === 0 && (
              <p className="text-sm text-gray-500">No events yet.</p>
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
    </div>
  );
}