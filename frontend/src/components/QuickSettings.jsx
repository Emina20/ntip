import React, { useState } from 'react';
import { FiSettings, FiLogOut, FiClock, FiBell } from 'react-icons/fi';

const QuickSettings = () => {
  const [settings, setSettings] = useState({
    autoConfirm: false,
    notifications: true,
    darkMode: false,
  });

  const toggleSetting = (setting) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting],
    }));
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Brze postavke</h2>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <FiClock className="text-gray-500 mr-2" />
            <span className="text-sm text-gray-700">Automatsko potvrđivanje</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={settings.autoConfirm}
              onChange={() => toggleSetting('autoConfirm')}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
          </label>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <FiBell className="text-gray-500 mr-2" />
            <span className="text-sm text-gray-700">Obavještavanje</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={settings.notifications}
              onChange={() => toggleSetting('notifications')}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
          </label>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <FiSettings className="text-gray-500 mr-2" />
            <span className="text-sm text-gray-700">Tamni mod</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={settings.darkMode}
              onChange={() => toggleSetting('darkMode')}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
          </label>
        </div>
        <button className="w-full flex items-center justify-center mt-4 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700">
          <FiLogOut className="mr-2" />
          <span>Odjava</span>
        </button>
      </div>
    </div>
  );
};

export default QuickSettings;