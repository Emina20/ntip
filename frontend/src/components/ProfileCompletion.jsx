import React from 'react';

const ProfileCompletion = ({ employees }) => {
  const calculateCompletion = (employee) => {
    let completedFields = 0;
    const totalFields = 5; // name, email, phone, photo, position
    
    if (employee.name) completedFields++;
    if (employee.email) completedFields++;
    if (employee.phone) completedFields++;
    if (employee.photo) completedFields++;
    if (employee.position) completedFields++;
    
    return Math.round((completedFields / totalFields) * 100);
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Popunjenost profila radnika</h2>
      <div className="space-y-4">
        {employees.slice(0, 3).map((employee, index) => {
          const completion = calculateCompletion(employee);
          return (
            <div key={index}>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium text-gray-700">{employee.name || 'Nepoznato'}</span>
                <span className="text-sm font-medium text-gray-500">{completion}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-indigo-600 h-2.5 rounded-full"
                  style={{ width: `${completion}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProfileCompletion;