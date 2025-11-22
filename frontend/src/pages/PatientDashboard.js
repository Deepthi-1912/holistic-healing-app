import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Calendar, Video, Heart, TrendingUp, FileText, Utensils, LogOut, Leaf } from 'lucide-react';
import SymptomSelector from '@/components/SymptomSelector';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PatientDashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [habits, setHabits] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [dietCharts, setDietCharts] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [newAppointment, setNewAppointment] = useState({
    doctor_id: '',
    scheduled_time: '',
    notes: ''
  });

  const [newSymptom, setNewSymptom] = useState({
    symptom_name: '',
    severity: 5,
    notes: ''
  });

  const [newHabit, setNewHabit] = useState({
    habit_name: '',
    completed: false
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      const [appts, syms, habs, pres, diets, docs] = await Promise.all([
        axios.get(`${API}/appointments`, config),
        axios.get(`${API}/symptoms?patient_id=${user.id}`, config),
        axios.get(`${API}/habits?patient_id=${user.id}`, config),
        axios.get(`${API}/prescriptions`, config),
        axios.get(`${API}/diet-charts`, config),
        axios.get(`${API}/doctors`)
      ]);

      setAppointments(appts.data);
      setSymptoms(syms.data);
      setHabits(habs.data);
      setPrescriptions(pres.data);
      setDietCharts(diets.data);
      setDoctors(docs.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');

    try {
      await axios.post(`${API}/appointments`, {
        ...newAppointment,
        patient_id: user.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Appointment booked successfully!');
      setNewAppointment({ doctor_id: '', scheduled_time: '', notes: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSymptom = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');

    try {
      await axios.post(`${API}/symptoms`, {
        ...newSymptom,
        patient_id: user.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Symptom recorded!');
      setNewSymptom({ symptom_name: '', severity: 5, notes: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to record symptom');
    } finally {
      setLoading(false);
    }
  };

  const handleAddHabit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');

    try {
      await axios.post(`${API}/habits`, {
        ...newHabit,
        patient_id: user.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Habit tracked!');
      setNewHabit({ habit_name: '', completed: false });
      fetchData();
    } catch (error) {
      toast.error('Failed to track habit');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinVideoCall = (appointment) => {
    navigate(`/video-call/${appointment.id}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50" data-testid="patient-dashboard">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Leaf className="w-8 h-8 text-emerald-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Patient Portal</h1>
                <p className="text-sm text-gray-600">Welcome, {user.full_name}</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline" data-testid="logout-btn">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="appointments" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8 bg-white rounded-xl p-1">
            <TabsTrigger value="appointments" data-testid="appointments-tab">
              <Calendar className="w-4 h-4 mr-2" />
              Appointments
            </TabsTrigger>
            <TabsTrigger value="symptoms" data-testid="symptoms-tab">
              <Heart className="w-4 h-4 mr-2" />
              Symptoms
            </TabsTrigger>
            <TabsTrigger value="habits" data-testid="habits-tab">
              <TrendingUp className="w-4 h-4 mr-2" />
              Habits
            </TabsTrigger>
            <TabsTrigger value="prescriptions" data-testid="prescriptions-tab">
              <FileText className="w-4 h-4 mr-2" />
              Prescriptions
            </TabsTrigger>
            <TabsTrigger value="diet" data-testid="diet-tab">
              <Utensils className="w-4 h-4 mr-2" />
              Diet
            </TabsTrigger>
          </TabsList>

          {/* Appointments Tab */}
          <TabsContent value="appointments">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card className="p-6 glass-card rounded-2xl" data-testid="book-appointment-card">
                <h2 className="text-xl font-semibold mb-6">Book Appointment</h2>
                <form onSubmit={handleCreateAppointment} className="space-y-4">
                  <div>
                    <Label>Select Doctor</Label>
                    <Select value={newAppointment.doctor_id} onValueChange={(value) => setNewAppointment({ ...newAppointment, doctor_id: value })}>
                      <SelectTrigger data-testid="doctor-select">
                        <SelectValue placeholder="Choose a doctor" />
                      </SelectTrigger>
                      <SelectContent>
                        {doctors.map(doctor => (
                          <SelectItem key={doctor.id} value={doctor.id}>{doctor.full_name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Date & Time (EST)</Label>
                    <Input
                      type="datetime-local"
                      value={newAppointment.scheduled_time}
                      onChange={(e) => setNewAppointment({ ...newAppointment, scheduled_time: e.target.value })}
                      required
                      data-testid="appointment-datetime-input"
                    />
                  </div>
                  <div>
                    <Label>Notes (Optional)</Label>
                    <Textarea
                      value={newAppointment.notes}
                      onChange={(e) => setNewAppointment({ ...newAppointment, notes: e.target.value })}
                      placeholder="Any specific concerns..."
                      data-testid="appointment-notes-input"
                    />
                  </div>
                  <Button type="submit" className="w-full btn-primary" disabled={loading} data-testid="book-appointment-btn">
                    {loading ? 'Booking...' : 'Book Appointment'}
                  </Button>
                </form>
              </Card>

              <div className="space-y-4">
                <h2 className="text-xl font-semibold">My Appointments</h2>
                {appointments.length === 0 ? (
                  <p className="text-gray-500" data-testid="no-appointments">No appointments yet</p>
                ) : (
                  appointments.map(appt => (
                    <Card key={appt.id} className="p-4 glass-card rounded-xl" data-testid={`appointment-${appt.id}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Dr. {doctors.find(d => d.id === appt.doctor_id)?.full_name || 'Unknown'}</p>
                          <p className="text-sm text-gray-600">{new Date(appt.scheduled_time).toLocaleString('en-US', { timeZone: 'America/New_York' })}</p>
                          <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs ${appt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : appt.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                            {appt.status}
                          </span>
                        </div>
                        {appt.status === 'scheduled' && (
                          <Button onClick={() => handleJoinVideoCall(appt)} data-testid={`join-call-${appt.id}`}>
                            <Video className="w-4 h-4 mr-2" />
                            Join Call
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          {/* Symptoms Tab */}
          <TabsContent value="symptoms">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card className="p-6 glass-card rounded-2xl" data-testid="add-symptom-card">
                <h2 className="text-xl font-semibold mb-6">Record Symptom</h2>
                <form onSubmit={handleAddSymptom} className="space-y-4">
                  <div>
                    <Label>Symptom Name</Label>
                    <Input
                      value={newSymptom.symptom_name}
                      onChange={(e) => setNewSymptom({ ...newSymptom, symptom_name: e.target.value })}
                      placeholder="e.g., Headache, Fatigue"
                      required
                      data-testid="symptom-name-input"
                    />
                  </div>
                  <div>
                    <Label>Severity (1-10): {newSymptom.severity}</Label>
                    <Slider
                      value={[newSymptom.severity]}
                      onValueChange={(value) => setNewSymptom({ ...newSymptom, severity: value[0] })}
                      min={1}
                      max={10}
                      step={1}
                      className="mt-2"
                      data-testid="symptom-severity-slider"
                    />
                  </div>
                  <div>
                    <Label>Notes (Optional)</Label>
                    <Textarea
                      value={newSymptom.notes}
                      onChange={(e) => setNewSymptom({ ...newSymptom, notes: e.target.value })}
                      placeholder="Additional details..."
                      data-testid="symptom-notes-input"
                    />
                  </div>
                  <Button type="submit" className="w-full btn-primary" disabled={loading} data-testid="add-symptom-btn">
                    {loading ? 'Recording...' : 'Record Symptom'}
                  </Button>
                </form>
              </Card>

              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Symptom History</h2>
                {symptoms.length === 0 ? (
                  <p className="text-gray-500" data-testid="no-symptoms">No symptoms recorded</p>
                ) : (
                  symptoms.map(symptom => (
                    <Card key={symptom.id} className="p-4 glass-card rounded-xl" data-testid={`symptom-${symptom.id}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{symptom.symptom_name}</p>
                          <p className="text-sm text-gray-600">{new Date(symptom.recorded_at).toLocaleDateString()}</p>
                          {symptom.notes && <p className="text-sm text-gray-500 mt-1">{symptom.notes}</p>}
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-emerald-600">{symptom.severity}/10</div>
                          <p className="text-xs text-gray-500">Severity</p>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          {/* Habits Tab */}
          <TabsContent value="habits">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card className="p-6 glass-card rounded-2xl" data-testid="add-habit-card">
                <h2 className="text-xl font-semibold mb-6">Track Habit</h2>
                <form onSubmit={handleAddHabit} className="space-y-4">
                  <div>
                    <Label>Habit Name</Label>
                    <Input
                      value={newHabit.habit_name}
                      onChange={(e) => setNewHabit({ ...newHabit, habit_name: e.target.value })}
                      placeholder="e.g., Morning walk, Meditation"
                      required
                      data-testid="habit-name-input"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="completed"
                      checked={newHabit.completed}
                      onChange={(e) => setNewHabit({ ...newHabit, completed: e.target.checked })}
                      data-testid="habit-completed-checkbox"
                      className="w-4 h-4"
                    />
                    <Label htmlFor="completed">Completed today</Label>
                  </div>
                  <Button type="submit" className="w-full btn-primary" disabled={loading} data-testid="add-habit-btn">
                    {loading ? 'Tracking...' : 'Track Habit'}
                  </Button>
                </form>
              </Card>

              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Habit Log</h2>
                {habits.length === 0 ? (
                  <p className="text-gray-500" data-testid="no-habits">No habits tracked</p>
                ) : (
                  habits.map(habit => (
                    <Card key={habit.id} className="p-4 glass-card rounded-xl" data-testid={`habit-${habit.id}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{habit.habit_name}</p>
                          <p className="text-sm text-gray-600">{new Date(habit.date).toLocaleDateString()}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs ${habit.completed ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                          {habit.completed ? 'Completed' : 'Not Completed'}
                        </span>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          {/* Prescriptions Tab */}
          <TabsContent value="prescriptions">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">My Prescriptions</h2>
              {prescriptions.length === 0 ? (
                <p className="text-gray-500" data-testid="no-prescriptions">No prescriptions yet</p>
              ) : (
                prescriptions.map(prescription => (
                  <Card key={prescription.id} className="p-6 glass-card rounded-2xl" data-testid={`prescription-${prescription.id}`}>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Medicine</p>
                        <p className="font-semibold text-lg">{prescription.medicine_name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Potency</p>
                        <p className="font-medium">{prescription.potency}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Dosage</p>
                        <p className="font-medium">{prescription.dosage}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Duration</p>
                        <p className="font-medium">{prescription.duration}</p>
                      </div>
                      {prescription.repertory_reference && (
                        <div className="md:col-span-2">
                          <p className="text-sm text-gray-500">Repertory Reference</p>
                          <p className="font-medium">{prescription.repertory_reference}</p>
                        </div>
                      )}
                      {prescription.notes && (
                        <div className="md:col-span-2">
                          <p className="text-sm text-gray-500">Notes</p>
                          <p className="text-gray-700">{prescription.notes}</p>
                        </div>
                      )}
                      <div className="md:col-span-2">
                        <p className="text-xs text-gray-400">Prescribed on {new Date(prescription.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Diet Tab */}
          <TabsContent value="diet">
            <div className="space-y-8">
              {/* Daily Compliance Tracker */}
              <Card className="p-6 glass-card rounded-2xl" data-testid="diet-compliance-tracker">
                <h2 className="text-xl font-semibold mb-6">Daily Diet Compliance</h2>
                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <div className="bg-orange-50 p-4 rounded-xl border-2 border-orange-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <input
                        type="checkbox"
                        id="morning-check"
                        className="w-5 h-5 text-emerald-600"
                        data-testid="morning-compliance"
                      />
                      <label htmlFor="morning-check" className="text-sm font-semibold text-orange-700">
                        Morning / ఉదయం ✓
                      </label>
                    </div>
                    <p className="text-xs text-gray-600">Mark if you followed breakfast plan</p>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-xl border-2 border-yellow-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <input
                        type="checkbox"
                        id="afternoon-check"
                        className="w-5 h-5 text-emerald-600"
                        data-testid="afternoon-compliance"
                      />
                      <label htmlFor="afternoon-check" className="text-sm font-semibold text-yellow-700">
                        Afternoon / మధ్యాహ్నం ✓
                      </label>
                    </div>
                    <p className="text-xs text-gray-600">Mark if you followed lunch plan</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-xl border-2 border-purple-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <input
                        type="checkbox"
                        id="evening-check"
                        className="w-5 h-5 text-emerald-600"
                        data-testid="evening-compliance"
                      />
                      <label htmlFor="evening-check" className="text-sm font-semibold text-purple-700">
                        Evening / సాయంత్రం ✓
                      </label>
                    </div>
                    <p className="text-xs text-gray-600">Mark if you followed dinner plan</p>
                  </div>
                </div>
                <Button 
                  onClick={async () => {
                    const token = localStorage.getItem('token');
                    const today = new Date().toISOString().split('T')[0];
                    try {
                      await axios.post(`${API}/diet-compliance`, {
                        patient_id: user.id,
                        date: today,
                        morning: document.getElementById('morning-check').checked,
                        afternoon: document.getElementById('afternoon-check').checked,
                        evening: document.getElementById('evening-check').checked,
                        notes: ''
                      }, {
                        headers: { Authorization: `Bearer ${token}` }
                      });
                      toast.success('Diet compliance saved!');
                    } catch (error) {
                      toast.error('Failed to save compliance');
                    }
                  }}
                  className="w-full btn-primary"
                  data-testid="save-compliance-btn"
                >
                  Save Today's Compliance
                </Button>
              </Card>

              {/* Diet Plans */}
              <div className="space-y-4">
                <h2 className="text-xl font-semibold">My Diet Plans</h2>
                {dietCharts.length === 0 ? (
                  <p className="text-gray-500" data-testid="no-diet-charts">No diet plans yet</p>
                ) : (
                  dietCharts.map(diet => (
                    <Card key={diet.id} className="p-6 glass-card rounded-2xl" data-testid={`diet-${diet.id}`}>
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="bg-orange-50 p-4 rounded-xl">
                            <p className="text-sm font-semibold text-orange-700 mb-2">Breakfast / ఉదయం</p>
                            <p className="text-gray-700">{diet.breakfast}</p>
                          </div>
                          <div className="bg-yellow-50 p-4 rounded-xl">
                            <p className="text-sm font-semibold text-yellow-700 mb-2">Lunch / మధ్యాహ్నం</p>
                            <p className="text-gray-700">{diet.lunch}</p>
                          </div>
                          <div className="bg-purple-50 p-4 rounded-xl">
                            <p className="text-sm font-semibold text-purple-700 mb-2">Dinner / సాయంత్రం</p>
                            <p className="text-gray-700">{diet.dinner}</p>
                          </div>
                        </div>
                        {diet.snacks && (
                          <div className="bg-pink-50 p-4 rounded-xl">
                            <p className="text-sm font-semibold text-pink-700 mb-2">Snacks / చిరుతిండి</p>
                            <p className="text-gray-700">{diet.snacks}</p>
                          </div>
                        )}
                        <div className="grid md:grid-cols-2 gap-4 mt-4">
                          <div className="bg-red-50 p-4 rounded-xl">
                            <p className="text-sm font-semibold text-red-700 mb-2">Foods to Avoid / తినకూడనివి</p>
                            <p className="text-gray-700">{diet.foods_to_avoid}</p>
                          </div>
                          <div className="bg-green-50 p-4 rounded-xl">
                            <p className="text-sm font-semibold text-green-700 mb-2">Foods to Include / తినవలసినవి</p>
                            <p className="text-gray-700">{diet.foods_to_include}</p>
                          </div>
                        </div>
                        {diet.notes && (
                          <div className="bg-blue-50 p-4 rounded-xl mt-4">
                            <p className="text-sm font-semibold text-blue-700 mb-2">Additional Notes / అదనపు గమనికలు</p>
                            <p className="text-gray-700">{diet.notes}</p>
                          </div>
                        )}
                        <p className="text-xs text-gray-400 mt-4">Created on {new Date(diet.created_at).toLocaleDateString()}</p>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default PatientDashboard;
