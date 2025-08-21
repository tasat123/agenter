import { useState } from "react";
import { ChevronLeft, Check } from "lucide-react";
import { useLocation } from "wouter";
import { useTravelStore } from "../store/travel-store";
import { INTEREST_OPTIONS, BUDGET_OPTIONS, PACE_OPTIONS, WALKING_OPTIONS } from "../data/mock-data";
import { translations, type Language } from "../lib/translations";
import { Input } from "@/components/ui/input";

export function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [, setLocation] = useLocation();
  const { onboardingData, updateOnboardingData, completeOnboarding, currentLanguage, setCurrentLanguage } = useTravelStore();

  const totalSteps = 5; // Name+Lang, Interests, Preferences, Summary, Finish
  const t = translations[currentLanguage];

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    // Set default destination if not set
    if (!onboardingData.destination) {
      updateOnboardingData({ destination: 'Barcelona' });
    }
    completeOnboarding();
    setLocation('/chat');
  };

  const handleLanguageChange = (language: Language) => {
    updateOnboardingData({ language });
    setCurrentLanguage(language);
  };

  const toggleInterest = (interestId: string) => {
    const currentInterests = onboardingData.interests || [];
    const updated = currentInterests.includes(interestId)
      ? currentInterests.filter(id => id !== interestId)
      : [...currentInterests, interestId];
    updateOnboardingData({ interests: updated });
  };

  const renderStepIndicator = () => (
    <div className="flex justify-center mt-4">
      <div className="flex space-x-2">
        {Array.from({ length: totalSteps }, (_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full ${
              i + 1 === currentStep ? 'gradient-blue-pink' : 
              i + 1 < currentStep ? 'gradient-blue-pink' : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );

  const canProceed = () => {
    switch (currentStep) {
      case 1: return onboardingData.name?.trim() && onboardingData.language;
      case 2: return onboardingData.interests && onboardingData.interests.length > 0;
      case 3: return onboardingData.budget && onboardingData.pace && onboardingData.walkingPreference;
      case 4: return true; // Summary step
      case 5: return true; // Finish step
      default: return false;
    }
  };

  return (
    <div className="fixed inset-0 bg-white z-50 flex flex-col">
      {/* Step 1: Name & Language */}
      {currentStep === 1 && (
        <div className="flex-1 flex flex-col">
          <div className="flex-1 p-6 flex flex-col justify-center">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{t.welcome}</h1>
              <p className="text-gray-600 text-lg">{t.letsGetStarted}</p>
            </div>

            <div className="space-y-6 max-w-sm mx-auto w-full">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t.yourName}
                </label>
                <Input
                  type="text"
                  placeholder={t.namePlaceholder}
                  value={onboardingData.name || ''}
                  onChange={(e) => updateOnboardingData({ name: e.target.value })}
                  className="text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t.preferredLanguage}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleLanguageChange('en')}
                    className={`border-2 rounded-lg p-3 text-center cursor-pointer transition-colors ${
                      onboardingData.language === 'en'
                        ? 'border-blue-500 gradient-blue-pink-subtle'
                        : 'border-gray-300 hover:border-blue-500'
                    }`}
                  >
                    <p className="font-medium">English</p>
                  </button>
                  <button
                    onClick={() => handleLanguageChange('es')}
                    className={`border-2 rounded-lg p-3 text-center cursor-pointer transition-colors ${
                      onboardingData.language === 'es'
                        ? 'border-blue-500 gradient-blue-pink-subtle'
                        : 'border-gray-300 hover:border-blue-500'
                    }`}
                  >
                    <p className="font-medium">Español</p>
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="w-full gradient-blue-pink text-white py-4 rounded-xl font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {t.next}
            </button>
            {renderStepIndicator()}
          </div>
        </div>
      )}

      {/* Step 2: Interests */}
      {currentStep === 2 && (
        <div className="flex-1 flex flex-col">
          <div className="p-6 flex-1">
            <button
              onClick={handleBack}
              className="mb-6 text-gray-600 hover:text-blue-600 transition-colors flex items-center"
            >
              <ChevronLeft className="w-5 h-5 mr-1" />
              {t.back}
            </button>

            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.whatInterestsYou}</h2>
              <p className="text-gray-600">{t.selectInterests}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {INTEREST_OPTIONS.map((interest) => (
                <div
                  key={interest.id}
                  onClick={() => toggleInterest(interest.id)}
                  className={`border-2 rounded-lg p-4 text-center cursor-pointer transition-colors ${
                    onboardingData.interests?.includes(interest.id)
                      ? 'border-blue-500 gradient-blue-pink-subtle'
                      : 'border-gray-200 hover:border-blue-500'
                  }`}
                >
                  <i className={`fas ${interest.icon} text-2xl mb-2 ${
                    onboardingData.interests?.includes(interest.id) ? 'text-blue-600' : 'text-gray-600'
                  }`}></i>
                  <p className="font-medium text-sm">{interest.name}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="p-6">
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="w-full gradient-blue-pink text-white py-4 rounded-xl font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {t.next}
            </button>
            {renderStepIndicator()}
          </div>
        </div>
      )}

      {/* Step 3: Travel Preferences */}
      {currentStep === 3 && (
        <div className="flex-1 flex flex-col">
          <div className="p-6 flex-1">
            <button
              onClick={handleBack}
              className="mb-6 text-gray-600 hover:text-blue-600 transition-colors flex items-center"
            >
              <ChevronLeft className="w-5 h-5 mr-1" />
              {t.back}
            </button>

            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{t.travelPreferences}</h2>
              <p className="text-gray-600">Tell us your preferences</p>
            </div>

            <div className="space-y-6">
              {/* Budget */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t.budget}
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {BUDGET_OPTIONS.map((budget) => (
                    <div
                      key={budget.id}
                      onClick={() => updateOnboardingData({ budget: budget.id as any })}
                      className={`border-2 rounded-lg p-3 text-center cursor-pointer transition-colors ${
                        onboardingData.budget === budget.id
                          ? 'border-blue-500 gradient-blue-pink-subtle'
                          : 'border-gray-300 hover:border-blue-500'
                      }`}
                    >
                      <i className={`fas ${budget.icon} text-lg mb-2 ${
                        onboardingData.budget === budget.id ? 'text-blue-600' : 'text-gray-600'
                      }`}></i>
                      <p className="font-medium text-sm">{budget.name}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pace */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t.pace}
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {PACE_OPTIONS.map((pace) => (
                    <div
                      key={pace.id}
                      onClick={() => updateOnboardingData({ pace: pace.id as any })}
                      className={`border-2 rounded-lg p-3 text-center cursor-pointer transition-colors ${
                        onboardingData.pace === pace.id
                          ? 'border-blue-500 gradient-blue-pink-subtle'
                          : 'border-gray-300 hover:border-blue-500'
                      }`}
                    >
                      <i className={`fas ${pace.icon} text-lg mb-2 ${
                        onboardingData.pace === pace.id ? 'text-blue-600' : 'text-gray-600'
                      }`}></i>
                      <p className="font-medium text-sm">{pace.name}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Walking Preference */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t.walkingPreference}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {WALKING_OPTIONS.map((walking) => (
                    <div
                      key={walking.id}
                      onClick={() => updateOnboardingData({ walkingPreference: walking.id as any })}
                      className={`border-2 rounded-lg p-3 text-center cursor-pointer transition-colors ${
                        onboardingData.walkingPreference === walking.id
                          ? 'border-blue-500 gradient-blue-pink-subtle'
                          : 'border-gray-300 hover:border-blue-500'
                      }`}
                    >
                      <i className={`fas ${walking.icon} text-lg mb-2 ${
                        onboardingData.walkingPreference === walking.id ? 'text-blue-600' : 'text-gray-600'
                      }`}></i>
                      <p className="font-medium text-sm">{walking.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="w-full gradient-blue-pink text-white py-4 rounded-xl font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {t.next}
            </button>
            {renderStepIndicator()}
          </div>
        </div>
      )}

      {/* Step 4: Summary */}
      {currentStep === 4 && (
        <div className="flex-1 flex flex-col">
          <div className="p-6 flex-1">
            <button
              onClick={handleBack}
              className="mb-6 text-gray-600 hover:text-blue-600 transition-colors flex items-center"
            >
              <ChevronLeft className="w-5 h-5 mr-1" />
              {t.back}
            </button>

            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Perfect!</h2>
              <p className="text-gray-600">Here's your travel profile</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 space-y-4">
              <div>
                <span className="text-sm text-gray-600">Name:</span>
                <p className="font-semibold">{onboardingData.name}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Language:</span>
                <p className="font-semibold">{onboardingData.language === 'es' ? 'Español' : 'English'}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Interests:</span>
                <p className="font-semibold">
                  {onboardingData.interests?.map(id => 
                    INTEREST_OPTIONS.find(i => i.id === id)?.name
                  ).join(', ')}
                </p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Budget:</span>
                <p className="font-semibold">
                  {BUDGET_OPTIONS.find(b => b.id === onboardingData.budget)?.name}
                </p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Pace:</span>
                <p className="font-semibold">
                  {PACE_OPTIONS.find(p => p.id === onboardingData.pace)?.name}
                </p>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <button
              onClick={handleNext}
              className="w-full gradient-blue-pink text-white py-4 rounded-xl font-semibold text-lg shadow-lg"
            >
              {t.next}
            </button>
            {renderStepIndicator()}
          </div>
        </div>
      )}

      {/* Step 5: Finish */}
      {currentStep === 5 && (
        <div className="flex-1 flex flex-col justify-center items-center text-center p-6">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-pink-500 rounded-full flex items-center justify-center mb-8">
            <Check className="w-12 h-12 text-white" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t.allSet}</h1>
          <p className="text-gray-600 text-lg mb-12 max-w-sm">{t.allSetMessage}</p>
          
          <button
            onClick={handleComplete}
            className="w-full max-w-sm gradient-blue-pink text-white py-4 rounded-xl font-semibold text-lg shadow-lg"
          >
            {t.startTour}
          </button>
        </div>
      )}
    </div>
  );
}