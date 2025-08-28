import { useEffect, useState } from 'react';
import { Mail, MapPin, Clock, Instagram, Facebook, Twitter, Youtube, Phone } from 'lucide-react';

function HomePage() {
  const [loading, setLoading] = useState(true);
  const usluge = [
    {
      title: "Pranje i feniranje kose",
      description: "Uključuje pranje, masažu vlasišta i stiliziranje kose fenom sa profesionalnim proizvodima.",
      image: "images/pranje.png"
    },
    {
      title: "Šišanje i oblikovanje",
      description: "Profesionalno šišanje uz savjetovanje o obliku frizure prema obliku lica i tipu kose.",
      image: "images/sisanje.png"
    },
    {
      title: "Farbanje i preliv",
      description: "Bojenje kose, pramenovi, balayage, ombré i toniranje sa vrhunskim bojama.",
      image: "images/farbanje.png"
    },
    {
      title: "Tretmani za njegu",
      description: "Keratinski tretman, botoks za kosu, maska za obnovu i hidrataciju za zdravu kosu.",
      image: "images/kreatin.png"
    },
    {
      title: "Svečane frizure",
      description: "Frizure za svadbe, mature, rođendane i druge posebne prilike.",
      image: "images/svadba.png"
    },
    {
      title: "Ispravljanje i uvijanje",
      description: "Pegla, figaro, trajna ondulacija i druge metode dugotrajnog stiliziranja.",
      image: "images/figaro.png"
    }
  ];

  const radnici = [
    {
      name: "Marko Marković",
      position: "Vlasnik & Glavni Stilista",
      image: "images/sef.png",
      quote: "U Lumina salonu, svaki klijent je umetničko djelo na čijem stvaranju radimo sa strašću i posvećenošću. Naša filozofija je jednostavna - kvalitet, kreativnost i pažnja prema detaljima.",
      experience: "15+ godina iskustva"
    },
    {
      name: "Ana Anić",
      position: "Koloristički Specijalista",
      image: "images/prvir.png",
      quote: "Boja je moj jezik. Svaki ton, svaki preliv priča priču o vašoj ličnosti. Volim stvarati jedinstvene kombinacije koje će istaknuti vašu prirodnu ljepotu.",
      experience: "8+ godina iskustva"
    },
    {
      name: "Ivan Ivić",
      position: "Majstor Šišanja",
      image: "images/radnik2.png",
      quote: "Preciznost je ključ savršenog šišanja. Svaki rez, svaki ugao mora biti savršen kako bi frizura dobila onaj 'wow' efekat.",
      experience: "10+ godina iskustva"
    }
  ];

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#1a1625]">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-[#802BB1] border-solid"></div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#1a1625]">
      {/* Hero Section */}
      <div
        className="relative h-screen bg-cover bg-center flex items-center" id="pocetna"
        style={{
          backgroundImage: "linear-gradient(rgba(45, 40, 62, 0.85), rgba(45, 40, 62, 0.95)), url('/images/poz.jpg')",
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          <div className="w-full md:w-2/3 lg:w-1/2 p-10 backdrop-blur-sm bg-black/10 rounded-xl border border-[#802BB1]/20">
            <h1 className="text-5xl md:text-7xl font-bold text-[#D1D7E0] mb-6 text-left leading-tight">
              <span className="block animate-fadeIn bg-gradient-to-r from-[#D1D7E0] via-[#a78bfa] to-[#802BB1] bg-clip-text text-transparent">Premium</span>
              <span className="block animate-fadeIn delay-100 bg-gradient-to-r from-[#D1D7E0] via-[#a78bfa] to-[#802BB1] bg-clip-text text-transparent">Frizerski Salon</span>
            </h1>

            <div className="w-24 h-1 bg-gradient-to-r from-[#802BB1] to-[#a78bfa] mb-8 animate-swipeRight rounded-full"></div>

            <p className="text-xl md:text-2xl text-[#D1D7E0]/90 mb-10 text-left animate-fadeIn delay-300 leading-relaxed font-light">
              Gde vrhunski stil i elegancija postaju vaš potpis. Iskusite negu kose na najvišem nivou.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-fadeIn delay-500">
              <a
                href="/rezervacije"
                className="inline-flex items-center justify-center bg-gradient-to-r from-[#802BB1] to-[#6a2399] hover:from-[#6a2399] hover:to-[#802BB1] text-white font-medium py-3 px-8 rounded-lg text-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
              >
                Rezervišite Termin
                <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
              <a
                href="/usluge"
                className="inline-flex items-center justify-center border border-[#D1D7E0] text-[#D1D7E0] hover:bg-[#D1D7E0]/10 font-medium py-3 px-8 rounded-lg text-lg transition-all duration-300 hover:scale-105"
              >
                Naše Usluge
              </a>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <svg className="w-8 h-8 text-[#D1D7E0] hover:text-[#802BB1] transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>

      {/* Naša Priča Section */}
      <section className="py-20 bg-gradient-to-b from-[#2D283E] to-[#1a1625] relative overflow-hidden" id="onama">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#802BB1] to-transparent"></div>
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "url('/images/pattern.svg')", backgroundSize: '300px' }}></div>

        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="lg:w-1/2 relative group">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl transform transition-all duration-700 hover:scale-[1.02]">
                <img
                  src="images/salon.png"
                  alt="Interijer našeg salona"
                  className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#802BB1]/40 via-transparent to-transparent"></div>
              </div>
              <div className="absolute -bottom-6 -right-6 bg-gradient-to-r from-[#802BB1] to-[#6a2399] text-white px-6 py-3 rounded-lg shadow-lg z-10">
                <span className="font-bold text-2xl">12+</span>
                <p className="text-sm">godina iskustva</p>
              </div>
            </div>

            <div className="lg:w-1/2 relative">
              <h2 className="text-4xl md:text-5xl font-bold text-[#D1D7E0] mb-6 relative inline-block">
                <span className="relative z-10 bg-clip-text text-transparent bg-gradient-to-r from-[#D1D7E0] to-[#a78bfa]">Naša Priča</span>
                <span className="absolute bottom-1 left-0 w-full h-2 bg-[#802BB1]/40 -z-0"></span>
              </h2>

              <p className="text-lg text-[#D1D7E0]/90 mb-6 leading-relaxed">
                Salon <span className="text-[#a78bfa] font-semibold">Lumina</span> je osnovan 2012. godine sa vizijom da stvori oazu stila gde svaki gost dobija personalizovano iskustvo. Naš tim vrhunskih stilista kombinuje najnovije trendove sa klasičnim tehnikama kako bi kreirali jedinstvene lookove.
              </p>

              <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="bg-[#3a3452] p-4 rounded-lg border-l-4 border-[#802BB1] hover:bg-[#4a4462] transition-colors duration-300 shadow-md">
                  <h3 className="font-bold text-[#D1D7E0] mb-2">Naša Misija</h3>
                  <p className="text-[#D1D7E0]/80 text-sm">Da transformišemo vašu kosu u remek-delo koje odražava vašu ličnost i pojačava samopouzdanje.</p>
                </div>
                <div className="bg-[#3a3452] p-4 rounded-lg border-l-4 border-[#802BB1] hover:bg-[#4a4462] transition-colors duration-300 shadow-md">
                  <h3 className="font-bold text-[#D1D7E0] mb-2">Naš Tim</h3>
                  <p className="text-[#D1D7E0]/80 text-sm">Profesionalci sa internacionalnim iskustvom, stalno edukovani u najnovijim tehnikama.</p>
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-5 h-5 bg-[#802BB1] rounded-full flex items-center justify-center mt-1 mr-3">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-[#D1D7E0]/90">Koristimo isključivo premium proizvode renomiranih brendova</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-5 h-5 bg-[#802BB1] rounded-full flex items-center justify-center mt-1 mr-3">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-[#D1D7E0]/90">Personalizovana konsultacija pre svake usluge</span>
                </li>
                <li className="flex items-start">
                  <div className="flex-shrink-0 w-5 h-5 bg-[#802BB1] rounded-full flex items-center justify-center mt-1 mr-3">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-[#D1D7E0]/90">Higiјa i sterilnost na najvišem nivou</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="absolute bottom-10 right-10 opacity-10">
          <svg className="w-32 h-32" fill="none" stroke="#802BB1" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
          </svg>
        </div>
      </section>

      {/* Radnici Section */}
      {/* Radnici Section - Redizajnirano sa istim veličinama slika */}
      {/* Radnici Section - Redizajnirano */}
      <section className="py-20 bg-gradient-to-b from-[#1a1625] to-[#2D283E] relative overflow-hidden" id="radnici">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-[#D1D7E0] mb-4">
              Upoznajte <span className="text-[#802BB1]">Naš Tim</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-[#802BB1] to-[#a78bfa] mx-auto mb-6 rounded-full"></div>
            <p className="text-lg text-[#D1D7E0]/80 max-w-2xl mx-auto">
              Profesionalci koji će vas dočekati toplim osmehom i vrhunskim uslugama
            </p>
          </div>

          {/* Vlasnik - Glavni blok */}
          <div className="mb-20 bg-[#3a3452] rounded-2xl overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-500">
            <div className="flex flex-col lg:flex-row">
              {/* Slika vlasnika */}
              <div className="lg:w-2/5 relative h-96 lg:h-auto">
                <img
                  src="images/sef.png"
                  alt="Vlasnik salona"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#802BB1]/30 via-transparent to-transparent"></div>
                <div className="absolute bottom-6 left-6 bg-gradient-to-r from-[#802BB1] to-[#6a2399] text-white px-6 py-2 rounded-lg shadow-lg">
                  <p className="font-bold text-lg">Vlasnik & Glavni Stilista</p>
                  <p className="text-sm">15+ godina iskustva</p>
                </div>
              </div>

              {/* Tekst vlasnika */}
              <div className="lg:w-3/5 p-8 lg:p-12 flex flex-col justify-center">
                <div className="mb-6">
                  <h3 className="text-3xl font-bold text-[#D1D7E0] mb-2">Marko Marković</h3>
                  <div className="w-16 h-1 bg-[#802BB1] mb-4 rounded-full"></div>
                  <h4 className="text-2xl text-[#a78bfa] font-medium italic mb-6">"Par riječi od vlasnika"</h4>
                </div>

                <div className="space-y-6">
                  <p className="text-lg text-[#D1D7E0]/90 leading-relaxed">
                    "Kada sam 2012. osnovao Lumina salon, imao sam jednu jasnu viziju - stvoriti prostor gdje će svaki gost biti tretiran kao jedinstveno umjetničko djelo. Naš tim je pažljivo odabran ne samo po stručnim kvalifikacijama, već i po strasti prema ovom poslu."
                  </p>
                  <p className="text-lg text-[#D1D7E0]/90 leading-relaxed">
                    "Danas, s ponosom mogu reći da smo postali referentna tačka za vrhunsku frizersku umjetnost. Svaki dan donosi nove izazove i prilike za kreativnost, a najveća nagrada su nam osmeši zadovoljnih klijenata."
                  </p>
                  <p className="text-lg text-[#D1D7E0]/90 leading-relaxed font-semibold text-[#a78bfa]">
                    Vaša satisfakcija je naš najveći uspjeh!
                  </p>
                </div>

                <div className="mt-8 flex space-x-4">
                  <a href="#" className="text-[#D1D7E0] hover:text-[#802BB1] transition-colors duration-300">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                    </svg>
                  </a>
                  <a href="#" className="text-[#D1D7E0] hover:text-[#802BB1] transition-colors duration-300">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748 1.857.344.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" />
                    </svg>
                  </a>
                  <a href="#" className="text-[#D1D7E0] hover:text-[#802BB1] transition-colors duration-300">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Radnici - u jednom redu */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {radnici.slice(1).map((radnik, index) => (
              <div
                key={index}
                className="bg-[#3a3452] rounded-xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
              >
                <div className="flex flex-col lg:flex-row">
                  <div className="lg:w-1/3 h-96 relative">
                    <img
                      src={radnik.image}
                      alt={radnik.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#802BB1]/30 via-transparent to-transparent"></div>
                    <div className="absolute bottom-6 left-6 bg-gradient-to-r from-[#802BB1] to-[#6a2399] text-white px-4 py-2 rounded-lg shadow-md">
                      <p className="text-sm font-medium">{radnik.experience}</p>
                    </div>
                  </div>
                  <div className="lg:w-2/3 p-8">
                    <h3 className="text-2xl font-bold text-[#D1D7E0] mb-2">{radnik.name}</h3>
                    <p className="text-lg text-[#a78bfa] font-medium mb-4">{radnik.position}</p>
                    <div className="w-12 h-1 bg-[#802BB1] mb-4 rounded-full"></div>
                    <p className="text-[#D1D7E0]/90 italic mb-4">"{radnik.quote}"</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute top-0 left-0 w-full h-full opacity-5" style={{ backgroundImage: "url('/images/pattern2.svg')", backgroundSize: '400px' }}></div>
      </section>

      {/* Usluge Section */}
      <section className="py-20 bg-gradient-to-b from-[#2D283E] to-[#1a1625] relative" id="usluge">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-[#D1D7E0] mb-4">
              Naše <span className="text-[#802BB1]">Usluge</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-[#802BB1] to-[#a78bfa] mx-auto mb-6 rounded-full"></div>
            <p className="text-lg text-[#D1D7E0]/80 max-w-2xl mx-auto">
              Pružamo kompletan spektar frizerskih usluga koje će vašu kosu učiniti sjajnom i zdravom
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {usluge.map((usluga, index) => (
              <div
                key={index}
                className="bg-[#3a3452] rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-500 group hover:-translate-y-2"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={usluga.image}
                    alt={usluga.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2D283E]/90 via-transparent to-transparent"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#D1D7E0] mb-2 group-hover:text-[#a78bfa] transition-colors duration-300">{usluga.title}</h3>
                  <p className="text-[#D1D7E0]/80 mb-4">{usluga.description}</p>
                  <a
                    href="/rezervacije"
                    className="inline-flex items-center text-[#802BB1] hover:text-[#D1D7E0] font-medium transition-colors duration-300 group-hover:underline"
                  >
                    Rezerviši
                    <svg className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <a
              href="/usluge"
              className="inline-flex items-center bg-gradient-to-r from-[#802BB1] to-[#6a2399] hover:from-[#6a2399] hover:to-[#802BB1] text-white font-medium py-3 px-8 rounded-lg text-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
            >
              Pogledajte sve usluge
              <svg className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
        </div>

        <div className="absolute top-10 left-10 opacity-5">
          <svg className="w-32 h-32" fill="none" stroke="#802BB1" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
          </svg>
        </div>
      </section>
      {/* Galerija Section */}
      <section className="py-20 bg-gradient-to-b from-[#1a1625] to-[#2D283E] relative overflow-hidden" id="galerija">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-[#D1D7E0] mb-4">
              Naša <span className="text-[#802BB1]">Galerija</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-[#802BB1] to-[#a78bfa] mx-auto mb-6 rounded-full"></div>
            <p className="text-lg text-[#D1D7E0]/80 max-w-2xl mx-auto">
              Pogledajte naša najbolja djela i transformacije koje smo izveli za naše klijente
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Primjer 6 slika - možete dodati više po potrebi */}
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="relative group overflow-hidden rounded-xl shadow-xl hover:shadow-2xl transition-all duration-500"
              >
                <img
                  src={`images/g${item}.png`}
                  alt={`Primjer rada ${item}`}
                  className="w-full h-80 object-cover transform transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#802BB1]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                  <div className="transform translate-y-8 group-hover:translate-y-0 transition-transform duration-500">
                    <h3 className="text-xl font-bold text-white mb-2">Transformacija #{item}</h3>
                    <p className="text-[#D1D7E0]/90">Prije i poslije profesionalnog tretmana</p>
                  </div>
                </div>
                <div className="absolute top-4 right-4 bg-[#802BB1] text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg">
                  Novo
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <button className="inline-flex items-center bg-gradient-to-r from-[#802BB1] to-[#6a2399] hover:from-[#6a2399] hover:to-[#802BB1] text-white font-medium py-3 px-8 rounded-lg text-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105">
              Učitaj još
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </button>
          </div>
        </div>

        <div className="absolute bottom-10 right-10 opacity-10">
          <svg className="w-32 h-32" fill="none" stroke="#802BB1" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      </section>
      {/* Rezervacije CTA Section */}
      <section className="py-20 bg-gradient-to-b from-[#2D283E] to-[#1a1625] relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="bg-[#3a3452] rounded-2xl p-8 md:p-12 shadow-2xl relative overflow-hidden border border-[#802BB1]/30">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#802BB1] rounded-full filter blur-3xl opacity-20"></div>
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-[#a78bfa] rounded-full filter blur-3xl opacity-20"></div>

            <h2 className="text-3xl md:text-4xl font-bold text-[#D1D7E0] mb-4">
              Spremni za transformaciju?
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-[#802BB1] to-[#a78bfa] mx-auto mb-6 rounded-full"></div>
            <p className="text-lg text-[#D1D7E0]/90 mb-8 max-w-2xl mx-auto">
              Rezervišite svoj termin danas i doživite vrhunsku uslugu u našem salonu. Naš tim će vas dočekati sa osmehom i profesionalnošću.
            </p>
            <a
              href="/rezervacije"
              className="inline-flex items-center justify-center bg-gradient-to-r from-[#802BB1] to-[#6a2399] hover:from-[#6a2399] hover:to-[#802BB1] text-white font-medium py-4 px-10 rounded-lg text-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
            >
              Rezervišite sada
              <svg className="ml-3 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
        </div>
      </section>
      {/* Kontakt Section */}
      <section id="kontakt" className="py-20 bg-gradient-to-b from-[#1a1625] to-[#2D283E] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-[#D1D7E0] mb-4">
              Kontaktirajte <span className="text-[#802BB1]">Nas</span>
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-[#802BB1] to-[#a78bfa] mx-auto mb-6 rounded-full"></div>
            <p className="text-lg text-[#D1D7E0]/80 max-w-2xl mx-auto">
              Pišite nam ili nas posetite - rado ćemo odgovoriti na sva vaša pitanja
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Kontakt forma */}
            <div className="bg-[#3a3452] rounded-2xl p-8 shadow-xl border border-[#802BB1]/20">
              <h3 className="text-2xl font-bold text-[#D1D7E0] mb-6">Pošaljite poruku</h3>
              <form className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-[#D1D7E0]/80 mb-2">Ime i prezime</label>
                  <input
                    type="text"
                    id="name"
                    className="w-full bg-[#2D283E] border border-[#802BB1]/30 rounded-lg px-4 py-3 text-[#D1D7E0] focus:outline-none focus:ring-2 focus:ring-[#802BB1] transition-all"
                    placeholder="Vaše ime"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-[#D1D7E0]/80 mb-2">Email</label>
                  <input
                    type="email"
                    id="email"
                    className="w-full bg-[#2D283E] border border-[#802BB1]/30 rounded-lg px-4 py-3 text-[#D1D7E0] focus:outline-none focus:ring-2 focus:ring-[#802BB1] transition-all"
                    placeholder="vaš@email.com"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-[#D1D7E0]/80 mb-2">Telefon (opciono)</label>
                  <input
                    type="tel"
                    id="phone"
                    className="w-full bg-[#2D283E] border border-[#802BB1]/30 rounded-lg px-4 py-3 text-[#D1D7E0] focus:outline-none focus:ring-2 focus:ring-[#802BB1] transition-all"
                    placeholder="+387..."
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-[#D1D7E0]/80 mb-2">Poruka</label>
                  <textarea
                    id="message"
                    rows="4"
                    className="w-full bg-[#2D283E] border border-[#802BB1]/30 rounded-lg px-4 py-3 text-[#D1D7E0] focus:outline-none focus:ring-2 focus:ring-[#802BB1] transition-all"
                    placeholder="Vaša poruka..."
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#802BB1] to-[#6a2399] hover:from-[#6a2399] hover:to-[#802BB1] text-white font-medium py-3 px-6 rounded-lg text-lg transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  Pošaljite poruku
                </button>
              </form>
            </div>

            {/* Kontakt informacije */}
            <div className="space-y-8">
              <div className="bg-[#3a3452] rounded-2xl p-8 shadow-xl border border-[#802BB1]/20">
                <h3 className="text-2xl font-bold text-[#D1D7E0] mb-6">Kontakt informacije</h3>

                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="bg-[#802BB1]/10 p-3 rounded-full mr-4">
                      <Phone className="w-6 h-6 text-[#802BB1]" />
                    </div>
                    <div>
                      <h4 className="text-[#D1D7E0]/80">Telefon</h4>
                      <a href="tel:+387601234567" className="text-lg text-[#D1D7E0] hover:text-[#a78bfa] transition-colors">+387 60 123 45 67</a>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="bg-[#802BB1]/10 p-3 rounded-full mr-4">
                      <Mail className="w-6 h-6 text-[#802BB1]" />
                    </div>
                    <div>
                      <h4 className="text-[#D1D7E0]/80">Email</h4>
                      <a href="mailto:info@ladive.com" className="text-lg text-[#D1D7E0] hover:text-[#a78bfa] transition-colors">info@ladive.com</a>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="bg-[#802BB1]/10 p-3 rounded-full mr-4">
                      <MapPin className="w-6 h-6 text-[#802BB1]" />
                    </div>
                    <div>
                      <h4 className="text-[#D1D7E0]/80">Adresa</h4>
                      <p className="text-lg text-[#D1D7E0]">Trg palih boraca 12, Bihać</p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="bg-[#802BB1]/10 p-3 rounded-full mr-4">
                      <Clock className="w-6 h-6 text-[#802BB1]" />
                    </div>
                    <div>
                      <h4 className="text-[#D1D7E0]/80">Radno vreme</h4>
                      <p className="text-lg text-[#D1D7E0]">Pon-Pet: 09:00 - 20:00</p>
                      <p className="text-lg text-[#D1D7E0]">Subota: 09:00 - 18:00</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social media linkovi */}
              <div className="bg-[#3a3452] rounded-2xl p-8 shadow-xl border border-[#802BB1]/20">
                <h3 className="text-2xl font-bold text-[#D1D7E0] mb-6">Pratite nas</h3>
                <div className="flex justify-center space-x-6">
                  <a href="#" className="bg-[#802BB1]/10 p-3 rounded-full hover:bg-[#802BB1]/20 transition-colors">
                    <Instagram className="w-6 h-6 text-[#D1D7E0]" />
                  </a>
                  <a href="#" className="bg-[#802BB1]/10 p-3 rounded-full hover:bg-[#802BB1]/20 transition-colors">
                    <Facebook className="w-6 h-6 text-[#D1D7E0]" />
                  </a>
                  <a href="#" className="bg-[#802BB1]/10 p-3 rounded-full hover:bg-[#802BB1]/20 transition-colors">
                    <Twitter className="w-6 h-6 text-[#D1D7E0]" />
                  </a>
                  <a href="#" className="bg-[#802BB1]/10 p-3 rounded-full hover:bg-[#802BB1]/20 transition-colors">
                    <Youtube className="w-6 h-6 text-[#D1D7E0]" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dekorativni elementi */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#802BB1] to-transparent"></div>
        <div className="absolute bottom-10 right-10 opacity-10">
          <svg className="w-32 h-32" fill="none" stroke="#802BB1" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
      </section>
      <div className="w-3/4 h-0.5 bg-gradient-to-r from-transparent via-[#802BB1] to-transparent"></div>
    </div>
  );
}
export default HomePage;