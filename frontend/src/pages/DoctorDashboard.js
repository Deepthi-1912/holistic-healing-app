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
import { Calendar, Video, Users, FileText, Utensils, LogOut, Leaf, FolderOpen } from 'lucide-react';
import CaseHistoryForm from '@/components/CaseHistoryForm';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DoctorDashboard = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(false);

  // Form states
  const [newPrescription, setNewPrescription] = useState({
    patient_id: '',
    appointment_id: '',
    medicine_name: '',
    potency: '',
    dosage: '',
    duration: '',
    repertory_reference: '',
    notes: ''
  });

  const [newDietChart, setNewDietChart] = useState({
    patient_id: '',
    breakfast: '',
    lunch: '',
    dinner: '',
    snacks: '',
    foods_to_avoid: '',
    foods_to_include: '',
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      const [appts, pats, caseData] = await Promise.all([
        axios.get(`${API}/appointments`, config),
        axios.get(`${API}/patients`, config),
        axios.get(`${API}/cases`, config)
      ]);

      setAppointments(appts.data);
      setPatients(pats.data);
      setCases(caseData.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    }
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');

    try {
      await axios.post(`${API}/prescriptions`, {
        ...newPrescription,
        doctor_id: user.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Prescription created successfully!');
      setNewPrescription({
        patient_id: '',
        appointment_id: '',
        medicine_name: '',
        potency: '',
        dosage: '',
        duration: '',
        repertory_reference: '',
        notes: ''
      });
    } catch (error) {
      toast.error('Failed to create prescription');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDietChart = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');

    try {
      await axios.post(`${API}/diet-charts`, {
        ...newDietChart,
        doctor_id: user.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Diet chart created successfully!');
      setNewDietChart({
        patient_id: '',
        breakfast: '',
        lunch: '',
        dinner: '',
        snacks: '',
        foods_to_avoid: '',
        foods_to_include: '',
        notes: ''
      });
    } catch (error) {
      toast.error('Failed to create diet chart');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinVideoCall = (appointment) => {
    navigate(`/video-call/${appointment.id}`);
  };

  const handleUpdateAppointmentStatus = async (appointmentId, status) => {
    const token = localStorage.getItem('token');
    try {
      await axios.patch(`${API}/appointments/${appointmentId}/status?status=${status}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Status updated!');
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50" data-testid="doctor-dashboard">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Leaf className="w-8 h-8 text-emerald-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Doctor Portal</h1>
                <p className="text-sm text-gray-600">Dr. {user.full_name}</p>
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
            <TabsTrigger value="patients" data-testid="patients-tab">
              <Users className="w-4 h-4 mr-2" />
              Patients
            </TabsTrigger>
            <TabsTrigger value="cases" data-testid="cases-tab">
              <FolderOpen className="w-4 h-4 mr-2" />
              Cases
            </TabsTrigger>
            <TabsTrigger value="prescriptions" data-testid="prescriptions-tab">
              <FileText className="w-4 h-4 mr-2" />
              Prescriptions
            </TabsTrigger>
            <TabsTrigger value="diet" data-testid="diet-tab">
              <Utensils className="w-4 h-4 mr-2" />
              Diet Charts
            </TabsTrigger>
          </TabsList>

          {/* Appointments Tab */}
          <TabsContent value="appointments">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Today's Appointments</h2>
              {appointments.length === 0 ? (
                <p className="text-gray-500" data-testid="no-appointments">No appointments scheduled</p>
              ) : (
                appointments.map(appt => (
                  <Card key={appt.id} className="p-6 glass-card rounded-2xl" data-testid={`appointment-${appt.id}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-lg">
                          {patients.find(p => p.id === appt.patient_id)?.full_name || 'Unknown Patient'}
                        </p>
                        <p className="text-sm text-gray-600">{new Date(appt.scheduled_time).toLocaleString('en-US', { timeZone: 'America/New_York' })}</p>
                        {appt.notes && <p className="text-sm text-gray-500 mt-2">{appt.notes}</p>}
                        <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs ${appt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' : appt.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                          {appt.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {appt.status === 'scheduled' && (
                          <>
                            <Button onClick={() => handleJoinVideoCall(appt)} data-testid={`join-call-${appt.id}`}>
                              <Video className="w-4 h-4 mr-2" />
                              Join Call
                            </Button>
                            <Button 
                              onClick={() => handleUpdateAppointmentStatus(appt.id, 'completed')} 
                              variant="outline"
                              data-testid={`complete-${appt.id}`}
                            >
                              Complete
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Patients Tab */}
          <TabsContent value="patients">
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">My Patients</h2>
              {patients.length === 0 ? (
                <p className="text-gray-500" data-testid="no-patients">No patients yet</p>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {patients.map(patient => (
                    <Card key={patient.id} className="p-4 glass-card rounded-xl" data-testid={`patient-${patient.id}`}>
                      <div className="text-center">
                        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Users className="w-8 h-8 text-emerald-600" />
                        </div>
                        <p className="font-semibold">{patient.full_name}</p>
                        <p className="text-sm text-gray-600">{patient.email}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Cases Tab */}
          <TabsContent value="cases">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Case Management</h2>
              </div>
              
              <CaseHistoryForm patients={patients} onSuccess={fetchData} />
              
              <div className="mt-8">
                <h3 className="text-lg font-semibold mb-4">Recent Cases</h3>
                {cases.length === 0 ? (
                  <p className="text-gray-500" data-testid="no-cases">No cases created yet</p>
                ) : (
                  <div className="space-y-4">
                    {cases.map(caseItem => (
                      <Card key={caseItem.id} className="p-6 glass-card rounded-2xl" data-testid={`case-${caseItem.id}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <p className="font-semibold text-lg">
                                {patients.find(p => p.id === caseItem.patient_id)?.full_name || 'Unknown Patient'}
                              </p>
                              <span className={`px-3 py-1 rounded-full text-xs ${caseItem.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                {caseItem.status}
                              </span>
                            </div>
                            <div className="space-y-2">
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Chief Complaint:</span> {caseItem.chief_complaint}
                              </p>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Duration:</span> {caseItem.duration}
                              </p>
                              <p className="text-sm text-gray-600">
                                <span className="font-medium">Diagnosis:</span> {caseItem.provisional_diagnosis}
                              </p>
                              <p className="text-xs text-gray-400 mt-2">
                                Created on {new Date(caseItem.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Prescriptions Tab */}
          <TabsContent value="prescriptions">
            <Card className="p-6 glass-card rounded-2xl" data-testid="create-prescription-card">
              <h2 className="text-xl font-semibold mb-6">Create Prescription</h2>
              <form onSubmit={handleCreatePrescription} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Patient</Label>
                    <Select value={newPrescription.patient_id} onValueChange={(value) => setNewPrescription({ ...newPrescription, patient_id: value })}>
                      <SelectTrigger data-testid="prescription-patient-select">
                        <SelectValue placeholder="Select patient" />
                      </SelectTrigger>
                      <SelectContent>
                        {patients.map(patient => (
                          <SelectItem key={patient.id} value={patient.id}>{patient.full_name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Medicine Name</Label>
                    <Input
                      value={newPrescription.medicine_name}
                      onChange={(e) => setNewPrescription({ ...newPrescription, medicine_name: e.target.value })}
                      placeholder="e.g., Arnica Montana"
                      required
                      data-testid="prescription-medicine-input"
                    />
                  </div>
                  <div>
                    <Label>Potency</Label>
                    <Input
                      value={newPrescription.potency}
                      onChange={(e) => setNewPrescription({ ...newPrescription, potency: e.target.value })}
                      placeholder="e.g., 30C, 200C"
                      required
                      data-testid="prescription-potency-input"
                    />
                  </div>
                  <div>
                    <Label>Dosage</Label>
                    <Input
                      value={newPrescription.dosage}
                      onChange={(e) => setNewPrescription({ ...newPrescription, dosage: e.target.value })}
                      placeholder="e.g., 3 pills twice daily"
                      required
                      data-testid="prescription-dosage-input"
                    />
                  </div>
                  <div>
                    <Label>Duration</Label>
                    <Input
                      value={newPrescription.duration}
                      onChange={(e) => setNewPrescription({ ...newPrescription, duration: e.target.value })}
                      placeholder="e.g., 2 weeks"
                      required
                      data-testid="prescription-duration-input"
                    />
                  </div>
                  <div>
                    <Label>Repertory Reference (Optional)</Label>
                    <Input
                      value={newPrescription.repertory_reference}
                      onChange={(e) => setNewPrescription({ ...newPrescription, repertory_reference: e.target.value })}
                      placeholder="e.g., Kent's Repertory"
                      data-testid="prescription-repertory-input"
                    />
                  </div>
                </div>
                <div>
                  <Label>Notes (Optional)</Label>
                  <Textarea
                    value={newPrescription.notes}
                    onChange={(e) => setNewPrescription({ ...newPrescription, notes: e.target.value })}
                    placeholder="Additional instructions..."
                    data-testid="prescription-notes-input"
                  />
                </div>
                <Button type="submit" className="w-full btn-primary" disabled={loading} data-testid="create-prescription-btn">
                  {loading ? 'Creating...' : 'Create Prescription'}
                </Button>
              </form>
            </Card>
          </TabsContent>

          {/* Diet Charts Tab */}
          <TabsContent value="diet">
            <Card className="p-6 glass-card rounded-2xl" data-testid="create-diet-card">
              <h2 className="text-xl font-semibold mb-6">Create Diet Chart</h2>
              <form onSubmit={handleCreateDietChart} className="space-y-4">
                <div>
                  <Label>Patient</Label>
                  <Select value={newDietChart.patient_id} onValueChange={(value) => setNewDietChart({ ...newDietChart, patient_id: value })}>
                    <SelectTrigger data-testid="diet-patient-select">
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map(patient => (
                        <SelectItem key={patient.id} value={patient.id}>{patient.full_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label>Breakfast</Label>
                    <Textarea
                      value={newDietChart.breakfast}
                      onChange={(e) => setNewDietChart({ ...newDietChart, breakfast: e.target.value })}
                      placeholder="Breakfast recommendations..."
                      required
                      data-testid="diet-breakfast-input"
                    />
                  </div>
                  <div>
                    <Label>Lunch</Label>
                    <Textarea
                      value={newDietChart.lunch}
                      onChange={(e) => setNewDietChart({ ...newDietChart, lunch: e.target.value })}
                      placeholder="Lunch recommendations..."
                      required
                      data-testid="diet-lunch-input"
                    />
                  </div>
                  <div>
                    <Label>Dinner</Label>
                    <Textarea
                      value={newDietChart.dinner}
                      onChange={(e) => setNewDietChart({ ...newDietChart, dinner: e.target.value })}
                      placeholder="Dinner recommendations..."
                      required
                      data-testid="diet-dinner-input"
                    />
                  </div>
                </div>
                <div>
                  <Label>Snacks (Optional)</Label>
                  <Textarea
                    value={newDietChart.snacks}
                    onChange={(e) => setNewDietChart({ ...newDietChart, snacks: e.target.value })}
                    placeholder="Snack recommendations..."
                    data-testid="diet-snacks-input"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Foods to Avoid</Label>
                    <Textarea
                      value={newDietChart.foods_to_avoid}
                      onChange={(e) => setNewDietChart({ ...newDietChart, foods_to_avoid: e.target.value })}
                      placeholder="Foods to avoid..."
                      required
                      data-testid="diet-avoid-input"
                    />
                  </div>
                  <div>
                    <Label>Foods to Include</Label>
                    <Textarea
                      value={newDietChart.foods_to_include}
                      onChange={(e) => setNewDietChart({ ...newDietChart, foods_to_include: e.target.value })}
                      placeholder="Foods to include..."
                      required
                      data-testid="diet-include-input"
                    />
                  </div>
                </div>
                <div>
                  <Label>Notes (Optional)</Label>
                  <Textarea
                    value={newDietChart.notes}
                    onChange={(e) => setNewDietChart({ ...newDietChart, notes: e.target.value })}
                    placeholder="Additional dietary notes..."
                    data-testid="diet-notes-input"
                  />
                </div>
                <Button type="submit" className="w-full btn-primary" disabled={loading} data-testid="create-diet-btn">
                  {loading ? 'Creating...' : 'Create Diet Chart'}
                </Button>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default DoctorDashboard;
