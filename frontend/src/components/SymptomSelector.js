import React, { useState } from 'react';
import { toast } from 'sonner';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { 
  Thermometer, Heart, Brain, Pill, UtensilsCrossed, Bed, 
  Wind, Droplets, PersonStanding, Bone, Orbit, Snowflake,
  Zap, BrainCircuit, Moon, CircleDot, ShowerHead, 
  Activity, Clock, LucideIcon
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const symptoms = [
  { id: 'fever', name: 'Fever', telugu: 'జ్వరం', icon: Thermometer, color: 'red' },
  { id: 'chest_pain', name: 'Chest Pain', telugu: 'ఛాతీ నొప్పి', icon: Heart, color: 'red' },
  { id: 'headache', name: 'Headache', telugu: 'తలనొప్పి', icon: Brain, color: 'purple' },
  { id: 'nausea', name: 'Nausea', telugu: 'వాంతులు', icon: Pill, color: 'green' },
  { id: 'loss_appetite', name: 'Loss of Appetite', telugu: 'ఆకలి లేకపోవడం', icon: UtensilsCrossed, color: 'orange' },
  { id: 'fatigue', name: 'Fatigue', telugu: 'అలసట', icon: Bed, color: 'blue' },
  { id: 'shortness_breath', name: 'Shortness of Breath', telugu: 'ఊపిరి ఆడకపోవడం', icon: Wind, color: 'cyan' },
  { id: 'sweating', name: 'Excessive Sweating', telugu: 'అధిక చెమట', icon: Droplets, color: 'blue' },
  { id: 'body_pain', name: 'Body Pain', telugu: 'శరీర నొప్పి', icon: PersonStanding, color: 'pink' },
  { id: 'joint_pain', name: 'Joint Pain', telugu: 'కీళ్ల నొప్పి', icon: Bone, color: 'orange' },
  { id: 'dizziness', name: 'Dizziness', telugu: 'తలతిరగడం', icon: Orbit, color: 'purple' },
  { id: 'chills', name: 'Chills', telugu: 'వణుకు', icon: Snowflake, color: 'blue' },
  { id: 'weakness', name: 'Weakness', telugu: 'బలహీనత', icon: Zap, color: 'yellow' },
  { id: 'anxiety', name: 'Anxiety', telugu: 'ఆందోళన', icon: BrainCircuit, color: 'indigo' },
  { id: 'insomnia', name: 'Insomnia', telugu: 'నిద్ర రాకపోవడం', icon: Moon, color: 'indigo' },
  { id: 'stomach_ache', name: 'Stomach Ache', telugu: 'కడుపు నొప్పి', icon: CircleDot, color: 'yellow' },
  { id: 'vomiting', name: 'Vomiting', telugu: 'వాంతులు', icon: ShowerHead, color: 'green' },
  { id: 'diarrhea', name: 'Diarrhea', telugu: 'విరేచనాలు', icon: Activity, color: 'brown' },
  { id: 'constipation', name: 'Constipation', telugu: 'మలబద్ధకం', icon: Clock, color: 'amber' },
  { id: 'cough', name: 'Cough', telugu: 'దగ్గు', icon: Wind, color: 'teal' }
];

const SymptomSelector = ({ userId, onSuccess }) => {
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [currentSymptom, setCurrentSymptom] = useState(null);
  const [severity, setSeverity] = useState(5);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleSymptom = (symptom) => {
    if (selectedSymptoms.find(s => s.id === symptom.id)) {
      setSelectedSymptoms(selectedSymptoms.filter(s => s.id !== symptom.id));
      if (currentSymptom?.id === symptom.id) {
        setCurrentSymptom(null);
      }
    } else {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
      setCurrentSymptom(symptom);
    }
  };

  const handleSubmit = async () => {
    if (selectedSymptoms.length === 0) {
      toast.error('Please select at least one symptom');
      return;
    }

    setLoading(true);
    const token = localStorage.getItem('token');

    try {
      // Submit each selected symptom
      for (const symptom of selectedSymptoms) {
        await axios.post(`${API}/symptoms`, {
          patient_id: userId,
          symptom_name: `${symptom.name} / ${symptom.telugu}`,
          severity: severity,
          notes: notes
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      toast.success('లక్షణాలు నమోదు చేయబడ్డాయి! / Symptoms recorded!');
      setSelectedSymptoms([]);
      setCurrentSymptom(null);
      setSeverity(5);
      setNotes('');
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error('Failed to record symptoms');
    } finally {
      setLoading(false);
    }
  };

  const getColorClasses = (color, isSelected) => {
    const colors = {
      red: isSelected ? 'bg-red-100 border-red-500 border-2' : 'bg-red-50 hover:bg-red-100 border-red-200',
      purple: isSelected ? 'bg-purple-100 border-purple-500 border-2' : 'bg-purple-50 hover:bg-purple-100 border-purple-200',
      green: isSelected ? 'bg-green-100 border-green-500 border-2' : 'bg-green-50 hover:bg-green-100 border-green-200',
      orange: isSelected ? 'bg-orange-100 border-orange-500 border-2' : 'bg-orange-50 hover:bg-orange-100 border-orange-200',
      blue: isSelected ? 'bg-blue-100 border-blue-500 border-2' : 'bg-blue-50 hover:bg-blue-100 border-blue-200',
      cyan: isSelected ? 'bg-cyan-100 border-cyan-500 border-2' : 'bg-cyan-50 hover:bg-cyan-100 border-cyan-200',
      pink: isSelected ? 'bg-pink-100 border-pink-500 border-2' : 'bg-pink-50 hover:bg-pink-100 border-pink-200',
      yellow: isSelected ? 'bg-yellow-100 border-yellow-500 border-2' : 'bg-yellow-50 hover:bg-yellow-100 border-yellow-200',
      indigo: isSelected ? 'bg-indigo-100 border-indigo-500 border-2' : 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200',
      teal: isSelected ? 'bg-teal-100 border-teal-500 border-2' : 'bg-teal-50 hover:bg-teal-100 border-teal-200',
      amber: isSelected ? 'bg-amber-100 border-amber-500 border-2' : 'bg-amber-50 hover:bg-amber-100 border-amber-200',
      brown: isSelected ? 'bg-amber-100 border-amber-500 border-2' : 'bg-amber-50 hover:bg-amber-100 border-amber-200'
    };
    return colors[color] || colors.blue;
  };

  const getIconColorClasses = (color) => {
    const colors = {
      red: 'text-red-600',
      purple: 'text-purple-600',
      green: 'text-green-600',
      orange: 'text-orange-600',
      blue: 'text-blue-600',
      cyan: 'text-cyan-600',
      pink: 'text-pink-600',
      yellow: 'text-yellow-600',
      indigo: 'text-indigo-600',
      teal: 'text-teal-600',
      amber: 'text-amber-600',
      brown: 'text-amber-600'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="space-y-6" data-testid="symptom-selector">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Select Your Symptoms / మీ లక్షణాలను ఎంచుకోండి
        </h2>
        <p className="text-gray-600">
          Tap on the images that match how you're feeling
        </p>
        <p className="text-gray-600 text-sm">
          మీరు ఎలా ఫీల్ అవుతున్నారో చిత్రాలపై క్లిక్ చేయండి
        </p>
      </div>

      {/* Symptom Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {symptoms.map(symptom => {
          const Icon = symptom.icon;
          const isSelected = selectedSymptoms.find(s => s.id === symptom.id);
          
          return (
            <Card
              key={symptom.id}
              className={`p-4 cursor-pointer transition-all duration-200 hover:shadow-lg ${getColorClasses(symptom.color, isSelected)}`}
              onClick={() => toggleSymptom(symptom)}
              data-testid={`symptom-${symptom.id}`}
            >
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="relative">
                  <Icon className={`w-12 h-12 ${getIconColorClasses(symptom.color)}`} />
                  {isSelected && (
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">✓</span>
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <p className="font-semibold text-sm text-gray-900">{symptom.name}</p>
                  <p className="text-xs text-gray-600 mt-1">{symptom.telugu}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Selected Symptoms Details */}
      {selectedSymptoms.length > 0 && (
        <Card className="p-6 glass-card rounded-2xl" data-testid="symptom-details">
          <h3 className="text-lg font-semibold mb-4">
            Selected Symptoms / ఎంచుకున్న లక్షణాలు ({selectedSymptoms.length})
          </h3>
          
          <div className="flex flex-wrap gap-2 mb-6">
            {selectedSymptoms.map(symptom => (
              <span
                key={symptom.id}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-emerald-100 text-emerald-700"
              >
                {symptom.name} / {symptom.telugu}
              </span>
            ))}
          </div>

          <div className="space-y-4">
            <div>
              <Label>Severity / తీవ్రత (1-10): {severity}</Label>
              <div className="flex items-center space-x-4 mt-2">
                <span className="text-sm text-gray-500 w-16">Mild / తక్కువ</span>
                <Slider
                  value={[severity]}
                  onValueChange={(value) => setSeverity(value[0])}
                  min={1}
                  max={10}
                  step={1}
                  className="flex-1"
                  data-testid="severity-slider"
                />
                <span className="text-sm text-gray-500 w-20">Severe / ఎక్కువ</span>
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>1</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5</span>
                <span>6</span>
                <span>7</span>
                <span>8</span>
                <span>9</span>
                <span>10</span>
              </div>
            </div>

            <div>
              <Label>Additional Notes / అదనపు గమనికలు (Optional)</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional details about your symptoms... / మీ లక్షణాల గురించి ఏవైనా అదనపు వివరాలు..."
                rows={3}
                data-testid="symptom-notes"
              />
            </div>

            <Button
              onClick={handleSubmit}
              className="w-full btn-primary text-lg py-6"
              disabled={loading}
              data-testid="submit-symptoms-btn"
            >
              {loading ? 'Recording... / రికార్డింగ్...' : 'Record Symptoms / లక్షణాలను నమోదు చేయండి'}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default SymptomSelector;
