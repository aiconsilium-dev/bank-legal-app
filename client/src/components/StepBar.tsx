import React from 'react';

interface Step {
  label: string;
  status: 'done' | 'active' | 'pending';
}

interface StepBarProps {
  steps: Step[];
}

const StepBar: React.FC<StepBarProps> = ({ steps }) => {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, index) => (
        <React.Fragment key={index}>
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors
                ${step.status === 'done' ? 'bg-success text-white' : ''}
                ${step.status === 'active' ? 'bg-accent text-white ring-4 ring-accent/20' : ''}
                ${step.status === 'pending' ? 'bg-gray-200 text-gray-400' : ''}
              `}
            >
              {step.status === 'done' ? '✓' : index + 1}
            </div>
            <span
              className={`text-xs mt-1 font-medium whitespace-nowrap
                ${step.status === 'done' ? 'text-success' : ''}
                ${step.status === 'active' ? 'text-accent' : ''}
                ${step.status === 'pending' ? 'text-gray-400' : ''}
              `}
            >
              {step.label}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`flex-1 h-0.5 mb-4 mx-1 min-w-[2rem]
                ${step.status === 'done' ? 'bg-success' : 'bg-gray-200'}
              `}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default StepBar;
