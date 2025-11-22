import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Calendar, Heart, Video, TrendingUp, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-300 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-teal-300 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center space-y-8">
            <div className="flex items-center justify-center space-x-3 mb-6" data-testid="hero-header">
              <Leaf className="w-12 h-12 text-emerald-600" />
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900">
                Holistic Healing
              </h1>
            </div>
            
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto" data-testid="hero-subtitle">
              Experience personalized homeopathic care with online consultations, symptom tracking, and comprehensive health management
            </p>
            
            <div className="flex items-center justify-center gap-4 mt-8">
              <Button 
                onClick={() => navigate('/auth')} 
                className="px-8 py-6 text-lg bg-emerald-600 hover:bg-emerald-700 rounded-full"
                data-testid="get-started-btn"
              >
                Get Started
              </Button>
              <Button 
                onClick={() => navigate('/auth')} 
                variant="outline" 
                className="px-8 py-6 text-lg border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50 rounded-full"
                data-testid="sign-in-btn"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-16 text-gray-900" data-testid="features-title">
          Comprehensive Care Features
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<Video className="w-10 h-10 text-emerald-600" />}
            title="Video Consultations"
            description="Connect with homeopathic doctors through secure video calls"
          />
          <FeatureCard 
            icon={<Calendar className="w-10 h-10 text-teal-600" />}
            title="Easy Scheduling"
            description="Book appointments in EST timezone with 30-minute slots"
          />
          <FeatureCard 
            icon={<Heart className="w-10 h-10 text-rose-600" />}
            title="Symptom Tracking"
            description="Monitor your symptoms daily with severity ratings"
          />
          <FeatureCard 
            icon={<TrendingUp className="w-10 h-10 text-blue-600" />}
            title="Habit Monitoring"
            description="Track daily habits and lifestyle changes"
          />
          <FeatureCard 
            icon={<Stethoscope className="w-10 h-10 text-purple-600" />}
            title="Prescriptions"
            description="Receive detailed homeopathic prescriptions with potency and dosage"
          />
          <FeatureCard 
            icon={<Leaf className="w-10 h-10 text-green-600" />}
            title="Diet Plans"
            description="Get personalized meal plans and dietary recommendations"
          />
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 py-20">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6" data-testid="cta-title">
            Start Your Healing Journey Today
          </h2>
          <p className="text-lg text-emerald-50 mb-8">
            Join thousands who trust holistic homeopathic care
          </p>
          <Button 
            onClick={() => navigate('/auth')} 
            className="px-10 py-6 text-lg bg-white text-emerald-600 hover:bg-gray-50 rounded-full"
            data-testid="cta-join-btn"
          >
            Join Now
          </Button>
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => {
  return (
    <div className="glass-card rounded-3xl p-8 card-hover" data-testid={`feature-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex flex-col items-start space-y-4">
        <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl">
          {icon}
        </div>
        <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  );
};

export default LandingPage;
