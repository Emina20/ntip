import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Charts = ({ data }) => {
  // Prepare data for line chart (appointments by date)
  const appointmentsByDate = {};
  data.appointments.forEach(appointment => {
    const date = appointment.date.split('T')[0];
    appointmentsByDate[date] = (appointmentsByDate[date] || 0) + 1;
  });

  const sortedDates = Object.keys(appointmentsByDate).sort();
  const chartDataValues = sortedDates.map(date => appointmentsByDate[date]);

  const lineChartData = {
    labels: sortedDates,
    datasets: [
      {
        label: 'Broj termina',
        data: chartDataValues,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        borderWidth: 3,
        pointBackgroundColor: '#6366f1',
        pointBorderColor: '#fff',
        pointHoverRadius: 6,
        pointHoverBorderWidth: 2,
        pointRadius: 4,
        tension: 0.3,
        fill: true,
      },
    ],
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Analitika Termina</h2>
        <div className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
          Real-time
        </div>
      </div>
      
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-700 mb-1">Broj termina po datumu</h3>
        <p className="text-sm text-gray-500">Pregled zakazanih termina tokom vremena</p>
      </div>
      
      <div className="h-80 relative">
        <Line
          data={lineChartData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false,
              },
              tooltip: {
                backgroundColor: '#1e293b',
                titleFont: {
                  size: 14,
                  weight: 'bold',
                },
                bodyFont: {
                  size: 12,
                },
                padding: 12,
                usePointStyle: true,
                callbacks: {
                  label: (context) => {
                    return ` Termina: ${context.raw}`;
                  }
                }
              },
            },
            scales: {
              x: {
                grid: {
                  display: false,
                  drawBorder: false,
                },
                ticks: {
                  color: '#64748b',
                },
              },
              y: {
                grid: {
                  color: '#f1f5f9',
                  drawBorder: false,
                },
                ticks: {
                  color: '#64748b',
                  precision: 0,
                },
                beginAtZero: true,
              },
            },
            animation: {
              tension: {
                duration: 1000,
                easing: 'linear',
                from: 0.5,
                to: 0.3,
                loop: true
              }
            },
            elements: {
              line: {
                borderJoinStyle: 'round',
              },
              point: {
                hoverBackgroundColor: '#4f46e5',
              }
            }
          }}
        />
      </div>
      
      <div className="mt-4 flex justify-end">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-indigo-500 mr-2"></div>
          <span className="text-sm text-gray-600">Ukupno termina: {data.appointments.length}</span>
        </div>
      </div>
    </div>
  );
};

export default Charts;