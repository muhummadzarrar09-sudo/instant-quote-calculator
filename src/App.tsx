import { useState, useEffect } from 'react';
import { ProgressBar } from './components/ProgressBar';
import { QuoteForm } from './components/QuoteForm';
import { PhotoUpload } from './components/PhotoUpload';
import { PricingResult } from './components/PricingResult';
import { CalendlyEmbed } from './components/CalendlyEmbed';
import { calculateEstimateAPI, createCheckoutAPI } from './lib/api';
import { FormData, EstimateResult } from './lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle, Phone, Mail } from 'lucide-react';

export default function App() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<FormData>>({});
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      setIsSuccess(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleDetailsSubmit = (data: Partial<FormData>) => {
    setFormData(prev => ({ ...prev, ...data }));
    setStep(2);
  };

  const handlePhotoUpload = (type: 'interior' | 'exterior', url: string) => {
    setFormData(prev => ({
      ...prev,
      [type === 'interior' ? 'interiorPhotoUrl' : 'exteriorPhotoUrl']: url
    }));
  };

  const handleCalculateEstimate = async () => {
    setCalculating(true);
    setPageError(null);
    try {
      const result = await calculateEstimateAPI(formData as FormData);
      setEstimate(result);
      setSubmissionId(result.submissionId);
      setStep(3);
    } catch (err) {
      console.error('Failed to calculate estimate', err);
      setPageError('Something went wrong saving your submission. Please try again.');
    } finally {
      setCalculating(false);
    }
  };

  const handleCheckout = async () => {
    if (!submissionId || !formData.email) return;
    setCheckoutLoading(true);
    setPageError(null);
    try {
      const { url } = await createCheckoutAPI(submissionId, formData.email);
      window.location.href = url;
    } catch (err) {
      console.error('Failed to create checkout session', err);
      setPageError('Payment setup failed. Please try again.');
      setCheckoutLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white max-w-lg w-full rounded-2xl shadow-sm border border-gray-100 p-8 text-center"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">You're All Set!</h1>
          <p className="text-gray-600 mb-8">We'll see you at your scheduled appointment.</p>
          
          <div className="bg-gray-50 rounded-xl p-6 text-left space-y-3 mb-8 border border-gray-100">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Measurement fee</span>
              <span className="font-semibold text-green-600 flex items-center">
                Paid <CheckCircle className="w-4 h-4 ml-1" />
              </span>
            </div>
          </div>
          
          <div className="border-t border-gray-100 pt-6">
            <p className="text-sm text-gray-500 mb-4">Questions?</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm font-medium text-gray-700">
              <a href="tel:5555555555" className="flex items-center hover:text-blue-600 transition-colors">
                <Phone className="w-4 h-4 mr-2" /> (555) 555-5555
              </a>
              <span className="hidden sm:inline text-gray-300">|</span>
              <a href="mailto:info@example.com" className="flex items-center hover:text-blue-600 transition-colors">
                <Mail className="w-4 h-4 mr-2" /> info@example.com
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const photosComplete = formData.interiorPhotoUrl && formData.exteriorPhotoUrl;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="font-bold text-xl tracking-tight text-blue-600 flex items-center">
            <span className="bg-blue-600 text-white p-1.5 rounded-lg mr-2">
              <Phone className="w-4 h-4" />
            </span>
            InstantQuote
          </div>
          <a href="tel:5555555555" className="text-sm font-semibold text-gray-600 hover:text-blue-600 transition-colors">
            (555) 555-5555
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12 w-full">
        {pageError && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between">
            <span>{pageError}</span>
            <button onClick={() => setPageError(null)} className="ml-4 text-red-400 hover:text-red-600 font-bold text-lg leading-none">×</button>
          </div>
        )}
        <ProgressBar currentStep={step} onStepClick={(s) => setStep(s)} />

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-8">
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-3">Get Your Instant Quote</h1>
                <p className="text-gray-500 max-w-xl mx-auto">Fill out a few details about your home and we'll calculate an instant price estimate for your windows and doors.</p>
              </div>
              <QuoteForm initialData={formData} onSubmit={handleDetailsSubmit} />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Photos</h2>
                <p className="text-gray-500 text-sm">We need to see the current condition to provide an accurate estimate.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-100">
                <PhotoUpload 
                  label="Interior Photo" 
                  onUploadComplete={(url) => handlePhotoUpload('interior', url)} 
                />
                <PhotoUpload 
                  label="Exterior Photo" 
                  onUploadComplete={(url) => handlePhotoUpload('exterior', url)} 
                />
              </div>

              <button
                onClick={handleCalculateEstimate}
                disabled={!photosComplete || calculating}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl shadow-md transition-colors flex items-center justify-center text-lg"
              >
                {calculating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Calculating...
                  </>
                ) : (
                  'Get My Estimate \u2192'
                )}
              </button>
            </motion.div>
          )}

          {step === 3 && estimate && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <PricingResult 
                estimate={estimate} 
                windowCount={formData.windowCount || 0}
                doorCount={formData.doorCount || 0}
                onNext={() => setStep(4)}
              />
            </motion.div>
          )}

          {step === 4 && estimate && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="max-w-3xl mx-auto space-y-8"
            >
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between shadow-sm text-center sm:text-left gap-4">
                <div>
                  <p className="text-sm font-medium text-blue-800 mb-1">Your Estimate Range</p>
                  <p className="text-2xl font-bold text-blue-900">
                    ${estimate.estimateLow.toLocaleString()} &mdash; ${estimate.estimateHigh.toLocaleString()}
                  </p>
                </div>
                <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-blue-100 text-sm font-medium text-blue-800">
                  Step 1 of 2: Schedule Measurement
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 text-center sm:text-left">1. Pick a Time</h3>
                <CalendlyEmbed 
                  url={import.meta.env.VITE_CALENDLY_URL || 'https://calendly.com/your-calendly-link'} 
                  prefillEmail={formData.email} 
                />
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-green-500" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">2. Secure Your Appointment</h3>
                <p className="text-gray-500 mb-6 text-sm sm:text-base">
                  A fully refundable $49 measurement fee is required to confirm your appointment. This fee is credited toward your installation cost if you proceed.
                </p>
                
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                  <div className="text-left w-full sm:w-auto">
                    <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold mb-1">Measurement Fee</p>
                    <p className="text-3xl font-extrabold text-gray-900">$49<span className="text-lg text-gray-400 font-medium">.00</span></p>
                  </div>
                  
                  <button
                    onClick={handleCheckout}
                    disabled={checkoutLoading}
                    className="w-full sm:w-auto min-w-[200px] bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold py-4 px-8 rounded-xl shadow-md transition-colors flex items-center justify-center text-lg active:scale-[0.98]"
                  >
                    {checkoutLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      'Pay $49 Now \u2192'
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
