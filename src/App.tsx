import { useState, useEffect } from 'react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Calendar, Clock, MapPin, User, ChevronLeft, ChevronRight, Phone, Instagram, QrCode, CreditCard, Sparkles, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays, isSunday } from 'date-fns';
import { es } from 'date-fns/locale';

type Professional = {
  id: number;
  name: string;
  specialty: string;
  image: string;
};

type Treatment = {
  id: number;
  name: string;
  description: string;
  priceLocal: number;
  priceHome: number;
  duration: number;
  image: string;
};

type TimeSlot = {
  time: string;
  available: boolean;
};

type BookingData = {
  serviceType: 'local' | 'home';
  treatment: Treatment | null;
  professional: Professional | null;
  date: Date | null;
  time: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  distance: number;
  totalPrice: number;
};

const professionals: Professional[] = [
  {
    id: 1,
    name: 'Camila',
    specialty: 'Especialista Principal - Lifting y Extensiones',
    image: 'https://placehold.co/200x200',
  },
  {
    id: 2,
    name: 'Nat',
    specialty: 'Especialista en Pelo por Pelo',
    image: 'https://placehold.co/200x200',
  },
  {
    id: 3,
    name: 'Santy',
    specialty: 'Especialista en Diseño de Cejas',
    image: 'https://placehold.co/200x200',
  },
];

const treatments: Treatment[] = [
  {
    id: 1,
    name: 'Lifting de Pestañas',
    description: 'Realza y curva tus pestañas naturales de forma duradera',
    priceLocal: 12000,
    priceHome: 15000,
    duration: 60,
    image: 'https://placehold.co/400x300',
  },
  {
    id: 2,
    name: 'Extensiones Pelo por Pelo',
    description: 'Extensiones individuales para un efecto natural y voluminoso',
    priceLocal: 18000,
    priceHome: 22000,
    duration: 90,
    image: 'https://placehold.co/400x300',
  },
  {
    id: 3,
    name: 'Diseño y Laminado de Cejas',
    description: 'Diseño personalizado y laminado para cejas perfectas',
    priceLocal: 8000,
    priceHome: 10000,
    duration: 45,
    image: 'https://placehold.co/400x300',
  },
  {
    id: 4,
    name: 'Retoque de Extensiones',
    description: 'Mantenimiento y relleno de extensiones existentes',
    priceLocal: 10000,
    priceHome: 13000,
    duration: 60,
    image: 'https://placehold.co/400x300',
  },
];

export default function LeonLashApp() {
  const [currentStep, setCurrentStep] = useState(0);
  const [bookingData, setBookingData] = useState<BookingData>({
    serviceType: 'local',
    treatment: null,
    professional: null,
    date: null,
    time: '',
    clientName: '',
    clientPhone: '',
    clientAddress: '',
    distance: 0,
    totalPrice: 0,
  });
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [showQRCode, setShowQRCode] = useState(false);

  const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    for (let hour = 10; hour < 20; hour++) {
      slots.push({
        time: `${hour.toString().padStart(2, '0')}:00`,
        available: Math.random() > 0.3,
      });
      if (hour < 19) {
        slots.push({
          time: `${hour.toString().padStart(2, '0')}:30`,
          available: Math.random() > 0.3,
        });
      }
    }
    return slots;
  };

  const calculateTotalPrice = () => {
    if (!bookingData.treatment) return 0;
    const basePrice = bookingData.serviceType === 'local' 
      ? bookingData.treatment.priceLocal 
      : bookingData.treatment.priceHome;
    
    if (bookingData.serviceType === 'home' && bookingData.distance > 0) {
      return basePrice + (bookingData.distance * 500);
    }
    return basePrice;
  };

  const calculateDistance = (address: string): number => {
    if (!address || address.length < 5) return 0;
    return Math.floor(Math.random() * 13) + 2;
  };

  const sendWhatsAppConfirmation = () => {
    const phone = '5491169595853';
    const message = `🌟 CONFIRMACIÓN DE TURNO - LEONLASH 🌟

✨ Tratamiento: ${bookingData.treatment?.name}
📍 Modalidad: ${bookingData.serviceType === 'local' ? 'En local - Liniers' : 'A domicilio'}
${bookingData.serviceType === 'home' ? `📫 Dirección: ${bookingData.clientAddress}\n` : ''}
👩‍💼 Profesional: ${bookingData.professional?.name || 'Cualquiera disponible'}
📅 Fecha: ${bookingData.date ? format(bookingData.date, "d 'de' MMMM, yyyy", { locale: es }) : ''}
🕐 Horario: ${bookingData.time} hs
⏱️ Duración: ${bookingData.treatment?.duration} minutos
👤 Cliente: ${bookingData.clientName}
📱 Teléfono: ${bookingData.clientPhone}
💰 TOTAL A PAGAR: $${bookingData.totalPrice.toLocaleString()}

Por favor, confirmá tu asistencia 24hs antes. ¡Te esperamos! 💖`;

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const openMercadoPago = () => {
    window.open('https://www.mercadopago.com.ar/', '_blank');
  };

  
 useEffect(() => {
  if (bookingData.date) {
    setAvailableSlots(generateTimeSlots());
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingData.date]);

  useEffect(() => {
  const newTotal = calculateTotalPrice();
  setBookingData(prev => ({
    ...prev,
    totalPrice: newTotal,
  }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingData.treatment, bookingData.serviceType, bookingData.distance]);

  const canProceedToNextStep = (): boolean => {
    switch (currentStep) {
      case 0: return bookingData.treatment !== null;
      case 1: return bookingData.serviceType === 'local' || bookingData.clientAddress.length > 5;
      case 2: return bookingData.professional !== null;
      case 3: return bookingData.date !== null;
      case 4: return bookingData.time !== '';
      case 5: return bookingData.clientName.length > 2 && bookingData.clientPhone.length >= 10;
      default: return false;
    }
  };

  const getAvailableDates = () => {
    const dates: Date[] = [];
    let currentDate = new Date();
    let daysAdded = 0;
    
    while (daysAdded < 30) {
      currentDate = addDays(currentDate, 1);
      if (!isSunday(currentDate)) {
        dates.push(new Date(currentDate));
        daysAdded++;
      }
    }
    return dates;
  };

  const availableDates = getAvailableDates();
  const steps = ['Tratamiento', 'Modalidad', 'Profesional', 'Fecha', 'Horario', 'Datos', 'Confirmación'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50">
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative min-h-screen bg-gradient-to-br from-[#1E4338] via-[#2a5c4d] to-[#1E4338] flex flex-col items-center justify-center p-6 overflow-hidden"
      >
        {/* Decoraciones */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-32 h-32 bg-[#D7B979] rounded-full blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute top-40 right-20 w-24 h-24 bg-[#D7B979] rounded-full blur-2xl opacity-15"></div>
          <div className="absolute bottom-32 left-1/4 w-40 h-40 bg-[#D7B979] rounded-full blur-3xl opacity-10"></div>
          <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-[#D7B979] rounded-full blur-2xl opacity-20"></div>
        </div>
        
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="relative z-10 text-center mb-8"
        >
          {/* Logo Real */}
          <div className="relative w-56 h-56 mx-auto mb-8">
            <div className="absolute inset-0 bg-[#D7B979] rounded-full blur-2xl opacity-30 animate-pulse"></div>
            <div className="relative w-full h-full bg-white rounded-full p-2 shadow-2xl">
              <div className="w-full h-full bg-[#1E4338] rounded-full flex items-center justify-center p-8">
                <div className="text-center p-6 rounded-lg">
                  <div className="flex items-baseline justify-center mb-2">
                    <span className="text-4xl font-serif text-[#D7B979] tracking-wider font-bold">LEON</span>
                    <span className="text-4xl font-serif text-[#D7B979] italic">lash</span>
                  </div>
                  <div className="border-t border-[#D7B979] pt-2">
                    <p className="text-xs text-[#D7B979] tracking-widest">LASH EXTENSIONS</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-5xl font-bold text-[#D7B979] mb-3 drop-shadow-lg">
              LeonLash
            </h2>
            <div className="flex items-center justify-center gap-2 mb-3">
              <Sparkles className="text-[#D7B979]" size={22} />
              <p className="text-2xl text-[#D7B979] font-semibold">
                Especialistas en Pestañas
              </p>
              <Sparkles className="text-[#D7B979]" size={22} />
            </div>
            <p className="text-white/90 max-w-md mx-auto text-lg">
              Realzamos tu belleza natural con técnicas profesionales
            </p>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="relative z-10 space-y-4 w-full max-w-sm"
        >
          <Button 
            onClick={() => setShowBookingModal(true)}
            className="w-full bg-[#D7B979] hover:bg-[#c5a866] text-[#1E4338] font-bold py-7 text-lg shadow-2xl rounded-full transform hover:scale-105 transition-all"
          >
            <Sparkles className="mr-2" size={20} />
            Reservar mi Turno
            <Heart className="ml-2" size={20} />
          </Button>
          
          <div className="flex gap-4">
            <Button 
              variant="outline"
              onClick={() => document.getElementById('servicios')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex-1 border-2 border-[#D7B979] text-[#D7B979] hover:bg-[#D7B979] hover:text-[#1E4338] rounded-full font-semibold"
            >
              Ver Servicios
            </Button>
            <Button 
              variant="outline"
              onClick={() => document.getElementById('galeria')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex-1 border-2 border-[#D7B979] text-[#D7B979] hover:bg-[#D7B979] hover:text-[#1E4338] rounded-full font-semibold"
            >
              Galería
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="absolute bottom-8 left-0 right-0 flex justify-center gap-8 text-[#D7B979]"
        >
          <a href="tel:+541169595853" className="flex items-center gap-2 hover:text-white transition transform hover:scale-110">
            <Phone size={22} />
            <span className="font-semibold">11-6959-5853</span>
          </a>
          <a href="https://instagram.com/leonlash" className="flex items-center gap-2 hover:text-white transition transform hover:scale-110">
            <Instagram size={22} />
            <span className="font-semibold">@leonlash</span>
          </a>
        </motion.div>
      </motion.section>

      {/* Sección de Servicios */}
      <section id="servicios" className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-[#1E4338] mb-3">
              Nuestros Tratamientos
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-[#D7B979] to-[#1E4338] mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Servicios profesionales para realzar tu belleza</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {treatments.map((treatment, idx) => (
              <motion.div
                key={treatment.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 border-2 border-[#D7B979]/30 hover:border-[#D7B979] bg-gradient-to-br from-white to-emerald-50/30">
                  <div className="relative">
                    <img src={treatment.image} alt={`Tratamiento ${treatment.name}`} className="w-full h-48 object-cover" />
                    <div className="absolute top-4 right-4 bg-gradient-to-r from-[#D7B979] to-[#c5a866] text-[#1E4338] px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                      ${treatment.priceLocal.toLocaleString()}
                    </div>
                  </div>
                  <CardHeader>
                    <CardTitle className="text-2xl text-[#1E4338]">
                      {treatment.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4">{treatment.description}</p>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm text-gray-600 flex items-center gap-1">
                        <Clock size={16} className="text-[#D7B979]" />
                        {treatment.duration} minutos
                      </span>
                      <span className="text-sm text-gray-600">A domicilio: ${treatment.priceHome.toLocaleString()}</span>
                    </div>
                    <Button 
                      onClick={() => {
                        setBookingData(prev => ({ ...prev, treatment }));
                        setShowBookingModal(true);
                      }}
                      className="w-full bg-gradient-to-r from-[#1E4338] to-[#2a5c4d] hover:from-[#2a5c4d] hover:to-[#1E4338] text-[#D7B979] font-bold rounded-full py-6"
                    >
                      Reservar ahora
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Sección del Equipo */}
      <section className="py-20 px-6 bg-gradient-to-br from-emerald-50 to-amber-50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-[#1E4338] mb-3">
              Nuestro Equipo
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-[#D7B979] to-[#1E4338] mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Profesionales certificadas con años de experiencia</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {professionals.map((pro, idx) => (
              <motion.div
                key={pro.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 border-2 border-[#D7B979]/50 hover:border-[#D7B979] bg-white">
                  <div className="relative">
                    <img src={pro.image} alt={`Profesional ${pro.name}`} className="w-full h-64 object-cover" />
                    {pro.id === 1 && (
                      <div className="absolute top-4 right-4 bg-gradient-to-r from-[#D7B979] to-[#c5a866] text-[#1E4338] px-3 py-1 rounded-full text-sm font-bold shadow-lg flex items-center gap-1">
                        <Sparkles size={14} />
                        Principal
                      </div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#1E4338]/90 to-transparent p-4">
                      <h3 className="text-2xl font-bold text-[#D7B979]">{pro.name}</h3>
                    </div>
                  </div>
                  <CardContent className="p-6 bg-gradient-to-b from-emerald-50/50 to-white">
                    <p className="text-gray-700 text-center font-medium">{pro.specialty}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Galería de Trabajos */}
      <section id="galeria" className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-[#1E4338] mb-3">
              Nuestros Trabajos
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-[#D7B979] to-[#1E4338] mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Resultados reales de clientas satisfechas</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative group overflow-hidden rounded-2xl shadow-lg aspect-square"
            >
              <img 
                src="https://placehold.co/300x300"
                alt="Resultado de lifting de pestañas profesional"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E4338]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-4">
                <p className="text-[#D7B979] font-bold text-lg">Lifting de Pestañas</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="relative group overflow-hidden rounded-2xl shadow-lg aspect-square"
            >
              <img 
                src="https://placehold.co/300x300"
                alt="Extensiones pelo por pelo con volumen natural"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E4338]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-4">
                <p className="text-[#D7B979] font-bold text-lg">Extensiones Pelo por Pelo</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="relative group overflow-hidden rounded-2xl shadow-lg aspect-square"
            >
              <img 
                src="https://placehold.co/300x300"
                alt="Diseño de cejas laminadas perfecto"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E4338]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-4">
                <p className="text-[#D7B979] font-bold text-lg">Diseño de Cejas</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="relative group overflow-hidden rounded-2xl shadow-lg aspect-square"
            >
              <img 
                src="https://placehold.co/300x300"
                alt="Extensiones clásicas con efecto elegante"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E4338]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-4">
                <p className="text-[#D7B979] font-bold text-lg">Extensiones Clásicas</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="relative group overflow-hidden rounded-2xl shadow-lg aspect-square"
            >
              <img 
                src="https://placehold.co/300x300"
                alt="Lifting con tinte para pestañas oscuras"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E4338]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-4">
                <p className="text-[#D7B979] font-bold text-lg">Lifting + Tinte</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
              className="relative group overflow-hidden rounded-2xl shadow-lg aspect-square"
            >
              <img 
                src="https://placehold.co/300x300"
                alt="Volumen ruso para pestañas dramáticas"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E4338]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-4">
                <p className="text-[#D7B979] font-bold text-lg">Volumen Ruso</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-[#1E4338] to-[#2a5c4d] text-white py-12 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-2xl font-bold text-[#D7B979] mb-4">LeonLash</h3>
            <p className="text-white/80">Especialistas en tratamientos de pestañas y cejas</p>
          </div>
          <div>
            <h4 className="text-[#D7B979] font-semibold mb-4 text-lg">Horarios</h4>
            <p className="text-white/80">Lunes a Sábado</p>
            <p className="text-white font-semibold text-lg">10:00 - 20:00 hs</p>
            <p className="text-white/60 text-sm mt-1">Domingos cerrado</p>
          </div>
          <div>
            <h4 className="text-[#D7B979] font-semibold mb-4 text-lg">Contacto</h4>
            <div className="space-y-2">
              <a href="tel:+541169595853" className="flex items-center gap-2 text-white/80 hover:text-[#D7B979] transition">
                <Phone size={16} />
                11-6959-5853
              </a>
              <a href="https://instagram.com/leonlash" className="flex items-center gap-2 text-white/80 hover:text-[#D7B979] transition">
                <Instagram size={16} />
                @leonlash
              </a>
              <div className="flex items-start gap-2 text-white/80">
                <MapPin size={16} className="mt-1" />
                <span>Av. Rivadavia 11234, Liniers, CABA</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/20 mt-8 pt-6 text-center text-white/60">
          <p>© 2025 LeonLash. Todos los derechos reservados.</p>
        </div>
      </footer>

      {/* Modal de Reserva */}
      <AnimatePresence>
        {showBookingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowBookingModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden my-8 shadow-2xl"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-[#1E4338] via-[#2a5c4d] to-[#1E4338] p-6 text-white">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-2xl font-bold text-[#D7B979] flex items-center gap-2">
                    <Sparkles size={24} />
                    Reservar Turno
                  </h3>
                  <button onClick={() => setShowBookingModal(false)} className="text-[#D7B979] hover:bg-white/20 rounded-full p-2 transition">
                    <span className="text-2xl">×</span>
                  </button>
                </div>
                
                {/* Progress Bar */}
                <div className="flex items-center gap-2">
                  {steps.map((step, idx) => (
                    <div key={idx} className="flex-1">
                      <div className={`w-full h-3 rounded-full transition-all duration-300 ${idx <= currentStep ? 'bg-[#D7B979] shadow-lg' : 'bg-white/30'}`} />
                      <p className="text-xs mt-2 text-center font-semibold text-white">{idx === currentStep && step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-220px)]">
                <AnimatePresence mode="wait">
                  {/* Paso 0: Selección de Tratamiento */}
                  {currentStep === 0 && (
                    <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <h4 className="text-2xl font-bold text-[#1E4338] mb-6 flex items-center gap-2">
                        <Sparkles className="text-[#D7B979]" />
                        Selecciona tu tratamiento
                      </h4>
                      <div className="space-y-4">
                        {treatments.map((treatment) => (
                          <Card
                            key={treatment.id}
                            className={`cursor-pointer transition-all duration-300 hover:shadow-xl ${
                              bookingData.treatment?.id === treatment.id 
                                ? 'border-3 border-[#D7B979] bg-gradient-to-r from-emerald-50 to-amber-50 shadow-lg scale-105' 
                                : 'border-2 border-gray-200 hover:border-[#D7B979]'
                            }`}
                            onClick={() => setBookingData(prev => ({ ...prev, treatment }))}
                          >
                            <CardContent className="p-5 flex gap-4">
                              <img src={treatment.image} alt={`Tratamiento ${treatment.name}`} className="w-24 h-24 object-cover rounded-xl shadow-md" />
                              <div className="flex-1">
                                <h5 className="font-bold text-[#1E4338] text-lg mb-1">{treatment.name}</h5>
                                <p className="text-sm text-gray-600 mb-3">{treatment.description}</p>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-500 flex items-center gap-1">
                                    <Clock size={14} className="text-[#D7B979]" />
                                    {treatment.duration} min
                                  </span>
                                  <span className="font-bold text-xl text-[#D7B979]">${treatment.priceLocal.toLocaleString()}</span>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Paso 1: Modalidad */}
                  {currentStep === 1 && (
                    <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <h4 className="text-2xl font-bold text-[#1E4338] mb-6 flex items-center gap-2">
                        <MapPin className="text-[#D7B979]" />
                        ¿Dónde te atendemos?
                      </h4>
                      
                      <div className="space-y-4">
                        <Card 
                          className={`cursor-pointer transition-all duration-300 ${
                            bookingData.serviceType === 'local' 
                              ? 'border-3 border-[#D7B979] bg-gradient-to-r from-emerald-50 to-amber-50 shadow-lg' 
                              : 'border-2 border-gray-200 hover:border-[#D7B979]'
                          }`}
                          onClick={() => setBookingData(prev => ({ ...prev, serviceType: 'local' }))}
                        >
                          <CardContent className="p-5">
                            <div className="flex items-start gap-4">
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                bookingData.serviceType === 'local' ? 'border-[#D7B979] bg-[#D7B979]' : 'border-gray-300'
                              }`}>
                                {bookingData.serviceType === 'local' && (
                                  <div className="w-3 h-3 bg-white rounded-full"></div>
                                )}
                              </div>
                              <div className="flex-1">
                                <p className="font-bold text-[#1E4338] text-lg mb-1">En nuestro local - Liniers</p>
                                <p className="text-sm text-gray-600 mb-3">Av. Rivadavia 11234, Liniers</p>
                                <p className="font-bold text-2xl text-[#D7B979]">${bookingData.treatment?.priceLocal.toLocaleString()}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card 
                          className={`cursor-pointer transition-all duration-300 ${
                            bookingData.serviceType === 'home' 
                              ? 'border-3 border-[#D7B979] bg-gradient-to-r from-emerald-50 to-amber-50 shadow-lg' 
                              : 'border-2 border-gray-200 hover:border-[#D7B979]'
                          }`}
                          onClick={() => setBookingData(prev => ({ ...prev, serviceType: 'home' }))}
                        >
                          <CardContent className="p-5">
                            <div className="flex items-start gap-4">
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                bookingData.serviceType === 'home' ? 'border-[#D7B979] bg-[#D7B979]' : 'border-gray-300'
                              }`}>
                                {bookingData.serviceType === 'home' && (
                                  <div className="w-3 h-3 bg-white rounded-full"></div>
                                )}
                              </div>
                              <div className="flex-1">
                                <p className="font-bold text-[#1E4338] text-lg mb-1">Servicio a domicilio</p>
                                <p className="text-sm text-gray-600 mb-3">Vamos hasta tu casa</p>
                                <p className="font-bold text-2xl text-[#D7B979]">${bookingData.treatment?.priceHome.toLocaleString()}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {bookingData.serviceType === 'home' && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3 mt-6">
                          <Label htmlFor="address" className="text-lg font-semibold text-[#1E4338]">Tu dirección o barrio</Label>
                          <Input
                            id="address"
                            placeholder="Ej: Flores, Caballito, Av. Corrientes 1234..."
                            value={bookingData.clientAddress}
                            onChange={(e) => {
                              const address = e.target.value;
                              const distance = calculateDistance(address);
                              setBookingData(prev => ({ ...prev, clientAddress: address, distance }));
                            }}
                            className="border-2 border-[#D7B979]/50 focus:border-[#D7B979] rounded-xl"
                          />
                          
                          {bookingData.distance > 0 && (
                            <Card className="bg-gradient-to-r from-emerald-50 to-amber-50 border-2 border-[#D7B979]">
                              <CardContent className="p-5">
                                <div className="flex items-center gap-2 mb-3">
                                  <MapPin className="text-[#D7B979]" size={22} />
                                  <span className="font-bold text-lg text-[#1E4338]">Distancia estimada: {bookingData.distance} km</span>
                                </div>
                                <p className="text-gray-700 mb-2">
                                  Costo adicional por traslado: <span className="font-bold text-[#D7B979] text-lg">${(bookingData.distance * 500).toLocaleString()}</span>
                                </p>
                                <p className="text-[#1E4338] text-lg">
                                  Total del servicio: <span className="font-bold text-2xl text-[#D7B979]">${bookingData.totalPrice.toLocaleString()}</span>
                                </p>
                              </CardContent>
                            </Card>
                          )}
                        </motion.div>
                      )}
                    </motion.div>
                  )}

                  {/* Paso 2: Selección de Profesional */}
                  {currentStep === 2 && (
                    <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <h4 className="text-2xl font-bold text-[#1E4338] mb-6 flex items-center gap-2">
                        <User className="text-[#D7B979]" />
                        ¿Con quién querés tu turno?
                      </h4>
                      
                      <Card 
                        className={`cursor-pointer hover:shadow-xl transition-all duration-300 ${
                          bookingData.professional === null 
                            ? 'border-3 border-[#D7B979] bg-gradient-to-r from-emerald-50 to-amber-50' 
                            : 'border-2 border-gray-200'
                        }`}
                        onClick={() => setBookingData(prev => ({ ...prev, professional: null }))}
                      >
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                              bookingData.professional === null ? 'border-[#D7B979] bg-[#D7B979]' : 'border-gray-300'
                            }`}>
                              {bookingData.professional === null && (
                                <div className="w-3 h-3 bg-white rounded-full"></div>
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-[#1E4338] text-lg">Cualquier profesional disponible</p>
                              <p className="text-sm text-gray-600">Te asignamos según disponibilidad</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {professionals.map((pro) => (
                        <Card
                          key={pro.id}
                          className={`cursor-pointer transition-all duration-300 hover:shadow-xl ${
                            bookingData.professional?.id === pro.id 
                              ? 'border-3 border-[#D7B979] bg-gradient-to-r from-emerald-50 to-amber-50 shadow-lg' 
                              : 'border-2 border-gray-200 hover:border-[#D7B979]'
                          }`}
                          onClick={() => setBookingData(prev => ({ ...prev, professional: pro }))}
                        >
                          <CardContent className="p-5 flex gap-4">
                            <div className="relative">
                              <img src={pro.image} alt={`Profesional ${pro.name}`} className="w-20 h-20 object-cover rounded-full border-4 border-[#D7B979]/50 shadow-lg" />
                              {pro.id === 1 && (
                                <div className="absolute -top-2 -right-2 bg-gradient-to-r from-[#D7B979] to-[#c5a866] rounded-full p-1">
                                  <Sparkles size={16} className="text-[#1E4338]" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1">
                              <h5 className="font-bold text-[#1E4338] text-lg flex items-center gap-2">
                                {pro.name}
                                {pro.id === 1 && (
                                  <span className="text-xs bg-gradient-to-r from-[#D7B979] to-[#c5a866] text-[#1E4338] px-3 py-1 rounded-full font-bold">
                                    Principal
                                  </span>
                                )}
                              </h5>
                              <p className="text-sm text-gray-600 mt-1">{pro.specialty}</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </motion.div>
                  )}

                  {/* Paso 3: Selección de Fecha */}
                  {currentStep === 3 && (
                    <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <h4 className="text-2xl font-bold text-[#1E4338] mb-4 flex items-center gap-2">
                        <Calendar className="text-[#D7B979]" />
                        Selecciona una fecha
                      </h4>
                      <p className="text-gray-700 mb-6 bg-emerald-50 p-3 rounded-lg border-l-4 border-[#D7B979]">
                        Atendemos de Lunes a Sábado. Los domingos no trabajamos.
                      </p>
                      
                      <div className="grid grid-cols-3 gap-3">
                        {availableDates.slice(0, 15).map((date) => {
                          const isSelected = bookingData.date && format(bookingData.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd');
                          
                          return (
                            <Card
                              key={date.toISOString()}
                              className={`cursor-pointer transition-all duration-300 ${
                                isSelected 
                                  ? 'border-3 border-[#D7B979] bg-gradient-to-br from-[#1E4338] to-[#2a5c4d] text-white shadow-xl scale-110' 
                                  : 'border-2 border-gray-200 hover:border-[#D7B979] hover:shadow-lg'
                              }`}
                              onClick={() => setBookingData(prev => ({ ...prev, date }))}
                            >
                              <CardContent className="p-4 text-center">
                                <p className={`text-xs mb-2 font-semibold ${isSelected ? 'text-[#D7B979]' : 'text-gray-500'}`}>
                                  {format(date, 'EEEE', { locale: es })}
                                </p>
                                <p className={`text-3xl font-bold ${isSelected ? 'text-[#D7B979]' : 'text-[#1E4338]'}`}>
                                  {format(date, 'd')}
                                </p>
                                <p className={`text-sm mt-1 ${isSelected ? 'text-white/90' : 'text-gray-600'}`}>
                                  {format(date, 'MMM', { locale: es })}
                                </p>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {/* Paso 4: Selección de Horario */}
                  {currentStep === 4 && (
                    <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <h4 className="text-2xl font-bold text-[#1E4338] mb-4 flex items-center gap-2">
                        <Clock className="text-[#D7B979]" />
                        Horarios disponibles
                      </h4>
                      <p className="text-gray-700 mb-6 bg-amber-50 p-3 rounded-lg border-l-4 border-[#D7B979]">
                        <span className="font-semibold text-[#1E4338]">{bookingData.date && format(bookingData.date, "d 'de' MMMM", { locale: es })}</span>
                        {bookingData.professional && <span className="text-[#D7B979]"> - {bookingData.professional.name}</span>}
                      </p>
                      
                      <div className="grid grid-cols-3 gap-3">
                        {availableSlots.map((slot) => (
                          <Button
                            key={slot.time}
                            disabled={!slot.available}
                            onClick={() => setBookingData(prev => ({ ...prev, time: slot.time }))}
                            className={`py-6 rounded-xl font-semibold transition-all duration-300 ${
                              bookingData.time === slot.time
                                ? 'bg-gradient-to-r from-[#1E4338] to-[#2a5c4d] text-[#D7B979] shadow-lg scale-110'
                                : slot.available
                                ? 'bg-white border-2 border-[#D7B979] text-[#1E4338] hover:bg-emerald-50'
                                : 'opacity-30 cursor-not-allowed bg-gray-100'
                            }`}
                          >
                            <Clock className="mr-2" size={16} />
                            {slot.time}
                          </Button>
                        ))}
                      </div>

                      {availableSlots.filter(s => !s.available).length > 0 && (
                        <p className="text-sm text-gray-500 mt-6 text-center bg-gray-50 p-3 rounded-lg">
                          Los horarios en gris ya están ocupados
                        </p>
                      )}
                    </motion.div>
                  )}

                  {/* Paso 5: Datos del Cliente */}
                  {currentStep === 5 && (
                    <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                      <h4 className="text-2xl font-bold text-[#1E4338] mb-6 flex items-center gap-2">
                        <Heart className="text-[#D7B979]" />
                        Tus datos de contacto
                      </h4>
                      
                      <div className="space-y-5">
                        <div>
                          <Label htmlFor="clientName" className="text-[#1E4338] font-semibold mb-2 block">Nombre completo</Label>
                          <Input
                            id="clientName"
                            placeholder="María González"
                            value={bookingData.clientName}
                            onChange={(e) => setBookingData(prev => ({ ...prev, clientName: e.target.value }))}
                            className="border-2 border-[#D7B979]/50 focus:border-[#D7B979] rounded-xl py-6 text-lg"
                          />
                        </div>

                        <div>
                          <Label htmlFor="clientPhone" className="text-[#1E4338] font-semibold mb-2 block">Teléfono / WhatsApp</Label>
                          <Input
                            id="clientPhone"
                            type="tel"
                            placeholder="11 6959 5853"
                            value={bookingData.clientPhone}
                            onChange={(e) => setBookingData(prev => ({ ...prev, clientPhone: e.target.value }))}
                            className="border-2 border-[#D7B979]/50 focus:border-[#D7B979] rounded-xl py-6 text-lg"
                          />
                        </div>

                        {bookingData.serviceType === 'home' && (
                          <div>
                            <Label className="text-[#1E4338] font-semibold mb-2 block">Dirección confirmada</Label>
                            <Input value={bookingData.clientAddress} disabled className="bg-emerald-50 border-2 border-[#D7B979]/30 rounded-xl py-6 text-lg" />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* Paso 6: Confirmación */}
                  {currentStep === 6 && (
                    <motion.div key="step6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                      <h4 className="text-2xl font-bold text-[#1E4338] mb-6 flex items-center gap-2">
                        <Sparkles className="text-[#D7B979]" />
                        Resumen de tu reserva
                      </h4>

                      <Card className="bg-gradient-to-br from-[#1E4338] via-[#2a5c4d] to-[#1E4338] text-white border-none shadow-2xl">
                        <CardHeader>
                          <CardTitle className="text-[#D7B979] text-2xl flex items-center gap-2">
                            <Heart size={24} />
                            {bookingData.treatment?.name}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-white/80">Modalidad:</span>
                            <span className="font-bold text-[#D7B979]">{bookingData.serviceType === 'local' ? 'En local - Liniers' : 'A domicilio'}</span>
                          </div>

                          {bookingData.serviceType === 'home' && (
                            <div className="flex justify-between items-center">
                              <span className="text-white/80">Dirección:</span>
                              <span className="font-semibold text-sm text-[#D7B979]">{bookingData.clientAddress}</span>
                            </div>
                          )}

                          <div className="flex justify-between items-center">
                            <span className="text-white/80">Profesional:</span>
                            <span className="font-bold text-[#D7B979]">{bookingData.professional?.name || 'Cualquiera disponible'}</span>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-white/80">Fecha:</span>
                            <span className="font-bold text-[#D7B979]">{bookingData.date && format(bookingData.date, "d 'de' MMMM, yyyy", { locale: es })}</span>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-white/80">Horario:</span>
                            <span className="font-bold text-lg text-[#D7B979]">{bookingData.time} hs</span>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-white/80">Duración:</span>
                            <span className="font-bold text-[#D7B979]">{bookingData.treatment?.duration} minutos</span>
                          </div>

                          <div className="border-t-2 border-[#D7B979]/50 pt-4 mt-4">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-xl text-white">TOTAL A PAGAR:</span>
                              <span className="font-bold text-4xl text-[#D7B979]">${bookingData.totalPrice.toLocaleString()}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="border-2 border-[#D7B979] bg-gradient-to-r from-emerald-50 to-white">
                        <CardHeader>
                          <CardTitle className="text-[#1E4338] flex items-center gap-2">
                            <User className="text-[#D7B979]" size={22} />
                            Datos de contacto
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                              <User size={20} className="text-[#1E4338]" />
                            </div>
                            <span className="text-[#1E4338] font-semibold text-lg">{bookingData.clientName}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                              <Phone size={20} className="text-[#D7B979]" />
                            </div>
                            <span className="text-[#1E4338] font-semibold text-lg">{bookingData.clientPhone}</span>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-gradient-to-r from-amber-50 to-emerald-50 border-2 border-[#D7B979]">
                        <CardHeader>
                          <CardTitle className="text-[#1E4338] flex items-center gap-2">
                            <CreditCard className="text-[#D7B979]" size={22} />
                            Opciones de pago (opcional)
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <p className="text-gray-700">Podés pagar ahora o en el local.</p>
                          
                          <div className="grid grid-cols-2 gap-3">
                            <Button 
                              onClick={() => setShowQRCode(true)} 
                              className="bg-white border-2 border-[#D7B979] text-[#1E4338] hover:bg-emerald-50 rounded-xl py-6 font-bold"
                            >
                              <QrCode className="mr-2" size={18} />
                              Ver QR
                            </Button>
                            
                            <Button 
                              onClick={openMercadoPago} 
                              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl py-6 font-bold"
                            >
                              <CreditCard className="mr-2" size={18} />
                              Mercado Pago
                            </Button>
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-sm mt-4">
                            <div className="bg-white p-3 rounded-lg text-center border-2 border-[#D7B979]/30 font-semibold text-[#1E4338]">Efectivo</div>
                            <div className="bg-white p-3 rounded-lg text-center border-2 border-[#D7B979]/30 font-semibold text-[#1E4338]">Transferencia</div>
                            <div className="bg-white p-3 rounded-lg text-center border-2 border-[#D7B979]/30 font-semibold text-[#1E4338]">Tarjeta</div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-400">
                        <CardContent className="p-5">
                          <p className="text-gray-800 flex items-start gap-2">
                            <span className="text-2xl">💖</span>
                            <span><strong>Importante:</strong> Al confirmar, se enviará un mensaje de WhatsApp con todos los detalles de tu reserva.</span>
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer con botones */}
              <div className="p-6 bg-gradient-to-r from-emerald-50 to-amber-50 border-t-2 border-[#D7B979]/30 flex gap-3">
                {currentStep > 0 && (
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentStep(prev => prev - 1)} 
                    className="flex-1 border-2 border-[#1E4338] text-[#1E4338] hover:bg-emerald-50 rounded-xl py-6 font-semibold"
                  >
                    <ChevronLeft className="mr-2" />
                    Anterior
                  </Button>
                )}

                {currentStep < 6 && (
                  <Button
                    onClick={() => setCurrentStep(prev => prev + 1)}
                    disabled={!canProceedToNextStep()}
                    className="flex-1 bg-gradient-to-r from-[#D7B979] to-[#c5a866] hover:from-[#c5a866] hover:to-[#D7B979] text-[#1E4338] font-bold py-6 rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Siguiente
                    <ChevronRight className="ml-2" />
                  </Button>
                )}

                {currentStep === 6 && (
                  <Button
                    onClick={() => {
                      sendWhatsAppConfirmation();
                      setShowBookingModal(false);
                      setCurrentStep(0);
                      setBookingData({
                        serviceType: 'local',
                        treatment: null,
                        professional: null,
                        date: null,
                        time: '',
                        clientName: '',
                        clientPhone: '',
                        clientAddress: '',
                        distance: 0,
                        totalPrice: 0,
                      });
                    }}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-6 rounded-xl shadow-lg"
                  >
                    Confirmar y Enviar por WhatsApp
                  </Button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal QR */}
      <AnimatePresence>
        {showQRCode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowQRCode(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, rotate: -5 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.8, opacity: 0, rotate: 5 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl border-4 border-[#D7B979]"
            >
              <div className="mb-6">
                <Sparkles className="text-[#D7B979] mx-auto mb-3" size={32} />
                <h3 className="text-3xl font-bold text-[#1E4338]">
                  Escanea para pagar
                </h3>
              </div>
              
              <div className="bg-gradient-to-br from-emerald-50 to-amber-50 p-6 rounded-2xl border-4 border-[#D7B979] mb-6 inline-block shadow-xl">
                <img src="https://placehold.co/250x250" alt="Código QR para pago" className="w-64 h-64" />
              </div>

              <div className="space-y-2 mb-6">
                <p className="text-gray-600 text-lg">Monto total:</p>
                <p className="text-5xl font-bold text-[#D7B979]">
                  ${bookingData.totalPrice.toLocaleString()}
                </p>
              </div>

              <p className="text-gray-600 mb-6 bg-yellow-50 p-4 rounded-lg border-l-4 border-[#D7B979]">
                Escanea este QR con tu app de Mercado Pago o cualquier app de pagos
              </p>

              <Button 
                onClick={() => setShowQRCode(false)} 
                className="w-full bg-gradient-to-r from-[#1E4338] to-[#2a5c4d] hover:from-[#2a5c4d] hover:to-[#1E4338] text-[#D7B979] font-bold py-6 rounded-xl shadow-lg"
              >
                Cerrar
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}