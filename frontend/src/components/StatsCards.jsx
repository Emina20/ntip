import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiTrendingDown, FiMinus } from 'react-icons/fi';

const StatsCards = ({ data }) => {
  const {
    appointments = [],
    reviews = [],
    employees = [],
    users = [],
    services = [],
  } = data;

  const [totalRevenue, setTotalRevenue] = useState(0);
  const [revenueLoading, setRevenueLoading] = useState(true);

  // Fetch total revenue from API
  useEffect(() => {
    const fetchRevenue = async () => {
      try {
        const response = await fetch('/statistika/ukupni-prihod');
        const data = await response.json();
        setTotalRevenue(data.total || 0);
      } catch (error) {
        console.error('Error fetching revenue:', error);
        // Fallback to local calculation if API fails
        const localRevenue = appointments
          .filter(a => a.status === 'završeno')
          .reduce((sum, appointment) => {
            const service = services.find(s => s.id === appointment.usluga_id);
            return sum + (service ? service.cijena : 0);
          }, 0);
        setTotalRevenue(localRevenue);
      } finally {
        setRevenueLoading(false);
      }
    };

    fetchRevenue();
  }, [appointments, services]);

  // Calculate statistics
  const totalAppointments = appointments.length;
  const scheduledAppointments = appointments.filter(a => a.status === 'zakazano').length;
  const completedAppointments = appointments.filter(a => a.status === 'završeno').length;
  const totalEmployees = employees.length;
  const totalUsers = users.length;
  
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.ocjena, 0) / reviews.length)
    : 0;

  // Find most popular service
  const serviceCounts = {};
  appointments.forEach(appointment => {
    const serviceId = appointment.usluga_id;
    serviceCounts[serviceId] = (serviceCounts[serviceId] || 0) + 1;
  });
  
  const mostPopularServiceId = Object.keys(serviceCounts).reduce((a, b) => 
    serviceCounts[a] > serviceCounts[b] ? a : b, null);
  
  const mostPopularService = mostPopularServiceId 
    ? services.find(s => s.id === parseInt(mostPopularServiceId))?.naziv 
    : 'Nema podataka';

  const stats = [
    { title: 'Ukupan broj termina', value: totalAppointments, change: '+12%', trend: 'up' },
    { title: 'Zakazani termini', value: scheduledAppointments, change: '+5%', trend: 'up' },
    { title: 'Završeni termini', value: completedAppointments, change: '+8%', trend: 'up' },
    { title: 'Broj radnika', value: totalEmployees, change: '+2', trend: 'up' },
    { title: 'Broj korisnika', value: totalUsers, change: '+15', trend: 'up' },
    { title: 'Prosječna ocjena', value: averageRating.toFixed(1), change: '+0.3', trend: 'up' },
    { 
      title: 'Ukupan prihod', 
      value: revenueLoading ? 'Učitavam...' : `${totalRevenue} KM`, 
      change: '+18%', 
      trend: 'up' 
    },
    { title: 'Najpopularnija usluga', value: mostPopularService, change: '', trend: 'neutral' },
  ];

  const getTrendIcon = (trend) => {
    switch(trend) {
      case 'up': return <FiTrendingUp className="ml-1" />;
      case 'down': return <FiTrendingDown className="ml-1" />;
      default: return <FiMinus className="ml-1" />;
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div 
          key={index} 
          className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-all duration-200 border border-gray-100"
        >
          <div className="flex flex-col h-full">
            <p className="text-sm font-medium text-gray-500 mb-1">{stat.title}</p>
            <p className="text-2xl font-bold text-gray-800 mb-2">{stat.value}</p>
            
            {stat.change && (
              <div className="mt-auto flex items-center">
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                    stat.trend === 'up'
                      ? 'bg-green-50 text-green-600'
                      : stat.trend === 'down'
                      ? 'bg-red-50 text-red-600'
                      : 'bg-gray-50 text-gray-600'
                  }`}
                >
                  {stat.change}
                  {getTrendIcon(stat.trend)}
                </span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;