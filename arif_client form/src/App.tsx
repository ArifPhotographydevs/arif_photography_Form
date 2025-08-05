
import React, { useState } from 'react';
import { Camera, Mail, Phone, MapPin, Calendar, Users, Instagram, Facebook, Twitter, Check, ArrowRight, ArrowLeft, Heart, Music, Palette, Star, Gift, Crown, Flower } from 'lucide-react';

// --- 1. API Endpoint Configuration ---
const API_ENDPOINT = 'https://0htgd5xyr9.execute-api.eu-north-1.amazonaws.com/leadsFormData';

// --- 2. Corrected FormData Interface to match Backend ---
interface FormData {
  selectedEvents: string[];
  eventDetails: {
    [key: string]: {
      date: string;
      location: string;
      time: string;
      duration: string;
      guests: string;
      notes: string;
    };
  };
  personalInfo: {
    brideName: string;
    groomName: string;
    email: string;
    phoneNumber: string;
    contactMethod: string;
  };
}

const eventTypes = [
  { id: 'engagement', name: 'ENGAGEMENT', icon: Heart, color: 'bg-pink-100 text-pink-600' },
  { id: 'wedding', name: 'WEDDING', icon: Crown, color: 'bg-red-100 text-red-600' },
  { id: 'pre-wedding', name: 'PRE-WEDDING', icon: Camera, color: 'bg-purple-100 text-purple-600' },
  { id: 'sangeet', name: 'SANGEET', icon: Music, color: 'bg-blue-100 text-blue-600' },
  { id: 'mehendi', name: 'MEHENDI', icon: Palette, color: 'bg-green-100 text-green-600' },
  { id: 'haldi', name: 'HALDI', icon: Star, color: 'bg-yellow-100 text-yellow-600' },
  { id: 'reception', name: 'RECEPTION', icon: Gift, color: 'bg-indigo-100 text-indigo-600' },
  { id: 'ring-ceremony', name: 'RING CEREMONY', icon: Flower, color: 'bg-orange-100 text-orange-600' },
  { id: 'cocktail', name: 'COCKTAIL PARTY', icon: Users, color: 'bg-teal-100 text-teal-600' },
  { id: 'baby-shower', name: 'BABY SHOWER', icon: Heart, color: 'bg-pink-100 text-pink-600' },
  { id: 'birthday', name: 'BIRTHDAY', icon: Gift, color: 'bg-purple-100 text-purple-600' },
  { id: 'anniversary', name: 'ANNIVERSARY', icon: Crown, color: 'bg-red-100 text-red-600' }
];

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  
  // --- 3. Corrected Initial State ---
  const [formData, setFormData] = useState<FormData>({
    selectedEvents: [],
    eventDetails: {},
    personalInfo: {
      brideName: '',
      groomName: '',
      email: '',
      phoneNumber: '',
      contactMethod: 'Phone' // Default value
    }
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const totalSteps = 5; // 1. Bride, 2. Groom, 3. Contact, 4. Events, 5. Details

  const handleEventSelection = (eventId: string) => {
    const newSelectedEvents = formData.selectedEvents.includes(eventId)
      ? formData.selectedEvents.filter(id => id !== eventId)
      : [...formData.selectedEvents, eventId];
    
    setFormData(prev => ({
      ...prev,
      selectedEvents: newSelectedEvents
    }));
  };

  const handleEventDetailChange = (eventId: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      eventDetails: {
        ...prev.eventDetails,
        [eventId]: {
          ...(prev.eventDetails[eventId] || {}), // Initialize if not exists
          [field]: value
        }
      }
    }));
  };

  const handlePersonalInfoChange = (field: keyof FormData['personalInfo'], value: string) => {
    setFormData(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value
      }
    }));
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceedFromEventSelection = () => {
    return formData.selectedEvents.length > 0;
  };

  const canProceedFromEventDetails = () => {
    if (formData.selectedEvents.length === 0) return false;
    return formData.selectedEvents.every(eventId => {
      const details = formData.eventDetails[eventId];
      return details && details.date && details.location && details.time;
    });
  };

  // --- 4. Corrected Validation Logic for each step ---
  const canProceedFromStep = () => {
    const { brideName, groomName, email, phoneNumber } = formData.personalInfo;
    
    switch (currentStep) {
      case 1: // Bride name
        return brideName.trim() !== '';
      case 2: // Groom name  
        return groomName.trim() !== '';
      case 3: // Contact Info
        return email.trim() !== '' && /\S+@\S+\.\S+/.test(email) && phoneNumber.trim() !== '';
      case 4: // Event selection
        return canProceedFromEventSelection();
      case 5: // Event details
        return canProceedFromEventDetails();
      default:
        return false;
    }
  };

  // --- 5. Integrated handleSubmit Function ---
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError('');

    // A. Prepare the data payload in the format expected by the Lambda function
    const eventDetailsForApi = formData.selectedEvents.map(eventId => ({
        eventType: eventId,
        date: formData.eventDetails[eventId]?.date || '',
        location: formData.eventDetails[eventId]?.location || '',
        time: formData.eventDetails[eventId]?.time || '',
        duration: formData.eventDetails[eventId]?.duration || '',
        guests: formData.eventDetails[eventId]?.guests || '',
        notes: formData.eventDetails[eventId]?.notes || '',
    }));

    const payload = {
        selectedEvents: formData.selectedEvents,
        eventDetails: eventDetailsForApi,
        personalInfo: formData.personalInfo
    };

    try {
      // B. Send the request to the API endpoint
      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'An unknown error occurred.');
      }
      
      // C. Handle success
      console.log('Submission successful:', result);
      setSubmitSuccess(true);

    } catch (error) {
      // D. Handle errors
      console.error('Submission error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit the form. Please try again.';
      setSubmitError(errorMessage);
      // Optional: a user-friendly alert
      alert(`Error: ${errorMessage}`);
    } finally {
      // E. Reset submitting state
      setIsSubmitting(false);
    }
  };


  const renderBrideName = () => (
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Let's Get Started!</h2>
        <p className="text-gray-600 mb-8">What is the bride's name?</p>
        <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-3">Bride's Full Name *</label>
          <input
            type="text"
            value={formData.personalInfo.brideName}
            onChange={(e) => handlePersonalInfoChange('brideName', e.target.value)}
            placeholder="Enter bride's full name"
            className="w-full px-4 py-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>
  );

  const renderGroomName = () => (
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">And the Groom's Name?</h2>
        <p className="text-gray-600 mb-8">Now, please enter the groom's name.</p>
        <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-3">Groom's Full Name *</label>
          <input
            type="text"
            value={formData.personalInfo.groomName}
            onChange={(e) => handlePersonalInfoChange('groomName', e.target.value)}
            placeholder="Enter groom's full name"
            className="w-full px-4 py-4 text-lg border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>
  );

  // --- 6. Consolidated Contact Info Step ---
  const renderContactInfo = () => (
    <div>
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">How can we reach you?</h2>
          <p className="text-gray-600">Please provide your contact details.</p>
        </div>
        <div className="max-w-2xl mx-auto bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
              <input
                type="email"
                value={formData.personalInfo.email}
                onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                placeholder="your.email@example.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
              <input
                type="tel"
                value={formData.personalInfo.phoneNumber}
                onChange={(e) => handlePersonalInfoChange('phoneNumber', e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Preferred Contact Method *</label>
              <div className="flex space-x-6">
                <label className="flex items-center">
                  <input
                    type="radio" name="contactMethod" value="Email"
                    checked={formData.personalInfo.contactMethod === 'Email'}
                    onChange={(e) => handlePersonalInfoChange('contactMethod', e.target.value)}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Email</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio" name="contactMethod" value="Phone"
                    checked={formData.personalInfo.contactMethod === 'Phone'}
                    onChange={(e) => handlePersonalInfoChange('contactMethod', e.target.value)}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Phone</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
  );

  const renderEventSelection = () => (
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">What events do you want us to cover?</h2>
        <p className="text-gray-600 mb-8">Select all that apply.</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {eventTypes.map((event) => {
            const Icon = event.icon;
            const isSelected = formData.selectedEvents.includes(event.id);
            return (
              <button key={event.id} onClick={() => handleEventSelection(event.id)}
                className={`p-4 rounded-xl border-2 transition-all duration-200 ${ isSelected ? 'border-blue-500 bg-blue-50 shadow-lg scale-105' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50' }`}
              >
                <div className={`w-12 h-12 rounded-lg mx-auto mb-3 flex items-center justify-center ${event.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <p className="font-medium text-gray-800 text-sm">{event.name}</p>
                {isSelected && (<div className="mt-2"><Check className="w-5 h-5 text-blue-600 mx-auto" /></div>)}
              </button>
            );
          })}
        </div>
      </div>
  );

  const renderEventDetails = () => (
      <div>
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Event Details</h2>
          <p className="text-gray-600">Please provide details for each selected event.</p>
        </div>
        <div className="space-y-8 max-w-4xl mx-auto">
          {formData.selectedEvents.map(eventId => {
            const event = eventTypes.find(e => e.id === eventId);
            const details = formData.eventDetails[eventId] || {};
            const Icon = event?.icon || Calendar;

            return (
              <div key={eventId} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                <div className="flex items-center mb-6">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 ${event?.color}`}><Icon className="w-5 h-5" /></div>
                  <h3 className="text-xl font-semibold text-gray-800">{event?.name}</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Event Date *</label>
                    <input type="date" value={details.date || ''} onChange={(e) => handleEventDetailChange(eventId, 'date', e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Event Time *</label>
                    <input type="time" value={details.time || ''} onChange={(e) => handleEventDetailChange(eventId, 'time', e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
                    <input type="text" value={details.location || ''} onChange={(e) => handleEventDetailChange(eventId, 'location', e.target.value)} placeholder="Event venue or city" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                    <select value={details.duration || ''} onChange={(e) => handleEventDetailChange(eventId, 'duration', e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                      <option value="">Select duration</option><option value="2-hours">2 Hours</option><option value="4-hours">4 Hours</option><option value="6-hours">6 Hours</option><option value="full-day">Full Day</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Expected Guests</label>
                    <select value={details.guests || ''} onChange={(e) => handleEventDetailChange(eventId, 'guests', e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                      <option value="">Select guest count</option><option value="0-50">0-50</option><option value="50-100">50-100</option><option value="100-200">100-200</option><option value="200-500">200-500</option><option value="500+">500+</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Special Notes</label>
                    <textarea value={details.notes || ''} onChange={(e) => handleEventDetailChange(eventId, 'notes', e.target.value)} placeholder="Any special requirements..." rows={3} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
  );

  if (submitSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><Check className="w-8 h-8 text-green-600" /></div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Thank You!</h2>
          <p className="text-gray-600 mb-6">Your enquiry has been submitted. We'll get back to you within 24 hours.</p>
          <button onClick={() => window.location.reload()} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">Submit Another Enquiry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50">
      <header className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-orange-500 rounded-lg flex items-center justify-center"><Camera className="w-6 h-6 text-white" /></div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Photography Enquiry</h1>
                <p className="text-sm text-gray-600">Step {currentStep} of {totalSteps}</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-2">
              <div className="w-64 bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-600 to-orange-500 h-2 rounded-full transition-all duration-300" style={{ width: `${(currentStep / totalSteps) * 100}%` }}></div>
              </div>
              <span className="text-sm text-gray-600 ml-2">{Math.round((currentStep / totalSteps) * 100)}%</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden min-h-[600px]">
          <div className="p-8 sm:p-12">
            {/* --- 7. Updated Step Rendering Logic --- */}
            {currentStep === 1 && renderBrideName()}
            {currentStep === 2 && renderGroomName()}
            {currentStep === 3 && renderContactInfo()}
            {currentStep === 4 && renderEventSelection()}
            {currentStep === 5 && renderEventDetails()}

            <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-200">
              <button onClick={prevStep} disabled={currentStep === 1} className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all ${currentStep === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}><ArrowLeft className="w-4 h-4 mr-2" /> Previous</button>
              {currentStep < totalSteps ? (
                <button onClick={nextStep} disabled={!canProceedFromStep()} className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all ${!canProceedFromStep() ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-orange-500 text-white hover:from-blue-700 hover:to-orange-600 shadow-lg hover:shadow-xl transform hover:scale-105'}`}>Next <ArrowRight className="w-4 h-4 ml-2" /></button>
              ) : (
                <button onClick={handleSubmit} disabled={!canProceedFromEventDetails() || isSubmitting} className={`flex items-center px-8 py-3 rounded-lg font-medium transition-all ${!canProceedFromEventDetails() || isSubmitting ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transform hover:scale-105'}`}>
                  {isSubmitting ? (<><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Submitting...</>) : ('Submit Enquiry')}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
           {/* Footer content remains the same */}
        </div>
      </footer>
    </div>
  );
}

export default App;