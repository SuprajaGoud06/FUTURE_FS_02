import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Button } from '../components/ui/button';
import { ArrowLeft, User, Building, Phone, Mail, Globe, MapPin, Activity } from 'lucide-react';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'react-hot-toast';

const statusColors: Record<string, string> = {
  'New': 'bg-blue-100 text-blue-800',
  'Contacted': 'bg-purple-100 text-purple-800',
  'Qualified': 'bg-yellow-100 text-yellow-800',
  'Proposal Sent': 'bg-indigo-100 text-indigo-800',
  'Negotiation': 'bg-orange-100 text-orange-800',
  'Converted': 'bg-green-100 text-green-800',
  'Lost': 'bg-red-100 text-red-800',
};

const LeadDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [isTaskOpen, setIsTaskOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Forms state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteDesc, setNoteDesc] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskPriority, setTaskPriority] = useState('Medium');

  const fetchLead = async () => {
    try {
      const res = await api.get(`/leads/${id}`);
      setLead(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLead();
  }, [id]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post(`/leads/${id}/note`, { title: noteTitle, description: noteDesc });
      toast.success('Note added successfully');
      setIsNoteOpen(false);
      setNoteTitle('');
      setNoteDesc('');
      fetchLead(); // refresh
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post(`/leads/${id}/task`, { title: taskTitle, dueDate: taskDueDate, priority: taskPriority });
      toast.success('Task added successfully');
      setIsTaskOpen(false);
      setTaskTitle('');
      setTaskDueDate('');
      setTaskPriority('Medium');
      fetchLead(); // refresh
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center py-10"><Activity className="animate-spin text-primary w-8 h-8" /></div>;
  if (!lead) return <div className="text-center py-10">Lead not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/leads')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{lead.fullName}</h1>
            <p className="text-muted-foreground">{lead.designation} at {lead.company}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[lead.status]}`}>
            {lead.status}
          </span>
          <Button>Edit Lead</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <span>{lead.email || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-muted-foreground" />
              <span>{lead.phone || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Building className="w-4 h-4 text-muted-foreground" />
              <span>{lead.company || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <span>{lead.website || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span>{lead.country || 'N/A'}</span>
            </div>
            
            <div className="pt-4 mt-4 border-t border-border">
              <h4 className="font-medium mb-2 text-sm">Additional Info</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Source:</span>
                <span className="font-medium">{lead.source}</span>
                <span className="text-muted-foreground">Priority:</span>
                <span className="font-medium">{lead.priority}</span>
                <span className="text-muted-foreground">Budget:</span>
                <span className="font-medium">${lead.budget?.toLocaleString() || '0'}</span>
                <span className="text-muted-foreground">Deal Size:</span>
                <span className="font-medium">${lead.expectedDealSize?.toLocaleString() || '0'}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass md:col-span-2">
          <CardHeader className="pb-0">
            <Tabs defaultValue="activity" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
                <TabsTrigger value="tasks">Tasks</TabsTrigger>
              </TabsList>
              <div className="mt-4 pb-4 h-[400px] overflow-y-auto pr-2">
                <TabsContent value="activity" className="m-0 space-y-4">
                  {lead.activities?.map((activity: any) => (
                    <div key={activity._id} className="flex gap-4 items-start p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="w-2 h-2 mt-2 rounded-full bg-primary flex-shrink-0" />
                      <div>
                        <p className="font-medium text-sm">{activity.action}</p>
                        <p className="text-sm text-muted-foreground">{activity.details}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(activity.createdAt), 'MMM d, yyyy h:mm a')}
                        </p>
                      </div>
                    </div>
                  ))}
                  {(!lead.activities || lead.activities.length === 0) && (
                    <p className="text-muted-foreground text-sm text-center py-4">No activity yet.</p>
                  )}
                </TabsContent>
                
                <TabsContent value="notes" className="m-0 space-y-4">
                  <Dialog open={isNoteOpen} onOpenChange={setIsNoteOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="mb-4">Add Note</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Note</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleAddNote} className="space-y-4">
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input required value={noteTitle} onChange={e => setNoteTitle(e.target.value)} placeholder="Note title" />
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Input required value={noteDesc} onChange={e => setNoteDesc(e.target.value)} placeholder="Note description..." />
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsNoteOpen(false)}>Cancel</Button>
                          <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save Note'}</Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>

                  {lead.notes?.map((note: any) => (
                    <div key={note._id} className="p-4 rounded-lg border border-border bg-card">
                      <h4 className="font-medium">{note.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{note.description}</p>
                      <div className="flex justify-between items-center mt-3 text-xs text-muted-foreground">
                        <span>By {note.createdBy?.name || 'Unknown'}</span>
                        <span>{format(new Date(note.createdAt), 'MMM d, yyyy')}</span>
                      </div>
                    </div>
                  ))}
                  {(!lead.notes || lead.notes.length === 0) && (
                    <p className="text-muted-foreground text-sm text-center py-4">No notes yet.</p>
                  )}
                </TabsContent>

                <TabsContent value="tasks" className="m-0 space-y-4">
                  <Dialog open={isTaskOpen} onOpenChange={setIsTaskOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="mb-4">Add Task</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Task</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleAddTask} className="space-y-4">
                        <div className="space-y-2">
                          <Label>Task Title</Label>
                          <Input required value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="Call prospect" />
                        </div>
                        <div className="space-y-2">
                          <Label>Due Date</Label>
                          <Input required type="date" value={taskDueDate} onChange={e => setTaskDueDate(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Priority</Label>
                          <Select value={taskPriority} onValueChange={setTaskPriority}>
                            <SelectTrigger>
                              <SelectValue placeholder="Priority" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Low">Low</SelectItem>
                              <SelectItem value="Medium">Medium</SelectItem>
                              <SelectItem value="High">High</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <DialogFooter>
                          <Button type="button" variant="outline" onClick={() => setIsTaskOpen(false)}>Cancel</Button>
                          <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save Task'}</Button>
                        </DialogFooter>
                      </form>
                    </DialogContent>
                  </Dialog>

                  {lead.tasks?.map((task: any) => (
                    <div key={task._id} className="p-4 rounded-lg border border-border flex justify-between items-center bg-card">
                      <div>
                        <h4 className="font-medium">{task.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${task.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {task.status}
                      </span>
                    </div>
                  ))}
                  {(!lead.tasks || lead.tasks.length === 0) && (
                    <p className="text-muted-foreground text-sm text-center py-4">No tasks assigned.</p>
                  )}
                </TabsContent>
              </div>
            </Tabs>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
};

export default LeadDetails;
