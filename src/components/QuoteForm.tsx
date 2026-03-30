import { useState, FocusEvent } from 'react';
import { FormData } from '../lib/types';
import { clsx } from 'clsx';
import { AlertCircle } from 'lucide-react';

interface Props {
  initialData: Partial<FormData>;
  onSubmit: (data: Partial<FormData>) => void;
}

export function QuoteForm({ initialData, onSubmit }: Props) {
  const [formData, setFormData] = useState<Partial<FormData>>({
    name: '',
    email: '',
    phone: '',
    windowCount: 1,
    doorCount: 0,
    windowSize: 'Standard (up to 36×48)',
    doorType: 'N/A — windows only',
    trimPreference: 'Standard Trim',
    notes: '',
    ...initialData
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormData, boolean>>>({});

  const validateField = (name: keyof FormData, value: any): string | undefined => {
    switch (name) {
      case 'name':
        return !value ? 'Full name is required.' : undefined;
      case 'email':
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'Valid email is required.' : undefined;
      case 'phone':
        return !/^\d{10,}$/.test((value || '').replace(/\D/g, '')) ? 'Phone number must be at least 10 digits.' : undefined;
      case 'windowCount':
        return (value < 0 || value > 30) ? 'Windows must be between 0 and 30.' : undefined;
      case 'doorCount':
        return (value < 0 || value > 15) ? 'Doors must be between 0 and 15.' : undefined;
      default:
        return undefined;
    }
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name as keyof FormData, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'number' ? Number(value) : value;
    
    setFormData(prev => ({ ...prev, [name]: val }));
    
    if (touched[name as keyof FormData]) {
      const error = validateField(name as keyof FormData, val);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleRadioChange = (val: string) => {
    setFormData(prev => ({ ...prev, trimPreference: val as any }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all fields
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    let hasError = false;
    
    (Object.keys(formData) as Array<keyof FormData>).forEach(key => {
      const err = validateField(key, formData[key]);
      if (err) {
        newErrors[key] = err;
        hasError = true;
      }
    });

    setErrors(newErrors);
    setTouched((Object.keys(formData) as Array<keyof FormData>).reduce((acc, curr) => {
      acc[curr] = true;
      return acc;
    }, {} as Partial<Record<keyof FormData, boolean>>));

    if (!hasError) {
      const windows = Number(formData.windowCount ?? 0);
      const doors = Number(formData.doorCount ?? 0);
      if (windows === 0 && doors === 0) {
        setErrors(prev => ({ ...prev, windowCount: 'You need at least 1 window or door.' }));
        setTouched(prev => ({ ...prev, windowCount: true }));
        return;
      }
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto w-full">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 space-y-5">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Your Details</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name || ''}
              onChange={handleChange}
              onBlur={handleBlur}
              className={clsx(
                "w-full px-4 py-3 rounded-lg border text-base outline-none transition-shadow",
                errors.name && touched.name ? "border-red-300 focus:ring-2 focus:ring-red-200 focus:border-red-500" : "border-gray-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              )}
              placeholder="John Doe"
            />
            {errors.name && touched.name && <p className="mt-1 text-sm text-red-500 flex items-center"><AlertCircle className="w-4 h-4 mr-1"/>{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                className={clsx(
                  "w-full px-4 py-3 rounded-lg border text-base outline-none transition-shadow",
                  errors.email && touched.email ? "border-red-300 focus:ring-2 focus:ring-red-200 focus:border-red-500" : "border-gray-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                )}
                placeholder="john@example.com"
              />
              {errors.email && touched.email && <p className="mt-1 text-sm text-red-500 flex items-center"><AlertCircle className="w-4 h-4 mr-1"/>{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone || ''}
                onChange={handleChange}
                onBlur={handleBlur}
                className={clsx(
                  "w-full px-4 py-3 rounded-lg border text-base outline-none transition-shadow",
                  errors.phone && touched.phone ? "border-red-300 focus:ring-2 focus:ring-red-200 focus:border-red-500" : "border-gray-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                )}
                placeholder="(555) 555-5555"
              />
              {errors.phone && touched.phone && <p className="mt-1 text-sm text-red-500 flex items-center"><AlertCircle className="w-4 h-4 mr-1"/>{errors.phone}</p>}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-5 mt-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Scope</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Windows *</label>
              <input
                type="number"
                name="windowCount"
                min="0"
                max="30"
                value={formData.windowCount}
                onChange={handleChange}
                onBlur={handleBlur}
                className={clsx(
                  "w-full px-4 py-3 rounded-lg border text-base outline-none transition-shadow",
                  errors.windowCount && touched.windowCount ? "border-red-300 focus:ring-2 focus:ring-red-200 focus:border-red-500" : "border-gray-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                )}
              />
              {errors.windowCount && touched.windowCount && <p className="mt-1 text-sm text-red-500 flex items-center"><AlertCircle className="w-4 h-4 mr-1"/>{errors.windowCount}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Window Size</label>
              <select
                name="windowSize"
                value={formData.windowSize}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-base outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-shadow"
              >
                <option value="Standard (up to 36×48)">Standard (up to 36×48)</option>
                <option value="Large (up to 48×72)">Large (up to 48×72)</option>
                <option value="Oversized / Custom">Oversized / Custom</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Doors *</label>
              <input
                type="number"
                name="doorCount"
                min="0"
                max="15"
                value={formData.doorCount}
                onChange={handleChange}
                onBlur={handleBlur}
                className={clsx(
                  "w-full px-4 py-3 rounded-lg border text-base outline-none transition-shadow",
                  errors.doorCount && touched.doorCount ? "border-red-300 focus:ring-2 focus:ring-red-200 focus:border-red-500" : "border-gray-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                )}
              />
              {errors.doorCount && touched.doorCount && <p className="mt-1 text-sm text-red-500 flex items-center"><AlertCircle className="w-4 h-4 mr-1"/>{errors.doorCount}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Door Type</label>
              <select
                name="doorType"
                value={formData.doorType}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-base outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-shadow"
              >
                <option value="N/A — windows only">N/A — windows only</option>
                <option value="Entry Door">Entry Door</option>
                <option value="Sliding Door">Sliding Door</option>
                <option value="French Door">French Door</option>
              </select>
            </div>
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">Trim Preference</label>
            <div className="space-y-2">
              {['Standard Trim', 'Custom Trim', 'No Trim / Trim Not Needed'].map((option) => (
                <label key={option} className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <input
                    type="radio"
                    name="trimPreference"
                    value={option}
                    checked={formData.trimPreference === option}
                    onChange={() => handleRadioChange(option)}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-900">{option}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes (Optional)</label>
            <textarea
              name="notes"
              value={formData.notes || ''}
              onChange={handleChange}
              rows={3}
              maxLength={500}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 text-base outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-shadow resize-none"
              placeholder="Anything else we should know?"
            />
          </div>
        </div>
      </div>
      
      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl shadow-md transition-colors active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-blue-200 flex items-center justify-center text-lg"
      >
        Next: Upload Photos &rarr;
      </button>
    </form>
  );
}
