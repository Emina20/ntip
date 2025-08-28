import React, { useState, useMemo } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'moment/locale/hr';

moment.locale('hr');
const localizer = momentLocalizer(moment);

const CalendarWidget = ({ appointments = [] }) => {
  const [currentView, setCurrentView] = useState('week');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Konverzija termina u događaje
  const events = useMemo(() => appointments.map(appointment => {
    const startDate = new Date(`${appointment.datum}T${appointment.vrijeme}`);
    const endDate = new Date(startDate.getTime() + (appointment.trajanje_minuta || 30) * 60000);

    return {
      id: appointment.id,
      title: appointment.usluga, // Samo naziv usluge za prikaz u kalendaru
      start: startDate,
      end: endDate,
      allDay: false,
      client: appointment.klijent,
      service: appointment.usluga,
      employee: appointment.radnik,
      status: appointment.status || 'zakazano',
      duration: appointment.trajanje_minuta,
      price: appointment.cijena
    };
  }), [appointments]);

  // Stiliziranje događaja
  const eventStyleGetter = (event) => {
    const statusColors = {
      'zakazano': 'bg-indigo-100 border-indigo-500 text-indigo-800',
      'završeno': 'bg-emerald-100 border-emerald-500 text-emerald-800',
      'otkazano': 'bg-red-100 border-red-500 text-red-800'
    };

    return {
      className: `border-l-4 ${statusColors[event.status]} rounded-r-md`,
      style: {
        padding: '2px',
        fontSize: '0.875rem',
        fontWeight: '500'
      }
    };
  };

  // Komponenta za prikaz događaja - samo naziv usluge
  const CustomEvent = ({ event }) => (
    <div className="p-1 truncate">
      {event.title}
    </div>
  );

  // Prilagođena toolbar komponenta
  const CustomToolbar = (toolbar) => {
    const navigate = (action) => {
      toolbar.onNavigate(action);
    };

    const view = (view) => {
      setCurrentView(view);
      toolbar.onView(view);
    };

    const dateLabel = () => {
      switch(currentView) {
        case 'day':
          return moment(toolbar.date).format('D. MMMM YYYY');
        case 'week':
          const start = moment(toolbar.date).startOf('week');
          const end = moment(toolbar.date).endOf('week');
          return `${start.format('D.')} - ${end.format('D. MMMM YYYY')}`;
        default:
          return moment(toolbar.date).format('MMMM YYYY');
      }
    };

    return (
      <div className="flex flex-col space-y-4 mb-4">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => navigate('TODAY')}
              className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition shadow-sm"
            >
              Danas
            </button>
            <div className="flex items-center bg-white rounded-lg border border-gray-200 shadow-sm">
              <button 
                onClick={() => navigate('PREV')} 
                className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-gray-50 rounded-l-lg"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              <span className="px-4 py-1 text-sm font-medium text-gray-700">
                {dateLabel()}
              </span>
              <button 
                onClick={() => navigate('NEXT')} 
                className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-gray-50 rounded-r-lg"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
          
          <div className="flex bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <button 
              onClick={() => view('day')}
              className={`px-4 py-1.5 text-sm font-medium ${currentView === 'day' ? 'bg-indigo-600 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
            >
              Dan
            </button>
            <button 
              onClick={() => view('week')}
              className={`px-4 py-1.5 text-sm font-medium ${currentView === 'week' ? 'bg-indigo-600 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
            >
              Tjedan
            </button>
            <button 
              onClick={() => view('agenda')}
              className={`px-4 py-1.5 text-sm font-medium ${currentView === 'agenda' ? 'bg-indigo-600 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
            >
              Lista
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Hrvatski prijevodi i formatiranje
  const messages = {
    week: 'Tjedan',
    day: 'Dan',
    month: 'Mjesec',
    agenda: 'Lista',
    today: 'Danas',
    previous: 'Prethodni',
    next: 'Sljedeći',
    date: 'Datum',
    time: 'Vrijeme',
    event: 'Termin',
    noEventsInRange: 'Nema zakazanih termina u ovom periodu',
    timeFormat: 'HH:mm',
    weekdayNames: ['Ned', 'Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub']
  };

  const formats = {
    timeGutterFormat: 'HH:mm',
    eventTimeRangeFormat: () => '' // Ne prikazujemo vrijeme u eventu
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-5 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-indigo-600" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
          </svg>
          Raspored termina
        </h2>
      </div>
      
      <div className="p-5">
        <div className="h-[500px]">
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            defaultView="week"
            view={currentView}
            date={currentDate}
            onNavigate={(date) => setCurrentDate(date)}
            onView={(view) => setCurrentView(view)}
            views={['day', 'week', 'agenda']}
            components={{
              toolbar: CustomToolbar,
              event: CustomEvent,
              week: {
                header: ({ date }) => (
                  <div className="rbc-header">
                    <span>{messages.weekdayNames[moment(date).day()]}</span>
                    <span className="rbc-date">{moment(date).format('D')}</span>
                  </div>
                )
              },
              day: {
                header: ({ date }) => (
                  <div className="rbc-header">
                    <span>{messages.weekdayNames[moment(date).day()]}</span>
                    <span className="rbc-date">{moment(date).format('D')}</span>
                  </div>
                )
              }
            }}
            eventPropGetter={eventStyleGetter}
            min={new Date(0, 0, 0, 9, 0, 0)}
            max={new Date(0, 0, 0, 17, 0, 0)}
            step={30}
            timeslots={1}
            dayLayoutAlgorithm="no-overlap"
            messages={messages}
            formats={formats}
            showMultiDayTimes={false}
          />
        </div>
      </div>
      
      <div className="p-4 border-t border-gray-100 bg-gray-50">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-indigo-500 mr-2"></div>
            <span className="text-sm text-gray-600">Zakazano</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div>
            <span className="text-sm text-gray-600">Završeno</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
            <span className="text-sm text-gray-600">Otkazano</span>
          </div>
          <div className="ml-auto text-sm text-gray-500">
            Ukupno termina: {events.length}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarWidget;