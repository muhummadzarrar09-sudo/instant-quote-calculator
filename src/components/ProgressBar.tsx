import { Check } from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

const steps = [
  { id: 1, label: 'Your Details' },
  { id: 2, label: 'Photos' },
  { id: 3, label: 'Your Estimate' },
  { id: 4, label: 'Book & Pay' }
];

interface Props {
  currentStep: number;
  onStepClick: (step: number) => void;
}

export function ProgressBar({ currentStep, onStepClick }: Props) {
  return (
    <div className="w-full max-w-2xl mx-auto mb-8 px-4 sm:px-0">
      <div className="flex items-center justify-between relative">
        {/* Connecting line background */}
        <div className="absolute top-1/2 left-0 w-full h-[2px] bg-gray-200 -z-10 -translate-y-1/2" />
        
        {/* Active connecting line */}
        <motion.div 
          className="absolute top-1/2 left-0 h-[2px] bg-blue-600 -z-10 -translate-y-1/2"
          initial={{ width: '0%' }}
          animate={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          transition={{ duration: 0.3 }}
        />

        {steps.map((step) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          const isClickable = step.id <= currentStep;

          return (
            <button
              key={step.id}
              onClick={() => isClickable && onStepClick(step.id)}
              disabled={!isClickable}
              className="flex flex-col items-center group relative outline-none"
            >
              <div
                className={clsx(
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors duration-300 ring-4 ring-white shadow-sm',
                  isCompleted ? 'bg-green-500 text-white' : 
                  isCurrent ? 'bg-blue-600 text-white' : 
                  'bg-white border-2 border-gray-300 text-gray-400'
                )}
              >
                {isCompleted ? <Check className="w-5 h-5" /> : step.id}
              </div>
              
              <span 
                className={clsx(
                  'absolute top-10 whitespace-nowrap text-xs font-medium hidden sm:block',
                  isCurrent ? 'text-blue-600' : isCompleted ? 'text-gray-900' : 'text-gray-400'
                )}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
      
      {/* Mobile Current Step Label */}
      <div className="mt-6 text-center sm:hidden">
        <span className="text-sm font-semibold text-blue-600">
          Step {currentStep}: {steps.find(s => s.id === currentStep)?.label}
        </span>
      </div>
    </div>
  );
}
