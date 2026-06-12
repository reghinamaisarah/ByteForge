'use client';

import React from 'react';
import { Save } from 'lucide-react';

interface SettingsPanelProps {
  title?: string;
  children: React.ReactNode;
  onSave?: () => void;
  isSaving?: boolean; 
}

export const SettingsPanel = ({ title, children, onSave, isSaving = false }: SettingsPanelProps) => {
  return (
    <div className="rounded-md p-2 mb-4">
      {title && <h2 className="text-lg font-semibold mb-4">{title}</h2>}
      {children}
      {onSave && (
        <div className="flex justify-end mt-4">
          <button
            disabled={isSaving}
            className={`px-6 py-3 rounded-lg text-white flex items-center gap-2 ${
              isSaving ? 'bg-gray-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
            onClick={onSave}
          >
            <Save size={16} />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      )}
    </div>
  );
};
