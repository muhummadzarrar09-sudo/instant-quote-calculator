import { useEffect, useState } from 'react';
import { EstimateResult } from '../lib/types';
import { motion } from 'framer-motion';

interface Props {
  estimate: EstimateResult;
  windowCount: number;
  doorCount: number;
  onNext: () => void;
}

function useCountUp(end: number, duration: number = 1000) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);

  return count;
}

export function PricingResult({ estimate, windowCount, doorCount, onNext }: Props) {
  const low = useCountUp(estimate.estimateLow);
  const high = useCountUp(estimate.estimateHigh);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto w-full space-y-6"
    >
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 sm:p-10 border border-blue-100 shadow-sm text-center">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Your Estimated Price</h2>
        
        <div className="text-4xl sm:text-5xl font-extrabold text-blue-600 mb-4 tracking-tight">
          ${low.toLocaleString()} &mdash; ${high.toLocaleString()}
        </div>
        
        <p className="text-gray-600 font-medium">
          Based on {windowCount} window{windowCount !== 1 && 's'} and {doorCount} door{doorCount !== 1 && 's'}
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-4 border-b border-gray-100">Price Breakdown</h3>
        
        <div className="space-y-4">
          {estimate.breakdown.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center text-gray-700">
              <span className="font-medium text-sm sm:text-base">{item.item}</span>
              <span className="font-semibold">${item.amount.toLocaleString()}</span>
            </div>
          ))}
          
          <div className="pt-4 mt-4 border-t border-gray-100 flex justify-between items-center text-gray-900 font-bold text-lg">
            <span>Subtotal</span>
            <span>${estimate.subtotal.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-gray-500 text-center leading-relaxed px-4">
        This is an estimate based on standard sizing. Your final price will be confirmed after an in-person measurement.
      </p>

      <button
        onClick={onNext}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl shadow-md transition-colors active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-green-200 flex items-center justify-center text-lg mt-8"
      >
        Book Measurement Appointment &rarr;
      </button>
    </motion.div>
  );
}
