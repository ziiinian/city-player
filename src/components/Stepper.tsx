import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { useTheme } from '../hooks/useTheme';

interface Step {
  id: number;
  title: string;
  description?: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  onStepClick?: (step: number) => void;
  className?: string;
}

export const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStep,
  onStepClick,
  className
}) => {
  const { tokens } = useTheme();

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isClickable = onStepClick;

          return (
            <React.Fragment key={step.id}>
              {/* Step Circle */}
              <div className="flex flex-col items-center">
                <motion.button
                  onClick={() => isClickable && onStepClick(stepNumber)}
                  disabled={!isClickable}
                  className={`relative flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold transition-all duration-300 shadow-lg ${isClickable ? 'cursor-pointer hover:shadow-xl' : 'cursor-not-allowed'}`}
                  style={{
                    background: isCompleted
                      ? `linear-gradient(135deg, ${tokens.accentB}, ${tokens.accentB}DD)`
                      : isCurrent
                      ? `linear-gradient(135deg, ${tokens.accentA}, ${tokens.accentA}DD)`
                      : `linear-gradient(135deg, ${tokens.muted}33, ${tokens.muted}4D)`,
                    color: isCompleted || isCurrent ? tokens.panel : tokens.muted,
                    boxShadow: isCompleted
                      ? `0 4px 12px ${tokens.accentB}33`
                      : isCurrent
                      ? `0 4px 12px ${tokens.accentA}33, 0 0 0 4px ${tokens.accentA}1A`
                      : `0 4px 12px ${tokens.muted}1A`
                  }}
                  whileHover={isClickable ? { scale: 1.08, y: -2 } : {}}
                  whileTap={isClickable ? { scale: 0.95 } : {}}
                >
                  {isCompleted ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Check className="h-5 w-5" />
                    </motion.div>
                  ) : (
                    <span>{stepNumber}</span>
                  )}
                </motion.button>
                
                {/* Step Title */}
                <div className="mt-2 text-center">
                  <p 
                    className="text-sm font-medium"
                    style={{
                      color: isCompleted || isCurrent ? tokens.ink : tokens.muted
                    }}
                  >
                    {step.title}
                  </p>
                </div>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 px-6">
                  <div className="relative">
                    <div 
                      className="h-1 w-full rounded-full" 
                      style={{ background: `linear-gradient(90deg, ${tokens.muted}33, ${tokens.muted}4D)` }}
                    />
                    <motion.div
                      className="absolute top-0 h-1 rounded-full shadow-sm"
                      style={{ background: `linear-gradient(90deg, ${tokens.accentB}, ${tokens.accentB}DD)` }}
                      initial={{ width: '0%' }}
                      animate={{ 
                        width: stepNumber < currentStep ? '100%' : '0%'
                      }}
                      transition={{ duration: 0.4, delay: 0.1, ease: 'easeInOut' }}
                    />
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default Stepper;