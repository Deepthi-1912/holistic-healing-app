import React, { useState } from 'react';
import { toast } from 'sonner';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, User, MessageSquare, Clock, BookOpen, Heart, Users as UsersIcon, Activity, Brain, Repeat, Stethoscope, Beaker, Target, Utensils } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CaseHistoryForm = ({ patients, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [caseData, setCaseData] = useState({
    patient_id: '',
    chief_complaint: '',
    present_complaints: '',
    duration: '',
    history_present_illness: '',
    past_medical_history: '',
    family_history: '',
    personal_history: '',
    general_symptoms: '',
    mental_emotional_state: '',
    modalities: '',
    physical_examination: '',
    lab_reports: '',
    provisional_diagnosis: '',
    diet_plan: '',
    status: 'active'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');

    try {
      await axios.post(`${API}/cases`, caseData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Case history created successfully!');
      setCaseData({
        patient_id: '',
        chief_complaint: '',
        present_complaints: '',
        duration: '',
        history_present_illness: '',
        past_medical_history: '',
        family_history: '',
        personal_history: '',
        general_symptoms: '',
        mental_emotional_state: '',
        modalities: '',
        physical_examination: '',
        lab_reports: '',
        provisional_diagnosis: '',
        diet_plan: '',
        status: 'active'
      });
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error('Failed to create case history');
    } finally {
      setLoading(false);
    }
  };

  const FormSection = ({ icon: Icon, title, children }) => (
    <div className="space-y-4 p-6 bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200 shadow-sm">
      <div className="flex items-center space-x-3 mb-4">
        <div className="p-2 bg-emerald-100 rounded-lg">
          <Icon className="w-5 h-5 text-emerald-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>
      {children}
    </div>
  );

  return (
    <Card className="p-8 glass-card rounded-3xl max-w-6xl mx-auto" data-testid="case-history-form">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">📋 Case History</h2>
        <p className="text-gray-600">Comprehensive patient case documentation</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient Information */}
        <FormSection icon={User} title="Patient Information">
          <div>
            <Label>Select Patient *</Label>
            <Select 
              value={caseData.patient_id} 
              onValueChange={(value) => setCaseData({ ...caseData, patient_id: value })}
            >
              <SelectTrigger data-testid="case-patient-select">
                <SelectValue placeholder="Choose a patient" />
              </SelectTrigger>
              <SelectContent>
                {patients.map(patient => (
                  <SelectItem key={patient.id} value={patient.id}>{patient.full_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </FormSection>

        {/* Chief Complaints */}
        <FormSection icon={MessageSquare} title="Chief Complaints">
          <div>
            <Label>Chief Complaint *</Label>
            <Input
              value={caseData.chief_complaint}
              onChange={(e) => setCaseData({ ...caseData, chief_complaint: e.target.value })}
              placeholder="Main presenting complaint"
              required
              data-testid="chief-complaint-input"
            />
          </div>
          <div>
            <Label>Present Complaints (Detailed)</Label>
            <Textarea
              value={caseData.present_complaints}
              onChange={(e) => setCaseData({ ...caseData, present_complaints: e.target.value })}
              placeholder="Detailed description of current complaints..."
              rows={4}
              data-testid="present-complaints-input"
            />
          </div>
          <div>
            <Label>Duration</Label>
            <Input
              value={caseData.duration}
              onChange={(e) => setCaseData({ ...caseData, duration: e.target.value })}
              placeholder="e.g., 2 weeks, 3 months"
              data-testid="duration-input"
            />
          </div>
        </FormSection>

        {/* History of Present Illness */}
        <FormSection icon={BookOpen} title="History of Present Illness">
          <Textarea
            value={caseData.history_present_illness}
            onChange={(e) => setCaseData({ ...caseData, history_present_illness: e.target.value })}
            placeholder="Detailed progression of current illness, onset, course, associated factors..."
            rows={5}
            data-testid="hpi-input"
          />
        </FormSection>

        {/* Past Medical History */}
        <FormSection icon={FileText} title="Past Medical History">
          <Textarea
            value={caseData.past_medical_history}
            onChange={(e) => setCaseData({ ...caseData, past_medical_history: e.target.value })}
            placeholder="Previous illnesses, surgeries, hospitalizations, chronic conditions..."
            rows={4}
            data-testid="pmh-input"
          />
        </FormSection>

        {/* Family History */}
        <FormSection icon={UsersIcon} title="Family History">
          <Textarea
            value={caseData.family_history}
            onChange={(e) => setCaseData({ ...caseData, family_history: e.target.value })}
            placeholder="Family history of diseases, hereditary conditions..."
            rows={3}
            data-testid="family-history-input"
          />
        </FormSection>

        {/* Personal History */}
        <FormSection icon={Activity} title="Personal History">
          <Textarea
            value={caseData.personal_history}
            onChange={(e) => setCaseData({ ...caseData, personal_history: e.target.value })}
            placeholder="Lifestyle, diet, exercise, sleep patterns, addictions (smoking, alcohol), occupation, stress..."
            rows={4}
            data-testid="personal-history-input"
          />
        </FormSection>

        {/* General Symptoms */}
        <FormSection icon={Heart} title="General Symptoms">
          <Textarea
            value={caseData.general_symptoms}
            onChange={(e) => setCaseData({ ...caseData, general_symptoms: e.target.value })}
            placeholder="Sleep quality, appetite, thirst, bowel habits, bladder habits, thermal preference (hot/cold sensitivity), perspiration..."
            rows={4}
            data-testid="general-symptoms-input"
          />
        </FormSection>

        {/* Mental/Emotional State */}
        <FormSection icon={Brain} title="Mental/Emotional State">
          <Textarea
            value={caseData.mental_emotional_state}
            onChange={(e) => setCaseData({ ...caseData, mental_emotional_state: e.target.value })}
            placeholder="Mood, anxiety, stress levels, mental clarity, emotional well-being, fears, personality traits..."
            rows={4}
            data-testid="mental-emotional-input"
          />
        </FormSection>

        {/* Modalities */}
        <FormSection icon={Repeat} title="Modalities">
          <Textarea
            value={caseData.modalities}
            onChange={(e) => setCaseData({ ...caseData, modalities: e.target.value })}
            placeholder="Factors that aggravate or relieve symptoms (time of day, weather, position, movement, eating, etc.)..."
            rows={4}
            data-testid="modalities-input"
          />
        </FormSection>

        {/* Physical Examination */}
        <FormSection icon={Stethoscope} title="Physical Examination / General Appearance">
          <Textarea
            value={caseData.physical_examination}
            onChange={(e) => setCaseData({ ...caseData, physical_examination: e.target.value })}
            placeholder="General appearance, vital signs, systemic examination findings..."
            rows={4}
            data-testid="physical-exam-input"
          />
        </FormSection>

        {/* Laboratory Reports */}
        <FormSection icon={Beaker} title="Laboratory & Diagnostic Reports">
          <Textarea
            value={caseData.lab_reports}
            onChange={(e) => setCaseData({ ...caseData, lab_reports: e.target.value })}
            placeholder="Lab test results, imaging reports, diagnostic findings (if any)..."
            rows={3}
            data-testid="lab-reports-input"
          />
        </FormSection>

        {/* Provisional Diagnosis */}
        <FormSection icon={Target} title="Provisional Diagnosis">
          <Textarea
            value={caseData.provisional_diagnosis}
            onChange={(e) => setCaseData({ ...caseData, provisional_diagnosis: e.target.value })}
            placeholder="Preliminary diagnosis based on history and examination..."
            rows={3}
            required
            data-testid="diagnosis-input"
          />
        </FormSection>

        {/* Diet Recommendations */}
        <FormSection icon={Utensils} title="Diet Recommendations">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
            <p className="text-sm text-amber-800">
              💡 Patient will check off diet compliance daily in their dashboard
            </p>
          </div>
          <Label>Diet Plan / ఆహార ప్రణాళిక</Label>
          <Textarea
            value={caseData.diet_plan}
            onChange={(e) => setCaseData({ ...caseData, diet_plan: e.target.value })}
            placeholder="Morning: ...&#10;Afternoon: ...&#10;Evening: ...&#10;&#10;Foods to avoid: ...&#10;Special instructions: ..."
            rows={6}
            data-testid="diet-plan-input"
          />
        </FormSection>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4 pt-6">
          <Button 
            type="submit" 
            className="px-8 py-6 text-lg btn-primary" 
            disabled={loading}
            data-testid="submit-case-btn"
          >
            {loading ? 'Creating Case History...' : 'Create Case History'}
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default CaseHistoryForm;
