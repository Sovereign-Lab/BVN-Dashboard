import React from 'react';
import { getPasswordStrength } from '../../utils/passwordStrength';

const SEGMENT_COLORS = ['#e11d48', '#f97316', '#f59e0b', '#22c55e', '#047857'];

const PasswordStrengthMeter = ({ password }) => {
  const { score, label } = getPasswordStrength(password);
  const activeSegments = password ? score + 1 : 0;

  return (
    <div>
      <div className="flex gap-1.5" role="img" aria-label={`Password strength: ${password ? label : 'not entered'}`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <span
            key={index}
            className="h-1.5 flex-1 rounded-full transition-colors"
            style={{ backgroundColor: index < activeSegments ? SEGMENT_COLORS[score] : '#e2e8f0' }}
          />
        ))}
      </div>
      <p className="mt-2 text-xs font-semibold" style={{ color: password ? SEGMENT_COLORS[score] : '#94a3b8' }}>
        {password ? label : 'Enter a new password'}
      </p>
    </div>
  );
};

export default PasswordStrengthMeter;
