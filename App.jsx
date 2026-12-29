import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Heart,
  ShieldCheck,
  Building2,
  Home,
  Lock,
  Unlock,
  Plus,
  Trash2,
  MessageCircle,
  User,
  ChevronRight,
  Info,
  Edit3,
  Check
} from 'lucide-react';

// Paleta baseada na identidade visual da Stéfany Medrado
// Verde Oliva: #4A5D41 | Verde Musgo Claro: #6B7F5E | Bege Creme: #F7F3EC | Dourado Suave: #C5A059

const WHATSAPP_NUMBER = '5561986649406';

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
  const [mode, setMode] = useState('client'); // 'client' | 'admin'
  const [adminTab, setAdminTab] = useState('requests'); // 'requests' | 'clinics' | 'agenda'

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
