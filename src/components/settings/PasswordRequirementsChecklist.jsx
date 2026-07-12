import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { getPasswordRequirementStatus } from '../../utils/passwordStrength';

const PasswordRequirementsChecklist = ({ password }) => {
  const requirements = getPasswordRequirementStatus(password);

  return (
    <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      {requirements.map((requirement) => (
        <li
          key={requirement.key}
          className={`flex items-center gap-2 text-xs font-semibold ${requirement.met ? 'text-emerald-700' : 'text-slate-400'}`}
        >
          {requirement.met ? <CheckCircle2 size={15} /> : <Circle size={15} />}
          {requirement.label}
        </li>
      ))}
    </ul>
  );
};

export default PasswordRequirementsChecklist;
