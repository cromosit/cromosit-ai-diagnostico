import React, { useState, useEffect, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Check, Zap, Lock,
  ChevronRight, Menu, X, CheckCircle, XCircle
} from "lucide-react";

const GOOGLE_SCRIPT_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbxbvZg3vNeFm2Yab_BVQ0nP8lHvMofcZw40amZe9IEiqQhnjuU-B1M3L4JOcNUk3RImpA/exec" ;

// ============================================
// COMPONENTES DE ALTA PERFORMANCE
// ============================================

const LabelEditorial = memo(({ children }: { children: React.ReactNode }) => (
  <span className="font-label text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 block mb-4">
    {children}
  </span>
));

const InputPrecision = memo(({ label, field, placeholder, type = "text", value, onChange }: any) => (
  <div className="flex flex-col group mb-10 relative" style={{ willChange: "transform, opacity" }}>
    <LabelEditorial>{label}</LabelEditorial>
    <input type={type} placeholder={placeholder} value={value || ""} onChange={(e) => onChange(field, e.target.value)}
      className="bg-white border border-slate-200 focus:border-[#d90429] focus:ring-4 focus:ring-[#d90429]/5 px-6 py-4 rounded-xl text-sm md:text-base font-semibold outline-none transition-all duration-300 placeholder:text-slate-300 text-slate-900 shadow-sm" />
  </div>
));

const TextAreaPrecision = memo(({ label, field, placeholder, value, onChange }: any) => (
  <div className="flex flex-col group mb-10">
    <LabelEditorial>{label}</LabelEditorial>
    <textarea placeholder={placeholder} rows={2} value={value || ""} onChange={(e) => onChange(field, e.target.value)}
      className="bg-white border border-slate-200 focus:border-[#d90429] focus:ring-4 focus:ring-[#d90429]/5 px-6 py-4 rounded-xl text-sm md:text-base font-semibold outline-none transition-all duration-300 placeholder:text-slate-300 resize-none text-slate-900 shadow-sm" />
  </div>
));

const SelectionPrecision = memo(({ label, field, options, cols = 3, value, onChange, otherValue, onOtherChange }: any) => (
  <div className="flex flex-col mb-12" style={{ willChange: "transform" }}>
    <LabelEditorial>{label}</LabelEditorial>
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${cols} gap-4`}>
      {options.map((opt: string) => {
        const isSelected = value === opt;
        return (
          <button key={opt} type="button" onClick={() => onChange(field, opt)}
            className={`px-4 md:px-6 py-4 md:py-5 flex justify-between items-center transition-all duration-300 font-label text-[10px] md:text-[11px] font-black uppercase tracking-widest text-left rounded-xl border shadow-sm ${
              isSelected 
              ? 'bg-[#d90429] border-[#d90429] text-white shadow-[0_10px_20px_rgba(217,4,41,0.2)] scale-[1.02]' 
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
            }`}>
            {opt}
            <div className={`w-2 h-2 rounded-full transition-all duration-300 ${ isSelected ? 'bg-white' : 'bg-slate-200'}`} />
          </button>
        );
      })}
    </div>
    {value === 'Outros' && (
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
        <input 
          type="text" 
          placeholder="Especifique seu setor..." 
          value={otherValue || ""} 
          onChange={(e) => onOtherChange('setorOutro', e.target.value)}
          className="w-full bg-white border border-slate-200 focus:border-[#d90429] focus:ring-4 focus:ring-[#d90429]/5 px-6 py-4 rounded-xl text-sm font-semibold outline-none transition-all shadow-sm"
        />
      </motion.div>
    )}
  </div>
));

const CheckboxPrecision = memo(({ label, field, options, selectedValues, onToggle }: any) => (
  <div className="mb-12">
    <LabelEditorial>{label}</LabelEditorial>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {options.map((item: string) => {
        const isSelected = selectedValues.includes(item as never);
        return (
          <button key={item} type="button" onClick={() => onToggle(field, item)} 
            className={`px-4 md:px-6 py-4 md:py-5 flex justify-between items-center transition-all duration-300 font-label text-[10px] md:text-[11px] font-black uppercase tracking-widest text-left rounded-xl border shadow-sm ${
              isSelected ? 'bg-[#d90429] border-[#d90429] text-white shadow-[0_10px_20px_rgba(217,4,41,0.2)]' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
            }`}>
            {item} {isSelected && <Check className="w-4 h-4 text-white" />}
          </button>
        );
      })}
    </div>
  </div>
));

const ScalePrecision = memo(({ label, field, value, onChange }: any) => (
  <div className="mb-12 overflow-x-auto pb-4">
    <LabelEditorial>{label}</LabelEditorial>
    <div className="flex gap-4 min-w-max">
      {[1, 2, 3, 4, 5].map(v => (
        <button key={v} onClick={() => onChange(field, v)} 
          className={`h-12 w-12 md:h-16 md:w-16 transition-all duration-300 font-headline font-black text-xl md:text-2xl flex items-center justify-center rounded-xl border shadow-sm ${
            value === v ? 'bg-[#d90429] border-[#d90429] text-white shadow-[0_10px_20px_rgba(217,4,41,0.2)]' : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
          }`}>
          {v}
        </button>
      ))}
    </div>
  </div>
));

// ============================================
// MAIN APPLICATION
// ============================================
export default function App() {
  const [isMounted, setIsMounted] = useState(false);
  const [view, setView] = useState<'landing' | 'form'>('landing');
  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showError, setShowError] = useState(false);

  const [formData, setFormData] = useState({
    empresa: '', cnpj: '', site: '', local: '', setor: '', setorOutro: '', colaboradores: '', produtos: '', clientes: '', responsavel: '', cargo: '', email: '', telefone: '',
    areas: '', deptoInovacao: '', deptoInovacaoDesc: '', ferramentas: '', iniciativasIA: '', iniciativasIADesc: '', nivelDigitalizacao: 3, treinouIA: '', treinouIADesc: '', sistemasNaoConversam: '', apisAbertas: '', equipeTecnica: '', 
    gargaloNome: '', gargaloProcesso: '', gargaloDificuldade: '', gargaloImpacto: '', gargaloVolumetria: '', gargaloPessoas: '', gargaloTempo: '', gargaloTentativas: '', cenarioIdeal: '',
    areasBeneficioIA: '', projetoOtimizacao: '', tarefasEsforcoHumano: '', processosMaduros: '', falhaComunicacao: '', falhaComunicacaoDesc: '',
    armazenamento: [] as string[], dadosEstruturados: '', volumeDados: '', frequenciaDados: '', acessoDados: '', basesTreinamento: '', restricoesPrivacidade: '', restricoesDesc: '',
    concorrentesIA: '', concorrentesIADesc: '', vantagemIA: '', pressoesExternas: '', pressoesDesc: '', aberturaLideranca: 3, reacaoColaboradores: '', apoioDiretoria: '', 
    orcamento: '', prazoResultados: '', recursosDisponiveis: '', resultadosEsperados: [] as string[], automatizarUm: '', tresImpactos: '', primeiroResultado: '', obsAdicionais: ''
  });

  useEffect(() => setIsMounted(true), []);

  const nextStep = useCallback(() => {
    const required: Record<number, string[]> = {
      1: ['empresa', 'email', 'responsavel', 'cargo', 'setor'],
      2: ['ferramentas', 'nivelDigitalizacao', 'equipeTecnica'],
      3: ['gargaloProcesso', 'gargaloDificuldade', 'gargaloNome'],
      4: ['areasBeneficioIA', 'automatizarUm'],
      5: ['armazenamento', 'sistemasNaoConversam'],
      6: ['prazoResultados', 'cenarioIdeal'],
    };

    const currentReqs = required[step] || [];
    const missing = currentReqs.filter(field => {
      const val = (formData as any)[field];
      if (Array.isArray(val)) return val.length === 0;
      if (field === 'setor' && val === 'Outros') return !formData.setorOutro;
      return !val;
    });

    if (missing.length > 0) {
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    setShowError(false);
    setStep(prev => Math.min(prev + 1, 7)); 
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  }, [step, formData]);

  const prevStep = useCallback(() => { 
    setShowError(false);
    setStep(prev => Math.max(prev - 1, 1)); 
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  }, []);
  
  const updateField = useCallback((field: string, value: any) => { setFormData(prev => ({ ...prev, [field]: value })); }, []);
  const toggleCheckbox = useCallback((field: string, value: string) => { setFormData(prev => { const current = (prev as any)[field] as string[]; const updated = current.includes(value) ? current.filter(i => i !== value) : [...current, value]; return { ...prev, [field]: updated }; }); }, []);

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    try {
      if (GOOGLE_SCRIPT_WEBHOOK_URL && GOOGLE_SCRIPT_WEBHOOK_URL.startsWith("http")) {
        const data = { ...formData, dataEntrada: new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) };
        await fetch(GOOGLE_SCRIPT_WEBHOOK_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      }
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { alert("Erro de rede. Verifique conexão."); } finally { setIsSubmitting(false); }
  };

  if (!isMounted) return null;

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 md:p-12 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#d90429]/5 blur-[120px] rounded-full pointer-events-none" />
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-3xl w-full relative z-10 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-[#d90429]/10 border border-[#d90429]/20 flex items-center justify-center mb-10 shadow-[0_20px_40px_rgba(217,4,41,0.1)]">
             <Check className="w-8 h-8 text-[#d90429]" />
          </div>
          <span className="font-label text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 block mb-6">System Output: Confirmed</span>
          <h2 className="font-headline text-4xl md:text-7xl font-black text-slate-900 tracking-tighter leading-[0.9] mb-10 uppercase">Sinal <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d90429] to-[#ff4d6d]">Recebido</span></h2>
          <p className="text-lg md:text-xl text-slate-600 font-medium leading-relaxed mb-16 max-w-xl mx-auto">
            A arquitetura da sua rede neural corporativa foi mapeada. Nossos engines analíticos estão decodificando o seu cenário agora mesmo.
          </p>
        </motion.div>
      </div>
    );
  }

  const LandingView = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
    <div className="bg-[#f8fafc] min-h-screen font-body text-slate-900 overflow-hidden selection:bg-[#d90429]/30">
      
      {/* Background FX Lightened for Mobile + Marca D'água */}
      <div className="fixed inset-0 z-0 pointer-events-none flex items-center justify-center overflow-hidden" style={{ willChange: "transform" }}>
        {/* Imagem Transparente Fundo */}
        <img 
          src="/logo-cromosit.png" 
          alt="Watermark" 
          className="absolute w-[180vw] md:w-[80vw] max-w-[1200px] opacity-[0.03] grayscale mix-blend-multiply object-contain blur-[1px]"
          onError={(e) => { e.currentTarget.style.display='none'; }}
        />
        {/* Efeitos Originais */}
        <div className="absolute top-[-10%] right-[-5%] w-[400px] md:w-[600px] h-[400px] md:h-[600px] bg-[#d90429]/5 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] md:w-[800px] h-[500px] md:h-[800px] bg-blue-100/50 blur-[150px] rounded-full" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vw] h-[100vh] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 mix-blend-overlay" />
      </div>

      {/* RESPONSIVE NAV */}
      <nav className="w-full bg-[#f8fafc]/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-50 transition-all">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-16 h-20 md:h-24 flex items-center justify-between">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-4">
             <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-[#d90429] to-[#800018] flex items-center justify-center shadow-[0_0_20px_rgba(217,4,41,0.4)]">
               <div className="w-4 h-4 md:w-5 md:h-5 border-[2px] border-white/80 rounded-full bg-transparent" />
             </div>
             <div>
                <span className="font-label font-black tracking-[0.25em] text-slate-900 text-[10px] md:text-sm block">CROMOSIT</span>
                <span className="font-label font-bold tracking-[0.2em] text-[#d90429] text-[7px] md:text-[8px] uppercase">Um hub de soluções inteligente.</span>
             </div>
          </motion.div>
          
          <div className="hidden md:flex items-center gap-12 font-label text-[10px] uppercase tracking-[0.2em] font-bold text-[#8a91a6]">
            <a href="#comparativo" className="hover:text-white transition-colors duration-300">Diferenciais</a>
          </div>
          
          <div className="hidden md:block">
            <button onClick={() => { setView('form'); window.scrollTo(0,0); }} className="group relative bg-white/5 border border-white/10 text-white px-8 py-3.5 rounded-full font-label text-[10px] font-bold uppercase tracking-[0.2em] hover:bg-white/10 transition-all duration-300 overflow-hidden">
              <span className="relative z-10 flex items-center gap-2">Iniciar Scan <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" /></span>
            </button>
          </div>

           {/* Mobile menu trigger */}
           <button className="md:hidden text-white p-2" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
           </button>
        </div>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden border-t border-white/5 bg-[#030712] overflow-hidden">
              <div className="flex flex-col px-6 py-6 gap-6 font-label text-[11px] uppercase tracking-[0.2em] font-bold text-[#8a91a6]">
                <a href="#features" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-white">Inteligência</a>
                <a href="#comparativo" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-white">Vantagem Injusta</a>
                <button onClick={() => { setView('form'); window.scrollTo(0,0); }} className="w-full bg-[#d90429] text-white py-4 rounded-lg mt-4 shadow-[0_0_20px_rgba(217,4,41,0.3)]">
                  Iniciar Scan Analítico
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="relative z-10 pt-16 md:pt-20 pb-32">
        {/* HERO SECTION */}
        <section className="px-4 sm:px-8 md:px-16 max-w-[1440px] mx-auto mb-24 md:mb-40" id="home">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Esquerda */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="order-2 lg:order-1">
              <div className="inline-flex items-center gap-3 bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-full mb-6 md:mb-8 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute h-full w-full rounded-full bg-[#d90429] opacity-75"></span>
                  <span className="relative rounded-full h-2 w-2 bg-[#d90429]"></span>
                </span>
                <span className="font-label text-[8px] md:text-[9px] font-black uppercase tracking-[0.3em] text-slate-800">Assessment Protocol</span>
              </div>
              <h1 className="font-headline text-[2.5rem] sm:text-5xl md:text-[4rem] lg:text-[5.5rem] font-black tracking-tighter leading-[1] md:leading-[0.95] text-slate-900 mb-6 md:mb-8">
                Diagnóstico de <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d90429] to-[#ff4d6d]">Inteligência Artificial</span>
              </h1>
              <p className="text-sm md:text-lg text-slate-600 font-medium leading-relaxed max-w-lg mb-8 md:mb-12">
                <strong className="text-slate-900">Objetivo do Diagnóstico:</strong> Este diagnóstico tem como finalidade compreender o contexto, os desafios e as oportunidades da sua empresa para identificar projetos de alto impacto que possam ser otimizados, automatizados ou transformados com o uso de Inteligência Artificial Generativa.
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-6 md:gap-8">
                <button onClick={() => { setView('form'); window.scrollTo(0,0); }} 
                  className="group w-full sm:w-auto relative bg-gradient-to-r from-[#d90429] to-[#90002e] text-white px-10 py-5 rounded-lg font-label text-[10px] md:text-[11px] font-black tracking-[0.25em] uppercase flex items-center justify-center gap-4 shadow-[0_20px_40px_rgba(217,4,41,0.25)] hover:shadow-[0_20px_60px_rgba(217,4,41,0.4)] transition-all">
                  <span className="relative z-10">Realizar Diagnóstico</span>
                  <Zap className="w-4 h-4 text-white group-hover:scale-110 transition-transform relative z-10" />
                </button>
                <div className="flex items-center justify-center gap-3 font-label text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                  <Lock className="w-4 h-4 text-slate-400" /> Segurança de Ponta
                </div>
              </div>
            </motion.div>

            {/* Direita - Responsividade Focada */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="order-1 lg:order-2 relative h-[400px] sm:h-[500px] lg:h-[700px] w-full rounded-[2.5rem] overflow-hidden border border-slate-100 group shadow-2xl">
              <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop" alt="Equipe Corporativa Alegre" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-20"></div>
              
              <div className="absolute inset-x-4 md:inset-x-8 bottom-4 md:bottom-8 z-30 flex flex-col md:flex-row gap-4">
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-100 shadow-xl flex-1 backdrop-blur-md">
                  <span className="text-[10px] text-slate-500 font-label font-black uppercase tracking-[0.3em] block mb-2">Performance</span>
                  <span className="text-slate-900 font-headline text-3xl md:text-4xl font-black tracking-tighter">99.9%</span>
                </div>
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-[#d90429]/20 flex-1 shadow-xl backdrop-blur-md">
                  <span className="text-[10px] text-[#d90429] font-label font-black uppercase tracking-[0.3em] block mb-2">Crescimento</span>
                  <span className="text-slate-900 font-headline text-3xl md:text-4xl font-black tracking-tighter text-shadow-sm">Escalável</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* COMPARISON SECTION - NÓS VS ELES (RESPONDEU AO MOBILE E PC) */}
        <section id="comparativo" className="px-4 sm:px-8 md:px-16 w-full mb-32 relative">
           <div className="max-w-[1440px] mx-auto">
             <div className="text-center mb-16 md:mb-24">
               <span className="font-label text-[10px] font-black uppercase tracking-[0.4em] text-[#d90429] block mb-4">Por que mapear seus processos?</span>
               <h2 className="font-headline text-3xl md:text-5xl font-black text-slate-900 tracking-tighter">O Valor do Nosso Diagnóstico</h2>
             </div>

             <div className="grid md:grid-cols-2 gap-8 md:gap-12">
               {/* Concorrentes */}
               <div className="bg-slate-50 border border-slate-200 rounded-[2rem] p-8 md:p-12">
                 <h3 className="font-label text-sm uppercase tracking-[0.2em] font-black text-slate-400 mb-8 flex items-center gap-3">
                   <XCircle className="w-5 h-5 text-slate-400" /> Soluções Genéricas
                 </h3>
                 <ul className="space-y-6">
                   {[
                     "Design massificado, igual ao de todo mundo",
                     "Carregamento lento perdendo clientes",
                     "Ausência de inteligência artificial ou dados",
                     "Mensalidades abusivas para pouco retorno",
                     "Baixo nível de segurança e estabilidade"
                   ].map((item, i) => (
                     <li key={i} className="flex gap-4 items-start text-sm md:text-base text-slate-500 font-medium">
                       <X className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                       {item}
                     </li>
                   ))}
                 </ul>
               </div>

               {/* O Nosso Sistema */}
               <div className="bg-white border-2 border-[#d90429]/30 rounded-[2rem] p-8 md:p-12 shadow-[0_30px_60px_rgba(217,4,41,0.15)] relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-80 h-80 bg-[#d90429]/5 blur-[100px] rounded-full pointer-events-none" />
                 <h3 className="font-label text-sm uppercase tracking-[0.2em] font-black text-slate-900 mb-8 flex items-center gap-3">
                   <CheckCircle className="w-5 h-5 text-[#d90429]" /> Sistema PRO (Nexus)
                 </h3>
                 <ul className="space-y-6 relative z-10">
                   {[
                     "Design Exclusivo Glassmorphism & UI Premium",
                     "Arquitetura de Alta Performance (Ultra Rápido)",
                     "Integração Neural via Inteligência Artificial",
                     "Dados e Leads integrados (Google/CRM)",
                     "Responsividade 100% Nativa (iPhones & PCs)"
                   ].map((item, i) => (
                     <li key={i} className="flex gap-4 items-start text-sm md:text-base text-slate-800 font-bold">
                       <Check className="w-6 h-6 text-[#d90429] shrink-0" />
                       {item}
                     </li>
                   ))}
                 </ul>
               </div>
             </div>
           </div>
        </section>



        {/* BOTTOM CTA */}
        <section className="px-4 md:px-16 pb-16">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="max-w-5xl mx-auto text-center bg-white shadow-2xl rounded-[2rem] md:rounded-[3rem] p-10 md:p-24 border border-slate-100 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#d90429] to-[#ff4d6d]" />
             <h2 className="font-headline text-3xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tighter leading-tight mb-6">
               Inicie seu Diagnóstico
             </h2>
             <p className="text-slate-500 text-sm md:text-lg font-medium leading-relaxed max-w-2xl mx-auto mb-10">
               Inicie nosso protocolo interativo e obtenha um mapeamento completo do seu ecossistema atual. Descubra onde estão seus gargalos operacionais e como a Inteligência Artificial pode resolvê-los.
             </p>
             <button onClick={() => { setView('form'); window.scrollTo(0, 0); }} 
               className="w-full sm:w-auto bg-[#d90429] text-white px-10 py-5 md:px-16 md:py-6 mx-auto rounded-xl font-label text-[10px] md:text-[12px] font-black tracking-[0.25em] uppercase flex items-center justify-center gap-4 hover:bg-[#b90423] shadow-xl transition-all hover:scale-105">
               Executar Programa
               <ChevronRight className="w-5 h-5" />
             </button>
          </motion.div>
        </section>
        
        <footer className="w-full border-t border-slate-100 pt-12 pb-8 px-4 md:px-16 mt-10 relative z-10 text-center">
           <div className="max-w-[1440px] mx-auto flex flex-col items-center justify-center gap-4">
              <img src="/logo-cromosit.png" alt="CromosIT Logo" className="h-8 mb-2 object-contain" onError={(e) => { e.currentTarget.style.display='none'; }} />
              <div>
                <span className="font-label text-xs font-black tracking-[0.3em] uppercase text-slate-900 block mb-2">CromosIT</span>
                <span className="font-body text-[10px] md:text-xs text-slate-400">© 2026 Todos os direitos reservados. Um hub de soluções inteligentes.</span>
              </div>
           </div>
        </footer>
      </main>
    </div>
    );
  };

  const fadeFast = { hidden: { opacity: 0, y: 15 }, visible: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 } };

  return (
    <div className="bg-[#030712] min-h-screen font-body text-white selection:bg-[#d90429]/30 overflow-x-hidden">
      
      {view === 'form' && (
      <nav className="fixed top-0 w-full z-50 bg-[#030712]/90 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-[1440px] mx-auto px-4 md:px-16 h-20 md:h-24 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => {setView('landing'); setStep(1);}}>
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-[#d90429] to-[#800018] flex items-center justify-center">
               <div className="w-4 h-4 md:w-5 md:h-5 border-[2px] border-white/80 rounded-full" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-label text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-slate-900">Layer {step}/7</span>
            <div className="w-16 md:w-40 h-[2px] bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#d90429] to-[#ff4d6d]" style={{ width: `${(step / 7) * 100}%` }} />
            </div>
          </div>
        </div>
      </nav>
      )}

      {view === 'landing' ? <LandingView /> : (
        <main className="pt-28 pb-32 px-4 sm:px-8 md:px-16 max-w-[1440px] mx-auto relative z-10">
          <div className="bg-white p-6 md:p-16 shadow-2xl rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-100">
              <AnimatePresence mode="wait">
                <motion.div key={step} variants={fadeFast} initial="hidden" animate="visible" exit="exit" className="max-w-3xl mx-auto">
                  
                  {step === 1 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <LabelEditorial>Layer 01 // Contato e Identificação</LabelEditorial>
                      <h2 className="font-headline text-3xl md:text-5xl font-black uppercase tracking-tighter mb-10 text-slate-900">Base de <span className="text-[#d90429]">Dados</span></h2>
                      <div className="grid md:grid-cols-2 gap-x-8">
                        <InputPrecision label="Nome da Empresa" field="empresa" value={formData.empresa} onChange={updateField} />
                        <InputPrecision label="E-mail Corporativo" field="email" type="email" value={formData.email} onChange={updateField} />
                        <InputPrecision label="Seu Nome / Responsável" field="responsavel" value={formData.responsavel} onChange={updateField} />
                        <InputPrecision label="Seu Cargo" field="cargo" value={formData.cargo} onChange={updateField} />
                      </div>
                      <SelectionPrecision 
                        label="Setor Principal" 
                        field="setor" 
                        options={["Consultoria", "Clínica", "Tecnologia", "Influenciador", "Varejo", "Indústria", "Educação", "Saúde", "Logística", "Jurídico", "Finanças", "Outros"]} 
                        value={formData.setor} 
                        onChange={updateField}
                        otherValue={formData.setorOutro}
                        onOtherChange={updateField}
                      />
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <LabelEditorial>Layer 02 // Maturidade Digital</LabelEditorial>
                      <h2 className="font-headline text-3xl md:text-5xl font-black uppercase tracking-tighter mb-10 text-slate-900">Infraestrutura <span className="text-[#d90429]">Atual</span></h2>
                      <SelectionPrecision label="Atualmente, utilizam alguma ferramenta de IA?" field="ferramentas" options={["Não utilizamos", "Sim, ChatGPT/Gêmeos básico", "Sim, ferramentas integradas", "IA customizada Própria"]} value={formData.ferramentas} onChange={updateField} />
                      <ScalePrecision label="Nível de digitalização da empresa (1 a 5)" field="nivelDigitalizacao" value={formData.nivelDigitalizacao} onChange={updateField} />
                      <SelectionPrecision label="Possuem equipe técnica interna (TI/Devs)?" field="equipeTecnica" options={["Não possuímos", "TI Básico/Suporte", "Equipe de Desenvolvimento", "Setor de Dados/IA"]} value={formData.equipeTecnica} onChange={updateField} />
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <LabelEditorial>Layer 03 // Desafios e Gargalos</LabelEditorial>
                      <h2 className="font-headline text-3xl md:text-5xl font-black uppercase tracking-tighter mb-10 text-slate-900">Mapeamento de <span className="text-[#d90429]">Atrito</span></h2>
                      <InputPrecision label="Qual o processo mais lento hoje?" field="gargaloProcesso" value={formData.gargaloProcesso} onChange={updateField} />
                      <SelectionPrecision label="Qual a maior dificuldade?" field="gargaloDificuldade" options={["Falta de Tempo", "Custo Elevado", "Erro Humano", "Falta de Dados", "Processo Manual"]} value={formData.gargaloDificuldade} onChange={updateField} />
                      <TextAreaPrecision label="Descreva como esse processo funciona atualmente" field="gargaloNome" value={formData.gargaloNome} onChange={updateField} />
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <LabelEditorial>Layer 04 // Otimização e ROI</LabelEditorial>
                      <h2 className="font-headline text-3xl md:text-5xl font-black uppercase tracking-tighter mb-10 text-slate-900">Potencial de <span className="text-[#d90429]">Impacto</span></h2>
                      <SelectionPrecision label="Onde a IA traria mais benefício imediato?" field="areasBeneficioIA" options={["Atendimento", "Vendas/Marketing", "Operacional", "Análise de Dados", "RH/Administrativo"]} value={formData.areasBeneficioIA} onChange={updateField} />
                      <TextAreaPrecision label="Se pudesse automatizar UMA tarefa hoje, qual seria?" field="automatizarUm" value={formData.automatizarUm} onChange={updateField} />
                    </motion.div>
                  )}

                  {step === 5 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <LabelEditorial>Layer 05 // Ecossistema de Dados</LabelEditorial>
                      <h2 className="font-headline text-3xl md:text-5xl font-black uppercase tracking-tighter mb-10 text-slate-900">Ativos de <span className="text-[#d90429]">Informação</span></h2>
                      <CheckboxPrecision 
                        label="Onde os dados da empresa estão armazenados?" 
                        field="armazenamento" 
                        options={["Planilhas", "CRM/ERP", "Pastas Físicas", "Nuvem (Drive/Cloud)", "Não sabemos"]} 
                        selectedValues={formData.armazenamento} 
                        onToggle={toggleCheckbox} 
                      />
                      <SelectionPrecision label="Os sistemas atuais conversam entre si (integração)?" field="sistemasNaoConversam" options={["Sim, totalmente", "Parcialmente", "Não, são isolados", "Não possuímos sistemas"]} value={formData.sistemasNaoConversam} onChange={updateField} />
                    </motion.div>
                  )}

                  {step === 6 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <LabelEditorial>Layer 06 // Visão Estratégica</LabelEditorial>
                      <h2 className="font-headline text-3xl md:text-5xl font-black uppercase tracking-tighter mb-10 text-slate-900">Cenário <span className="text-[#d90429]">Futuro</span></h2>
                      <SelectionPrecision label="Qual o prazo esperado para resultados?" field="prazoResultados" options={["Imediato (30 dias)", "Curto (3 meses)", "Médio (6-12 meses)", "Longo Prazo"]} value={formData.prazoResultados} onChange={updateField} />
                      <TextAreaPrecision label="Como você descreveria o cenário ideal da sua empresa com IA?" field="cenarioIdeal" value={formData.cenarioIdeal} onChange={updateField} />
                    </motion.div>
                  )}

                  {step === 7 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <LabelEditorial>Layer 07 // Finalização</LabelEditorial>
                      <h2 className="font-headline text-3xl md:text-5xl font-black uppercase tracking-tighter mb-10 text-slate-900">Target <span className="text-[#d90429]">Atingido</span></h2>
                      <p className="text-slate-500 mb-8 font-medium">Estamos prontos para processar seu diagnóstico. Adicione qualquer comentário final abaixo.</p>
                      <TextAreaPrecision label="Observações Adicionais" field="obsAdicionais" value={formData.obsAdicionais} onChange={updateField} />
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2">Resumo do Protocolo</p>
                        <p className="text-sm text-slate-600">Ao finalizar, nossa equipe receberá seu mapeamento e entrará em contato com uma proposta de arquitetura personalizada.</p>
                      </div>
                    </motion.div>
                  )}

                </motion.div>
              </AnimatePresence>

              {showError && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <p className="text-sm text-red-600 font-bold">Por favor, preencha todos os campos obrigatórios nesta camada.</p>
                </motion.div>
              )}

              <div className="mt-16 border-t border-slate-100 pt-8 flex flex-col-reverse sm:flex-row gap-4 justify-between">
                <button type="button" onClick={prevStep} disabled={step === 1} className="w-full sm:w-auto p-4 flex justify-center text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900 disabled:opacity-0 transition-colors">Voltar</button>

                {step === 7 ? (
                  <button onClick={handleFinalSubmit} disabled={isSubmitting} className="w-full sm:w-auto px-12 py-5 bg-slate-900 text-white font-bold text-xs uppercase tracking-widest rounded-xl shadow-xl hover:bg-slate-800 transition-all">Finalizar Deploy</button>
                ) : (
                  <button onClick={nextStep} className="w-full sm:w-auto px-12 py-5 bg-[#d90429] text-white font-bold text-xs uppercase tracking-widest rounded-xl shadow-[0_20px_40px_rgba(217,4,41,0.2)] hover:scale-[1.02] transition-all">Avançar Layer</button>
                )}
              </div>
          </div>
        </main>
      )}
    </div>
  );
}
