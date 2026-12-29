import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  MapPin,
  Phone,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Heart,
  Building2,
  Lock,
  Plus,
  Trash2,
  MessageCircle,
  Info,
  Edit3,
  Check,
  ArrowLeft,
  LogOut
} from 'lucide-react';

// CONFIGURAÇÕES PRINCIPAIS
const WHATSAPP_NUMBER = '5561986649406';
const ADMIN_PASSWORD = 'stefany2026'; // Troque aqui se quiser outra senha

const SERVICES = [
  { id: 'miofascial', name: 'Liberação miofascial', desc: 'Alívio de tensões musculares profundas e pontos de gatilho.', duration: '50 min' },
  { id: 'ventosa', name: 'Ventosaterapia', desc: 'Melhora da circulação sanguínea e alívio de dores.', duration: '50 min' },
  { id: 'drenagem', name: 'Drenagem linfática', desc: 'Redução de inchaço, retenção de líquidos e toxinas.', duration: '50 min' },
  { id: 'modeladora', name: 'Massagem modeladora', desc: 'Estímulo do metabolismo local e contorno corporal.', duration: '50 min' },
  { id: 'relaxante', name: 'Massagem relaxante', desc: 'Redução do estresse, ansiedade e promoção de bem-estar.', duration: '50 min' },
];

const PACKAGES = [
  { id: 'avulsa', name: 'Sessão Avulsa', price: 120, sessions: 1, label: 'R$ 120,00' },
  { id: 'mensal', name: 'Pacote Mensal (4 sessões)', price: 400, sessions: 4, label: 'R$ 400,00', badge: 'Mais popular' },
  { id: 'bimestral', name: 'Pacote Bimestral (8 sessões)', price: 720, sessions: 8, label: 'R$ 720,00', badge: 'Melhor valor' },
];

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'
];

const getTodayStr = () => {
  const d = new Date();
  return d.toISOString().split('T')[0];
};

const timeToMinutes = (timeStr) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

export default function App() {
  const [mode, setMode] = useState('client'); // 'client' | 'login' | 'admin'
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [adminTab, setAdminTab] = useState('requests'); // 'requests' | 'clinics'

  // Nomes das clínicas editáveis
  const [clinicNames, setClinicNames] = useState(() => {
    const saved = localStorage.getItem('sm_clinic_names');
    return saved ? JSON.parse(saved) : { clinic1: 'Clínica 1', clinic2: 'Clínica 2' };
  });

  // Turnos nas clínicas e bloqueios manuais
  const [blocks, setBlocks] = useState(() => {
    const saved = localStorage.getItem('sm_blocks');
    if (saved) return JSON.parse(saved);
    const today = getTodayStr();
    return [
      { id: 'b1', date: today, start: '08:00', end: '10:30', type: 'clinic1', note: 'Turno da manhã' },
      { id: 'b2', date: today, start: '14:00', end: '17:00', type: 'clinic2', note: 'Atendimentos fixos' },
    ];
  });

  // Solicitações de agendamento domiciliar
  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('sm_bookings');
    if (saved) return JSON.parse(saved);
    const today = getTodayStr();
    return [
      {
        id: 'req1',
        name: 'Camila Ferreira',
        phone: '61991234567',
        neighborhood: 'Setor Central, Gama - DF',
        service: 'Liberação miofascial',
        package: 'Sessão Avulsa',
        price: 'R$ 120,00',
        date: today,
        time: '11:00',
        status: 'pending',
        notes: 'Muita tensão na região cervical e ombros.'
      },
      {
        id: 'req2',
        name: 'Juliana Costa',
        phone: '61998765432',
        neighborhood: 'Setor Sul, Gama - DF',
        service: 'Drenagem linfática',
        package: 'Pacote Mensal (4 sessões)',
        price: 'R$ 400,00',
        date: today,
        time: '18:00',
        status: 'approved',
        notes: 'Primeira sessão do pacote.'
      }
    ];
  });

  // Estados do formulário da cliente
  const [selectedService, setSelectedService] = useState(SERVICES[0].name);
  const [selectedPackage, setSelectedPackage] = useState(PACKAGES[0]);
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [selectedTime, setSelectedTime] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Estados do formulário de bloqueio / clínica
  const [newBlockDate, setNewBlockDate] = useState(getTodayStr());
  const [newBlockStart, setNewBlockStart] = useState('08:00');
  const [newBlockEnd, setNewBlockEnd] = useState('12:00');
  const [newBlockType, setNewBlockType] = useState('clinic1');
  const [newBlockNote, setNewBlockNote] = useState('');
  const [editingClinics, setEditingClinics] = useState(false);
  const [tempClinic1, setTempClinic1] = useState(clinicNames.clinic1);
  const [tempClinic2, setTempClinic2] = useState(clinicNames.clinic2);

  useEffect(() => {
    localStorage.setItem('sm_clinic_names', JSON.stringify(clinicNames));
  }, [clinicNames]);

  useEffect(() => {
    localStorage.setItem('sm_blocks', JSON.stringify(blocks));
  }, [blocks]);

  useEffect(() => {
    localStorage.setItem('sm_bookings', JSON.stringify(bookings));
  }, [bookings]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setMode('admin');
      setPasswordInput('');
      setLoginError('');
    } else {
      setLoginError('Senha incorreta. Tente novamente.');
    }
  };

  const getSlotStatus = (date, time) => {
    const slotStart = timeToMinutes(time);
    const slotEnd = slotStart + 50;

    for (const b of blocks) {
      if (b.date !== date) continue;
      const bStart = timeToMinutes(b.start);
      const bEnd = timeToMinutes(b.end);
      if (slotStart < bEnd && slotEnd > bStart) {
        return {
          available: false,
          reason: b.type === 'clinic1' ? clinicNames.clinic1 : b.type === 'clinic2' ? clinicNames.clinic2 : 'Horário bloqueado',
          type: b.type
        };
      }
      if (slotStart >= bEnd && slotStart - bEnd < 45) {
        return {
          available: true,
          warning: true,
          warningMsg: `Próximo ao fim de ${b.type === 'clinic1' ? clinicNames.clinic1 : b.type === 'clinic2' ? clinicNames.clinic2 : 'bloqueio'} (${b.end})`
        };
      }
    }

    for (const req of bookings) {
      if (req.date !== date || req.status !== 'approved') continue;
      const rStart = timeToMinutes(req.time);
      const rEnd = rStart + 50;
      if (slotStart < rEnd && slotEnd > rStart) {
        return { available: false, reason: 'Já reservado', type: 'booked' };
      }
    }

    return { available: true, warning: false };
  };

  const detectConflict = (req) => {
    const reqStart = timeToMinutes(req.time);
    const reqEnd = reqStart + 50;
    const conflicts = [];

    for (const b of blocks) {
      if (b.date !== req.date) continue;
      const bStart = timeToMinutes(b.start);
      const bEnd = timeToMinutes(b.end);
      const label = b.type === 'clinic1' ? clinicNames.clinic1 : b.type === 'clinic2' ? clinicNames.clinic2 : 'Bloqueio manual';

      if (reqStart < bEnd && reqEnd > bStart) {
        conflicts.push(`Sobrepõe horário em ${label} (${b.start}–${b.end})`);
      } else if (reqStart >= bEnd && reqStart - bEnd < 45) {
        conflicts.push(`Deslocamento apertado (${reqStart - bEnd} min após ${label} às ${b.end})`);
      } else if (bStart >= reqEnd && bStart - reqEnd < 45) {
        conflicts.push(`Deslocamento apertado (${bStart - reqEnd} min antes de ${label} às ${b.start})`);
      }
    }

    for (const other of bookings) {
      if (other.id === req.id || other.date !== req.date || other.status !== 'approved') continue;
      const oStart = timeToMinutes(other.time);
      const oEnd = oStart + 50;
      if (reqStart < oEnd && reqEnd > oStart) {
        conflicts.push(`Conflito com ${other.name} (${other.time})`);
      } else if (Math.abs(reqStart - oEnd) < 45 || Math.abs(oStart - reqEnd) < 45) {
        conflicts.push(`Intervalo curto com atendimento de ${other.name} (${other.time})`);
      }
    }

    return conflicts;
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!selectedTime || !clientName || !clientPhone || !clientAddress) return;

    const newReq = {
      id: 'req_' + Date.now(),
      name: clientName,
      phone: clientPhone.replace(/\D/g, ''),
      neighborhood: clientAddress,
      service: selectedService,
      package: selectedPackage.name,
      price: selectedPackage.label,
      date: selectedDate,
      time: selectedTime,
      status: 'pending',
      notes: clientNotes
    };

    setBookings([newReq, ...bookings]);
    setBookingSuccess(true);
    setClientName('');
    setClientPhone('');
    setClientAddress('');
    setClientNotes('');
    setSelectedTime('');
  };

  const handleStatusChange = (id, newStatus) => {
    setBookings(bookings.map(b => b.id === id ? { ...b, status: newStatus } : b));
  };

  const handleAddBlock = (e) => {
    e.preventDefault();
    if (!newBlockDate || !newBlockStart || !newBlockEnd) return;
    const block = {
      id: 'b_' + Date.now(),
      date: newBlockDate,
      start: newBlockStart,
      end: newBlockEnd,
      type: newBlockType,
      note: newBlockNote
    };
    setBlocks([...blocks, block]);
    setNewBlockNote('');
  };

  const handleDeleteBlock = (id) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const handleSaveClinicNames = () => {
    setClinicNames({
      clinic1: tempClinic1.trim() || 'Clínica 1',
      clinic2: tempClinic2.trim() || 'Clínica 2'
    });
    setEditingClinics(false);
  };

  const getWhatsAppLink = (req, statusType) => {
    const cleanPhone = req.phone.startsWith('55') ? req.phone : `55${req.phone}`;
    let msg = '';
    if (statusType === 'approved') {
      msg = `Olá, ${req.name}! Aqui é a Stéfany Medrado. Seu atendimento domiciliar de *${req.service}* (${req.package}) para o dia *${formatDateBR(req.date)}* às *${req.time}* está *CONFIRMADO*! Chegarei de 10 a 15 minutinhos antes para organizar tudo. Até logo! ✨`;
    } else {
      msg = `Olá, ${req.name}! Aqui é a Stéfany Medrado. Recebi sua solicitação para *${req.service}* no dia *${formatDateBR(req.date)}* às *${req.time}*, mas infelizmente esse horário não está mais disponível na minha agenda. Podemos verificar outro horário para você?`;
    }
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  const formatDateBR = (isoDate) => {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-');
    return `${d}/${m}/${y}`;
  };

  const pendingCount = useMemo(() => bookings.filter(b => b.status === 'pending').length, [bookings]);

  return (
    <div className="min-h-screen bg-[#F7F3EC] text-[#2F3A2A] font-sans">
      {mode === 'login' && (
        /* ==================== TELA DE LOGIN ==================== */
        <main className="min-h-screen flex items-center justify-center px-4 py-12">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#E5DEC9] w-full max-w-sm space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#F7F3EC] border border-[#E5DEC9] text-[#4A5D41]">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="font-serif text-2xl text-[#4A5D41] font-semibold">Área da Profissional</h1>
              <p className="text-xs text-[#5B6854]">Digite sua senha para gerenciar a agenda.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input
                  type="password"
                  required
                  placeholder="Digite a senha"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setLoginError('');
                  }}
                  className="w-full rounded-xl border border-[#E5DEC9] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D41]"
                />
                {loginError && <p className="text-xs text-red-600 mt-1.5">{loginError}</p>}
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#4A5D41] text-white text-sm font-semibold hover:bg-[#3E4E36] transition"
              >
                Entrar no painel
              </button>
            </form>

            <button
              onClick={() => {
                setMode('client');
                setPasswordInput('');
                setLoginError('');
              }}
              className="w-full flex items-center justify-center gap-1.5 text-xs text-[#6B7F5E] hover:text-[#4A5D41]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Voltar para o site
            </button>
          </div>
        </main>
      )}

      {mode === 'client' && (
        /* ==================== VISÃO DA CLIENTE ==================== */
        <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12 space-y-10">
          <header className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border-2 border-[#C5A059]/60 bg-white shadow-sm">
              <span className="font-serif text-3xl text-[#4A5D41] tracking-tighter">SM</span>
            </div>
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#4A5D41] font-semibold">
                Stéfany Medrado
              </h1>
              <p className="text-[#C5A059] font-medium tracking-wide uppercase text-xs sm:text-sm mt-1">
                Head Spa & Massoterapia • Fisioterapeuta
              </p>
            </div>
            <div className="inline-flex flex-wrap justify-center gap-2 text-xs">
              <span className="bg-white border border-[#E5DEC9] px-3 py-1.5 rounded-full flex items-center gap-1.5 text-[#4A5D41]">
                <Heart className="w-3.5 h-3.5 text-[#C5A059]" /> Exclusivo para mulheres
              </span>
              <span className="bg-white border border-[#E5DEC9] px-3 py-1.5 rounded-full flex items-center gap-1.5 text-[#4A5D41]">
                <MapPin className="w-3.5 h-3.5 text-[#C5A059]" /> Gama – DF (até 50 km incluso)
              </span>
            </div>
          </header>

          <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#E5DEC9]">
            <h2 className="font-serif text-2xl text-[#4A5D41] text-center mb-6">
              Como funciona o atendimento domiciliar
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { num: '1', title: 'Você marca', desc: 'Escolha o melhor dia e horário disponível aqui no site.' },
                { num: '2', title: 'Eu vou até você', desc: 'Vou até a sua casa com todo o material necessário.' },
                { num: '3', title: 'Chego antes', desc: 'Chego de 10 a 15 minutinhos antes para organizar tudo.' },
                { num: '4', title: 'Sua massagem', desc: 'Duração de 50 minutos com todo o cuidado que você merece.' },
              ].map((step) => (
                <div key={step.num} className="bg-[#F7F3EC] rounded-2xl p-4 border border-[#E5DEC9]/60">
                  <div className="w-7 h-7 rounded-full bg-[#4A5D41] text-white text-xs font-bold flex items-center justify-center mb-2.5">
                    {step.num}
                  </div>
                  <h3 className="font-semibold text-[#4A5D41] text-sm">{step.title}</h3>
                  <p className="text-xs text-[#5B6854] mt-1 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-[#4A5D41] text-center">Valores & Pacotes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {PACKAGES.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPackage(pkg)}
                  className={`text-left rounded-2xl p-5 border-2 transition-all relative bg-white ${
                    selectedPackage.id === pkg.id
                      ? 'border-[#4A5D41] shadow-md'
                      : 'border-[#E5DEC9] hover:border-[#C5A059]'
                  }`}
                >
                  {pkg.badge && (
                    <span className="absolute -top-2.5 right-4 bg-[#C5A059] text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                      {pkg.badge}
                    </span>
                  )}
                  <p className="font-medium text-[#4A5D41] text-sm">{pkg.name}</p>
                  <p className="text-2xl font-bold text-[#2F3A2A] mt-2">{pkg.label}</p>
                  <p className="text-xs text-[#6B7F5E] mt-1">
                    {pkg.sessions === 1 ? 'Atendimento de 50 min' : `R$ ${(pkg.price / pkg.sessions).toFixed(2).replace('.', ',')} por sessão`}
                  </p>
                </button>
              ))}
            </div>
          </section>

          <section id="agendar" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#E5DEC9]">
            <h2 className="font-serif text-2xl text-[#4A5D41] mb-1">Solicitar Agendamento</h2>
            <p className="text-sm text-[#5B6854] mb-6">
              Escolha o serviço e o horário desejado. A confirmação é feita pela Stéfany via WhatsApp.
            </p>

            {bookingSuccess ? (
              <div className="bg-[#EEF3EA] border border-[#6B7F5E]/40 rounded-2xl p-6 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#4A5D41] mx-auto" />
                <h3 className="text-xl font-semibold text-[#4A5D41]">Solicitação enviada com sucesso!</h3>
                <p className="text-sm text-[#5B6854] max-w-md mx-auto">
                  A Stéfany já recebeu o seu pedido e vai conferir o deslocamento para confirmar o quanto antes.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    onClick={() => setBookingSuccess(false)}
                    className="px-5 py-2.5 rounded-full bg-[#4A5D41] text-white text-sm font-medium hover:bg-[#3E4E36] transition"
                  >
                    Fazer novo pedido
                  </button>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Olá, Stéfany! Acabei de enviar uma solicitação de agendamento pelo site.')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 rounded-full bg-[#25D366] text-white text-sm font-medium flex items-center gap-2 hover:opacity-90 transition"
                  >
                    <MessageCircle className="w-4 h-4" /> Falar no WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-[#4A5D41] mb-2">
                    1. Escolha o serviço
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SERVICES.map((srv) => (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => setSelectedService(srv.name)}
                        className={`text-left p-3.5 rounded-xl border transition-all ${
                          selectedService === srv.name
                            ? 'border-[#4A5D41] bg-[#F7F3EC] ring-1 ring-[#4A5D41]'
                            : 'border-[#E5DEC9] hover:border-[#C5A059]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm text-[#2F3A2A]">{srv.name}</span>
                          <span className="text-[11px] text-[#6B7F5E]">{srv.duration}</span>
                        </div>
                        <p className="text-xs text-[#5B6854] mt-0.5">{srv.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-[#4A5D41] mb-2">
                      2. Escolha a data
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      min={getTodayStr()}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        setSelectedTime('');
                      }}
                      className="w-full rounded-xl border border-[#E5DEC9] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D41]"
                    />
                    <p className="text-[11px] text-[#5B6854] mt-2 flex items-start gap-1">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#C5A059]" />
                      Horários ocupados já aparecem indisponíveis automaticamente.
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-[#4A5D41] mb-2">
                      3. Escolha o horário
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {TIME_SLOTS.map((time) => {
                        const status = getSlotStatus(selectedDate, time);
                        const isSelected = selectedTime === time;
                        return (
                          <button
                            key={time}
                            type="button"
                            disabled={!status.available}
                            onClick={() => setSelectedTime(time)}
                            title={!status.available ? status.reason : status.warning ? status.warningMsg : 'Horário livre'}
                            className={`py-2 px-2 rounded-xl text-xs font-medium border transition-all flex flex-col items-center justify-center ${
                              !status.available
                                ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed line-through'
                                : isSelected
                                ? 'bg-[#4A5D41] border-[#4A5D41] text-white shadow'
                                : status.warning
                                ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                                : 'bg-white border-[#E5DEC9] text-[#2F3A2A] hover:border-[#4A5D41]'
                            }`}
                          >
                            <span>{time}</span>
                            {status.warning && status.available && (
                              <span className="text-[9px] text-amber-700 leading-tight mt-0.5">sujeito a conf.</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D41] mb-1">Seu nome completo *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex.: Ana Paula Souza"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DEC9] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D41]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5D41] mb-1">WhatsApp (com DDD) *</label>
                    <input
                      type="tel"
                      required
                      placeholder="(61) 99999-9999"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DEC9] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D41]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#4A5D41] mb-1">Endereço / Bairro *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex.: Setor Leste, Quadra 10, Gama - DF"
                      value={clientAddress}
                      onChange={(e) => setClientAddress(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DEC9] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D41]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#4A5D41] mb-1">Observações (opcional)</label>
                    <textarea
                      rows={2}
                      placeholder="Ex.: Sinto mais dor na lombar, tenho maca própria..."
                      value={clientNotes}
                      onChange={(e) => setClientNotes(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DEC9] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D41]"
                    />
                  </div>
                </div>

                <div className="bg-[#F7F3EC] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#E5DEC9]">
                  <div className="text-xs space-y-0.5 text-[#4A5D41]">
                    <p><strong>Resumo:</strong> {selectedService} • {selectedPackage.name} ({selectedPackage.label})</p>
                    <p><strong>Data/Hora:</strong> {selectedTime ? `${formatDateBR(selectedDate)} às ${selectedTime}` : 'Selecione um horário acima'}</p>
                  </div>
                  <button
                    type="submit"
                    disabled={!selectedTime}
                    className="px-6 py-3 rounded-full bg-[#4A5D41] text-white text-sm font-semibold hover:bg-[#3E4E36] disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
                  >
                    Enviar solicitação
                  </button>
                </div>
              </form>
            )}
          </section>

          <footer className="text-center text-xs text-[#6B7F5E] pb-6 space-y-2">
            <p>Stéfany Medrado • Head Spa & Massoterapia • Gama – DF</p>
            <p>WhatsApp: (61) 98664-9406 • Instagram: @smedrado.masso</p>
            <div className="pt-2">
              <button
                onClick={() => setMode('login')}
                className="inline-flex items-center gap-1 text-[11px] text-[#6B7F5E]/70 hover:text-[#4A5D41] transition"
              >
                <Lock className="w-3 h-3" /> Área da Profissional
              </button>
            </div>
          </footer>
        </main>
      )}

      {mode === 'admin' && (
        /* ==================== PAINEL DA PROFISSIONAL ==================== */
        <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl text-[#4A5D41] font-semibold">
                Painel de Gestão — Stéfany
              </h1>
              <p className="text-sm text-[#5B6854]">
                Aprove pedidos domiciliares e concilie os horários das suas 2 clínicas para evitar conflitos.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex bg-white border border-[#E5DEC9] rounded-xl p-1 text-xs font-medium">
                <button
                  onClick={() => setAdminTab('requests')}
                  className={`px-3.5 py-2 rounded-lg transition ${
                    adminTab === 'requests' ? 'bg-[#4A5D41] text-white' : 'text-[#4A5D41] hover:bg-[#F7F3EC]'
                  }`}
                >
                  Solicitações ({pendingCount})
                </button>
                <button
                  onClick={() => setAdminTab('clinics')}
                  className={`px-3.5 py-2 rounded-lg transition ${
                    adminTab === 'clinics' ? 'bg-[#4A5D41] text-white' : 'text-[#4A5D41] hover:bg-[#F7F3EC]'
                  }`}
                >
                  2 Clínicas & Bloqueios
                </button>
              </div>
              <button
                onClick={() => setMode('client')}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5DEC9] text-xs font-medium text-[#4A5D41] hover:bg-[#F7F3EC] flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Sair
              </button>
            </div>
          </div>

          {adminTab === 'requests' ? (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center text-[#5B6854] border border-[#E5DEC9]">
                  Nenhuma solicitação no momento.
                </div>
              ) : (
                bookings.map((req) => {
                  const conflicts = req.status === 'pending' ? detectConflict(req) : [];
                  return (
                    <div
                      key={req.id}
                      className={`bg-white rounded-2xl p-5 border shadow-sm transition ${
                        req.status === 'approved'
                          ? 'border-green-300'
                          : req.status === 'declined'
                          ? 'border-gray-200 opacity-75'
                          : conflicts.length > 0
                          ? 'border-amber-400'
                          : 'border-[#E5DEC9]'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-base text-[#2F3A2A]">{req.name}</h3>
                            <span
                              className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                                req.status === 'approved'
                                  ? 'bg-green-100 text-green-800'
                                  : req.status === 'declined'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {req.status === 'approved' ? 'Confirmado' : req.status === 'declined' ? 'Recusado' : 'Pendente'}
                            </span>
                          </div>
                          <p className="text-sm text-[#4A5D41] font-medium">
                            {req.service} • {req.package} ({req.price})
                          </p>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5B6854]">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-[#C5A059]" /> {formatDateBR(req.date)} às {req.time}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#C5A059]" /> {req.neighborhood}
                            </span>
                            <span className="flex items-center gap-1">
                              <Phone className="w-3.5 h-3.5 text-[#C5A059]" /> {req.phone}
                            </span>
                          </div>
                          {req.notes && (
                            <p className="text-xs italic text-[#5B6854] bg-[#F7F3EC] px-3 py-1.5 rounded-lg mt-1">
                              "{req.notes}"
                            </p>
                          )}

                          {conflicts.length > 0 && (
                            <div className="mt-2 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-2.5 text-xs space-y-1">
                              <div className="flex items-center gap-1.5 font-semibold">
                                <AlertTriangle className="w-4 h-4 text-amber-600" />
                                Atenção: alerta de conflito / deslocamento
                              </div>
                              <ul className="list-disc list-inside space-y-0.5 pl-1">
                                {conflicts.map((c, idx) => (
                                  <li key={idx}>{c}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {req.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleStatusChange(req.id, 'approved')}
                                className="px-4 py-2 rounded-xl bg-[#4A5D41] text-white text-xs font-semibold hover:bg-[#3E4E36] flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Aprovar
                              </button>
                              <button
                                onClick={() => handleStatusChange(req.id, 'declined')}
                                className="px-4 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-semibold hover:bg-red-100 flex items-center gap-1.5"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Recusar
                              </button>
                            </>
                          )}
                          <a
                            href={getWhatsAppLink(req, req.status === 'declined' ? 'declined' : 'approved')}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-2 rounded-xl bg-[#25D366] text-white text-xs font-semibold hover:opacity-90 flex items-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> Enviar WhatsApp
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl p-5 border border-[#E5DEC9] shadow-sm space-y-5 h-fit">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-[#4A5D41] flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#C5A059]" />
                    Nomes das Clínicas
                  </h2>
                  {!editingClinics ? (
                    <button
                      onClick={() => {
                        setTempClinic1(clinicNames.clinic1);
                        setTempClinic2(clinicNames.clinic2);
                        setEditingClinics(true);
                      }}
                      className="text-xs text-[#4A5D41] underline flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> Editar
                    </button>
                  ) : (
                    <button
                      onClick={handleSaveClinicNames}
                      className="text-xs bg-[#4A5D41] text-white px-2.5 py-1 rounded-lg flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" /> Salvar
                    </button>
                  )}
                </div>

                {editingClinics ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={tempClinic1}
                      onChange={(e) => setTempClinic1(e.target.value)}
                      className="w-full rounded-lg border border-[#E5DEC9] px-3 py-1.5 text-xs"
                      placeholder="Nome da Clínica 1"
                    />
                    <input
                      type="text"
                      value={tempClinic2}
                      onChange={(e) => setTempClinic2(e.target.value)}
                      className="w-full rounded-lg border border-[#E5DEC9] px-3 py-1.5 text-xs"
                      placeholder="Nome da Clínica 2"
                    />
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-medium">
                      {clinicNames.clinic1}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-800 border border-purple-200 font-medium">
                      {clinicNames.clinic2}
                    </span>
                  </div>
                )}

                <hr className="border-[#E5DEC9]" />

                <form onSubmit={handleAddBlock} className="space-y-3">
                  <h3 className="font-semibold text-sm text-[#4A5D41]">Lançar Turno / Bloqueio</h3>
                  <div>
                    <label className="block text-xs font-medium text-[#5B6854] mb-1">Local / Motivo</label>
                    <select
                      value={newBlockType}
                      onChange={(e) => setNewBlockType(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DEC9] px-3 py-2 text-xs"
                    >
                      <option value="clinic1">{clinicNames.clinic1}</option>
                      <option value="clinic2">{clinicNames.clinic2}</option>
                      <option value="personal">Bloqueio pessoal / Folga</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5B6854] mb-1">Data</label>
                    <input
                      type="date"
                      value={newBlockDate}
                      onChange={(e) => setNewBlockDate(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DEC9] px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-[#5B6854] mb-1">Início</label>
                      <input
                        type="time"
                        value={newBlockStart}
                        onChange={(e) => setNewBlockStart(e.target.value)}
                        className="w-full rounded-xl border border-[#E5DEC9] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#5B6854] mb-1">Fim</label>
                      <input
                        type="time"
                        value={newBlockEnd}
                        onChange={(e) => setNewBlockEnd(e.target.value)}
                        className="w-full rounded-xl border border-[#E5DEC9] px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5B6854] mb-1">Observação (opcional)</label>
                    <input
                      type="text"
                      placeholder="Ex.: Agenda cheia"
                      value={newBlockNote}
                      onChange={(e) => setNewBlockNote(e.target.value)}
                      className="w-full rounded-xl border border-[#E5DEC9] px-3 py-2 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#4A5D41] text-white text-xs font-semibold hover:bg-[#3E4E36] flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Adicionar à agenda
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 space-y-3">
                <h2 className="font-semibold text-[#4A5D41] text-sm">
                  Turnos nas Clínicas e Horários Bloqueados ({blocks.length})
                </h2>
                {blocks.length === 0 ? (
                  <div className="bg-white rounded-2xl p-6 text-center text-xs text-[#5B6854] border border-[#E5DEC9]">
                    Nenhum turno ou bloqueio cadastrado.
                  </div>
                ) : (
                  blocks
                    .slice()
                    .sort((a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`))
                    .map((b) => {
                      const label =
                        b.type === 'clinic1'
                          ? clinicNames.clinic1
                          : b.type === 'clinic2'
                          ? clinicNames.clinic2
                          : 'Bloqueio pessoal';
                      const badgeColor =
                        b.type === 'clinic1'
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : b.type === 'clinic2'
                          ? 'bg-purple-50 text-purple-800 border-purple-200'
                          : 'bg-gray-100 text-gray-700 border-gray-200';
                      return (
                        <div
                          key={b.id}
                          className="bg-white rounded-2xl p-4 border border-[#E5DEC9] flex items-center justify-between gap-4 shadow-sm"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badgeColor}`}>
                                {label}
                              </span>
                              <span className="text-xs font-medium text-[#2F3A2A]">
                                {formatDateBR(b.date)}
                              </span>
                            </div>
                            <p className="text-sm font-semibold text-[#4A5D41]">
                              {b.start} às {b.end}
                            </p>
                            {b.note && <p className="text-xs text-[#5B6854]">{b.note}</p>}
                          </div>
                          <button
                            onClick={() => handleDeleteBlock(b.id)}
                            className="p-2 rounded-xl text-red-600 hover:bg-red-50 transition"
                            title="Remover bloqueio"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
