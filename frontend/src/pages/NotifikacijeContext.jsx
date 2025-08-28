import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const NotifikacijeContext = createContext();

export function NotifikacijeProvider({ children }) {
  const [notifikacije, setNotifikacije] = useState([]);
  const [neprocitane, setNeprocitane] = useState(0);

  const dohvatiNotifikacije = async (korisnikId) => {
    try {
      const response = await axios.get(`http://localhost:3000/notifikacije?korisnik_id=${korisnikId}`);
      setNotifikacije(response.data);
      setNeprocitane(response.data.filter(n => n.status === 'nepročitano').length);
    } catch (error) {
      console.error('Greška pri dohvatu notifikacija:', error);
    }
  };

  const oznaciKaoProcitano = async (korisnikId) => {
    try {
      await axios.put(`http://localhost:3000/notifikacije/${korisnikId}/procitano`);
      setNotifikacije(prev => prev.map(n => ({ ...n, status: 'pročitano' })));
      setNeprocitane(0);
    } catch (error) {
      console.error('Greška pri označavanju notifikacija:', error);
    }
  };

  const obrisiNotifikaciju = async (id) => {
    try {
      await axios.delete(`http://localhost:3000/notifikacije/${id}`);
      setNotifikacije(prev => prev.filter(n => n.id !== id));
      setNeprocitane(prev => prev - 1);
    } catch (error) {
      console.error('Greška pri brisanju notifikacije:', error);
    }
  };

  return (
    <NotifikacijeContext.Provider value={{ notifikacije, neprocitane, dohvatiNotifikacije, oznaciKaoProcitano, obrisiNotifikaciju }}>
      {children}
    </NotifikacijeContext.Provider>
  );
}

export function useNotifikacije() {
  return useContext(NotifikacijeContext);
}