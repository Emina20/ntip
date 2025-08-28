import React, { useState, useEffect, useMemo } from 'react';
import Charts from '../../components/Charts';
import RecentReviews from '../../components/RecentReviews';
import CalendarWidget from '../../components/CalendarWidget';
import ProfileCompletion from '../../components/ProfileCompletion';
import QuickSettings from '../../components/QuickSettings';
import StatsCards from '../../components/StatsCards';

const API_ENDPOINTS = {
  appointments: 'http://localhost:3000/termini',
  reviews: 'http://localhost:3000/recenzije',
  employees: 'http://localhost:3000/radnici',
  services: 'http://localhost:3000/usluge',
  users: 'http://localhost:3000/korisnici'
};

const Dashboard = () => {
  const [data, setData] = useState({
    appointments: [],
    reviews: [],
    employees: [],
    services: [],
    users: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const responses = await Promise.all(
          Object.values(API_ENDPOINTS).map(url => fetch(url))
        );
        
        // Provjeri status svakog odgovora
        const errors = responses.filter(response => !response.ok);
        if (errors.length > 0) {
          throw new Error(`HTTP error! status: ${errors.map(e => e.status).join(', ')}`);
        }

        const [appointments, reviews, employees, services, users] = 
          await Promise.all(responses.map(res => res.json()));

        setData({
          appointments: appointments.map(a => ({
            ...a,
            date: `${a.datum}T${a.vrijeme}:00`,
            serviceName: a.usluga,
            employeeName: a.radnik,
            clientName: a.klijent,
            serviceId: a.usluga_id,
            status: a.status || 'zakazano' // defaultni status
          })),
          reviews: reviews.map(r => ({
            ...r,
            clientName: r.klijent,
            employeeName: r.radnik,
            date: r.datum
          })),
          employees: employees.map(e => ({
            ...e,
            name: `${e.ime} ${e.prezime}`,
            position: e.pozicija,
            photo: e.imageurl
          })),
          services,
          users
        });
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Došlo je do greške pri učitavanju podataka. Pokušajte ponovno.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const transformedAppointments = useMemo(() => 
    data.appointments.map(app => ({
      ...app,
      start: new Date(app.date),
      end: new Date(new Date(app.date).getTime() + (app.trajanje_minuta || 30) * 60000)
    })), 
    [data.appointments]
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-red-500 text-lg">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 w-full h-full overflow-auto">
      <div className="max-w-screen-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
        
        {/* Stats Cards */}
        <div className="mb-6 overflow-x-auto pb-2">
          <div className="w-max min-w-full">
            <StatsCards data={data} />
          </div>
        </div>
        
        {/* Main content */}
        <div className="flex flex-col lg:flex-row gap-6 w-full">
          {/* Left column */}
          <div className="flex-1 flex flex-col gap-6 min-w-0">
            <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 w-full">
              <CalendarWidget appointments={transformedAppointments} />
            </div>
            
            <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 w-full">
              <Charts data={data} />
            </div>
          </div>
          
          {/* Right column */}
          <div className="lg:w-1/3 flex flex-col gap-6">
            <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 w-full">
              <RecentReviews reviews={data.reviews} />
            </div>
            
            <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 w-full">
              <ProfileCompletion employees={data.employees} />
            </div>
            
            <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 w-full">
              <QuickSettings />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;