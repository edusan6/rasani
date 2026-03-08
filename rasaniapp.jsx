import React, { useState, useEffect } from 'react';
import { 
  Menu, X, User, Home, Activity, FileText, 
  LogOut, Plus, ChevronRight, MapPin, 
  ShieldCheck, AlertTriangle, CheckCircle, Users,
  Thermometer, Droplet, Pill, AlertOctagon, Save
} from 'lucide-react';

const API_BASE_URL = "http://localhost:8000/api";

// --- DADOS DO FORMULÁRIO (Configuração) ---
const FORM_DATA = {
  questionsGeneral: [
    {
      title: "💊 Farmácia e Uso de Antimicrobianos",
      items: [
        { 
          tag: "rx_control", 
          text: "1. Prescrição e Supervisão:", 
          options: [{ label: "Com receita", val: 0 }, { label: "Sem receita", val: 3 }] 
        },
        { 
          tag: "critical_drugs", 
          text: "2. Classes Críticas (HPCIA):", 
          options: [{ label: "Não", val: 0 }, { label: "Sim (Crítico)", val: 10, danger: true }] 
        },
        { 
          tag: "dosing", 
          text: "3. Dosagem em Massa:", 
          options: [{ label: "Por Peso (mg/kg)", val: 0 }, { label: "Por 'Olhômetro'", val: 4 }] 
        }
      ]
    },
    {
      title: "💧 Água e Dejetos",
      items: [
        { 
          tag: "biofilm", 
          text: "4. Biofilme:", 
          options: [{ label: "Removedores específicos", val: 0 }, { label: "Apenas água", val: 3 }] 
        },
        { 
          tag: "compost", 
          text: "5. Compostagem:", 
          options: [{ label: "Monitoro (>55ºC)", val: 0 }, { label: "Não monitoro", val: 4 }] 
        }
      ]
    }
  ],
  modulesSpecific: {
    bovinos: {
      title: "🐄 Módulo Bovinos",
      items: [
        { tag: "bov_vaca_seca", text: "Específico 1: Vaca Seca", options: [{ label: "Seletiva", val: 0 }, { label: "Total", val: 3 }] },
        { tag: "bov_leite_descarte", text: "Específico 2: Leite Descarte", options: [{ label: "Descarte", val: 0 }, { label: "Cru (Alto Risco)", val: 5 }] }
      ]
    },
    suinos: {
      title: "🐷 Módulo Suínos",
      items: [
        { tag: "sui_vazio", text: "Específico 1: Vazio Sanitário", options: [{ label: "Respeito", val: 0 }, { label: "Fluxo Contínuo", val: 4 }] },
        { tag: "sui_metifilaxia", text: "Específico 2: Metifilaxia", options: [{ label: "Curativo", val: 0 }, { label: "Contínuo", val: 4 }] }
      ]
    },
    aves: {
      title: "🐔 Módulo Aves",
      items: [
        { tag: "ave_cama", text: "Específico 1: Manejo de Cama", options: [{ label: "Fermentada", val: 0 }, { label: "Sem tratamento", val: 4 }] },
        { tag: "ave_isolamento", text: "Específico 2: Isolamento", options: [{ label: "Telado", val: 0 }, { label: "Acesso a pássaros", val: 3 }] }
      ]
    },
    equinos: {
      title: "🐎 Módulo Equinos",
      items: [
        { tag: "equ_exames", text: "Específico 1: Exames (Mormo/AIE)", options: [{ label: "Exijo", val: 0 }, { label: "Livre", val: 5 }] },
        { tag: "equ_preventivo", text: "Específico 2: Viagens", options: [{ label: "Nunca", val: 0 }, { label: "Preventivo", val: 4 }] }
      ]
    },
    peixes: {
      title: "🐟 Módulo Aquicultura",
      items: [
        { tag: "peixe_via", text: "Específico 1: Via de Administração", options: [{ label: "Ração", val: 0 }, { label: "Banho", val: 5 }] },
        { tag: "peixe_integracao", text: "Específico 2: Integração", options: [{ label: "Exclusiva", val: 0 }, { label: "Consórcio", val: 4 }] }
      ]
    }
  },
  diseases: {
    peixes: [{ name: 'Streptococose', points: 3 }, { name: 'Vibriose', points: 3 }],
    bovinos: [{ name: 'Mastite', points: 3 }, { name: 'Diarreia', points: 2 }, { name: 'Pneumonia', points: 2 }],
    suinos: [{ name: 'Meningite', points: 3 }, { name: 'Diarreia', points: 3 }, { name: 'Respiratória', points: 2 }],
    equinos: [{ name: 'Garrotilho', points: 4 }, { name: 'Pneumonia', points: 3 }],
    aves: [{ name: 'Salmonelose', points: 4 }, { name: 'Colibacilose', points: 3 }]
  }
};

// --- COMPONENTES UI ---

const Button = ({ children, onClick, variant = 'primary', className = '', type = 'button' }) => {
  const baseStyle = "px-4 py-2 rounded-lg font-semibold transition-all duration-300 shadow-sm flex items-center justify-center gap-2 cursor-pointer";
  const variants = {
    primary: "bg-blue-700 hover:bg-blue-800 text-white border-none",
    secondary: "bg-emerald-600 hover:bg-emerald-700 text-white border-none",
    outline: "bg-transparent border-2 border-blue-700 text-blue-700 hover:bg-blue-50",
    danger: "bg-red-500 hover:bg-red-600 text-white border-none"
  };
  return (
    <button type={type} onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const Card = ({ title, value, icon: Icon, colorClass }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-gray-500 text-sm font-medium uppercase">{title}</p>
        <h3 className="text-3xl font-bold mt-2 text-gray-800">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${colorClass} bg-opacity-10`}>
        <Icon className={`w-6 h-6 ${colorClass.replace('bg-', 'text-')}`} />
      </div>
    </div>
  </div>
);

// --- COMPONENTE: MÓDULO DE AVALIAÇÃO ---
const AssessmentModule = ({ onBack, onSave, farms = [], locations = [] }) => {
  const [species, setSpecies] = useState("");
  const [selectedFarm, setSelectedFarm] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [answers, setAnswers] = useState({}); 
  const [selectedDiseases, setSelectedDiseases] = useState({}); 
  const [result, setResult] = useState(null);

  // Filtra locais baseados na fazenda selecionada
  const availableLocations = selectedFarm 
    ? locations.filter(loc => loc.farmId === parseInt(selectedFarm)) 
    : [];

  const initializeDefaults = (spec) => {
    const defaults = {};
    FORM_DATA.questionsGeneral.forEach(section => {
      section.items.forEach(q => defaults[q.tag] = q.options[0].val);
    });
    if (spec && FORM_DATA.modulesSpecific[spec]) {
      FORM_DATA.modulesSpecific[spec].items.forEach(q => defaults[q.tag] = q.options[0].val);
    }
    setAnswers(prev => ({...prev, ...defaults}));
  };

  const handleSpeciesChange = (e) => {
    const sp = e.target.value;
    setSpecies(sp);
    setAnswers({}); 
    setSelectedDiseases({}); 
    initializeDefaults(sp);
  };

  const handleAnswerChange = (tag, val) => {
    setAnswers(prev => ({ ...prev, [tag]: val }));
  };

  const handleDiseaseToggle = (name, points) => {
    setSelectedDiseases(prev => {
      const newState = { ...prev };
      if (newState[name]) delete newState[name];
      else newState[name] = points;
      return newState;
    });
  };

  const calculateRisk = () => {
    if (!selectedFarm) {
      alert("Por favor, selecione a Fazenda.");
      return;
    }
    if (!species) {
      alert("Por favor, selecione uma espécie.");
      return;
    }

    let score = 0;
    Object.values(answers).forEach(val => score += val);
    Object.values(selectedDiseases).forEach(val => score += val);

    const isCritical = answers['critical_drugs'] >= 10;
    
    let level = "BAIXO";
    let color = "bg-emerald-500";
    let text = "Excelente manejo. Continue monitorando as práticas preventivas.";

    if (isCritical || score > 15) {
      level = "MUITO ELEVADO";
      color = "bg-red-600";
      text = "Risco Crítico! Uso de drogas de alta prioridade ou múltiplas falhas graves. Consulte um veterinário imediatamente.";
    } else if (score >= 6) {
      level = "MODERADO";
      color = "bg-orange-500";
      text = "Atenção necessária. Existem falhas de biosseguridade que podem favorecer a resistência.";
    }

    // Busca nomes para o relatório
    const farmObj = farms.find(f => f.id === parseInt(selectedFarm));
    const locationObj = locations.find(l => l.id === parseInt(selectedLocation));
    const farmName = farmObj ? farmObj.name : "Fazenda Desconhecida";
    const locationName = locationObj ? locationObj.name : "";

    setResult({ score, level, color, text, species, farmName, locationName, farmId: selectedFarm, locationId: selectedLocation });
  };

  if (result) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden animate-fade-in">
        <div className={`${result.color} text-white p-8 text-center`}>
          <div className="inline-block p-4 bg-white bg-opacity-20 rounded-full mb-4">
             {result.level === "BAIXO" ? <CheckCircle size={48} /> : <AlertTriangle size={48} />}
          </div>
          <h2 className="text-3xl font-bold mb-2">RISCO {result.level}</h2>
          <p className="text-xl opacity-90">Score: {result.score} pontos</p>
          <div className="mt-4 text-sm opacity-80 font-medium bg-black bg-opacity-20 inline-block px-4 py-1 rounded-full">
            {result.farmName} {result.locationName && `• ${result.locationName}`}
          </div>
        </div>
        <div className="p-8">
          <div className="bg-gray-50 p-6 rounded-lg border-l-4 border-blue-600 mb-8">
            <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
              <FileText size={20} className="text-blue-600"/> Recomendação Técnica
            </h4>
            <p className="text-gray-700 leading-relaxed">{result.text}</p>
          </div>
          
          <div className="flex gap-4 justify-center">
            <Button variant="outline" onClick={() => setResult(null)}>Refazer Avaliação</Button>
            <Button onClick={() => onSave({ ...result, answers, selectedDiseases })} variant="primary"><Save size={18} /> Salvar Relatório</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-20 animate-fade-in">
      {/* Header do Form */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" onClick={onBack} className="!px-3"><ChevronRight className="rotate-180" size={20}/></Button>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Nova Avaliação de Risco</h2>
          <p className="text-gray-500">Identifique a unidade produtiva e preencha os dados.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
        
        {/* SELEÇÃO DE FAZENDA E LOCAL */}
        <div className="p-6 bg-gray-50 border-b border-gray-200 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">SELECIONE A FAZENDA *</label>
            <div className="relative">
              <Home className="absolute left-3 top-3.5 text-gray-400" size={18} />
              <select 
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 outline-none"
                value={selectedFarm}
                onChange={(e) => {
                  setSelectedFarm(e.target.value);
                  setSelectedLocation(""); // Limpa local ao mudar fazenda
                }}
              >
                <option value="" disabled>-- Selecione a Fazenda --</option>
                {farms.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">LOCAL / SETOR (Opcional)</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 text-gray-400" size={18} />
              <select 
                className={`w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 outline-none ${!selectedFarm ? 'opacity-50 cursor-not-allowed' : ''}`}
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                disabled={!selectedFarm}
              >
                <option value="">-- Toda a Propriedade --</option>
                {availableLocations.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* SELEÇÃO DA ESPÉCIE */}
        <div className="p-6 bg-blue-50 border-b border-blue-100">
          <label className="block text-sm font-bold text-blue-800 mb-2">SELECIONE A ESPÉCIE *</label>
          <select 
            className="w-full p-3 rounded-lg border border-blue-200 bg-white text-gray-700 font-medium focus:ring-2 focus:ring-blue-500 outline-none"
            value={species}
            onChange={handleSpeciesChange}
          >
            <option value="" disabled>-- Clique para selecionar --</option>
            <option value="bovinos">🐄 Bovinos (Leite/Corte)</option>
            <option value="suinos">🐷 Suínos</option>
            <option value="aves">🐔 Aves (Corte/Postura)</option>
            <option value="equinos">🐎 Equinos</option>
            <option value="peixes">🐟 Piscicultura</option>
          </select>
        </div>

        {/* Perguntas Gerais */}
        <div className="p-6">
           {FORM_DATA.questionsGeneral.map((section, idx) => (
             <div key={idx} className="mb-8">
               <h3 className="text-lg font-bold text-blue-900 border-b border-gray-200 pb-2 mb-4 flex items-center gap-2">
                 {section.title.includes('Farmácia') ? <Pill size={20}/> : <Droplet size={20}/>}
                 {section.title}
               </h3>
               <div className="space-y-4">
                 {section.items.map((q) => (
                   <div key={q.tag} className="bg-gray-50 p-4 rounded-lg">
                     <p className="font-semibold text-gray-800 mb-3">{q.text}</p>
                     <div className="flex flex-wrap gap-4">
                       {q.options.map((opt) => (
                         <label key={opt.label} className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded border transition-colors ${answers[q.tag] === opt.val ? 'bg-blue-100 border-blue-300 text-blue-800' : 'bg-white border-gray-200 hover:bg-gray-100'}`}>
                           <input 
                             type="radio" 
                             name={q.tag} 
                             value={opt.val}
                             checked={answers[q.tag] === opt.val}
                             onChange={() => handleAnswerChange(q.tag, opt.val)}
                             className="text-blue-600 focus:ring-blue-500"
                           />
                           <span className={opt.danger ? "text-red-600 font-bold" : ""}>{opt.label}</span>
                         </label>
                       ))}
                     </div>
                   </div>
                 ))}
               </div>
             </div>
           ))}
        </div>

        {/* Módulo Específico */}
        {species && FORM_DATA.modulesSpecific[species] && (
          <div className="p-6 bg-indigo-50 border-t border-indigo-100">
             <h3 className="text-lg font-bold text-indigo-900 border-b border-indigo-200 pb-2 mb-4 flex items-center gap-2">
               <AlertOctagon size={20}/>
               {FORM_DATA.modulesSpecific[species].title}
             </h3>
             <div className="space-y-4">
               {FORM_DATA.modulesSpecific[species].items.map((q) => (
                 <div key={q.tag} className="bg-white p-4 rounded-lg shadow-sm">
                   <p className="font-semibold text-gray-800 mb-3">{q.text}</p>
                   <div className="flex flex-wrap gap-4">
                     {q.options.map((opt) => (
                       <label key={opt.label} className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded border transition-colors ${answers[q.tag] === opt.val ? 'bg-indigo-100 border-indigo-300 text-indigo-800' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'}`}>
                         <input 
                           type="radio" 
                           name={q.tag} 
                           value={opt.val}
                           checked={answers[q.tag] === opt.val}
                           onChange={() => handleAnswerChange(q.tag, opt.val)}
                           className="text-indigo-600 focus:ring-indigo-500"
                         />
                         <span>{opt.label}</span>
                       </label>
                     ))}
                   </div>
                 </div>
               ))}
             </div>
          </div>
        )}

        {/* Doenças */}
        {species && FORM_DATA.diseases[species] && (
          <div className="p-6 border-t border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
               <Thermometer size={20} className="text-red-500"/> Doenças Recorrentes (Últimos 6 meses)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {FORM_DATA.diseases[species].map((disease) => (
                <label key={disease.name} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${selectedDiseases[disease.name] ? 'bg-red-50 border-red-300' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>
                   <div className="flex items-center gap-2">
                     <input 
                       type="checkbox" 
                       checked={!!selectedDiseases[disease.name]}
                       onChange={() => handleDiseaseToggle(disease.name, disease.points)}
                       className="rounded text-red-600 focus:ring-red-500 w-4 h-4"
                     />
                     <span className={selectedDiseases[disease.name] ? 'font-semibold text-red-900' : 'text-gray-700'}>{disease.name}</span>
                   </div>
                   <span className="text-xs font-bold bg-gray-100 text-gray-500 px-2 py-1 rounded">+{disease.points} pts</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button onClick={calculateRisk} className="w-full md:w-auto text-lg py-4 px-8 shadow-xl">
           📊 Calcular Risco RAM
        </Button>
      </div>
    </div>
  );
};

// --- TELA: LANDING PAGE ---
const LandingPage = ({ onNavigate }) => {
  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-800 bg-white">
      {/* Header */}
      <header className="bg-white py-4 px-6 shadow-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="text-2xl font-bold text-blue-900 flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-emerald-600" />
            RASANI
          </div>
          <nav className="hidden md:block">
            <ul className="flex gap-8 list-none m-0 p-0 items-center">
              <li><button className="text-blue-700 font-bold hover:text-blue-500 bg-transparent border-none cursor-pointer text-base">Início</button></li>
              <li><button className="text-blue-700 font-bold hover:text-blue-500 bg-transparent border-none cursor-pointer text-base">Recursos</button></li>
              <li>
                <button 
                  onClick={() => onNavigate('login')} 
                  className="bg-blue-700 text-white px-6 py-2 rounded-full font-bold hover:bg-blue-800 transition shadow-md hover:shadow-lg cursor-pointer border-none text-base"
                >
                  Entrar / Cadastrar
                </button>
              </li>
            </ul>
          </nav>
          {/* Mobile Menu Icon Placeholder */}
          <div className="md:hidden text-blue-900">
            <Menu size={24} />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative text-white py-24 px-6 text-center bg-blue-900 overflow-hidden flex-shrink-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 to-blue-600 opacity-100 z-0"></div>
        <div className="absolute inset-0 opacity-10 z-0" style={{ 
            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '30px 30px'
        }}></div>
        
        <div className="relative z-10 max-w-4xl mx-auto pt-10">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">Radar de Sanidade Animal</h1>
          <p className="text-lg md:text-xl mb-10 text-blue-100 max-w-2xl mx-auto leading-relaxed">
            Ferramenta completa para avaliar e monitorar o risco de desenvolvimento de resistência antimicrobiana.
            Proteja a saúde animal e humana com dados precisos.
          </p>
          <button 
            onClick={() => onNavigate('login')} 
            className="bg-emerald-500 text-white px-8 py-4 text-lg md:text-xl rounded-lg font-bold hover:bg-emerald-600 transition transform hover:-translate-y-1 shadow-xl cursor-pointer border-none"
          >
            Começar Avaliação
          </button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-gray-50 flex-grow">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl text-center text-blue-800 font-bold mb-16">Principais Recursos</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Activity, title: "Avaliação Completa", desc: "Formulário detalhado sobre práticas de manejo e biossegurança." },
              { icon: Users, title: "Múltiplas Espécies", desc: "Suporte para bovinos, suínos, aves, equinos e peixes." },
              { icon: ShieldCheck, title: "Resultados Imediatos", desc: "Pontuações de risco e recomendações em tempo real." }
            ].map((feature, idx) => (
              <div key={idx} className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition duration-300 text-center border border-gray-100">
                <div className="flex justify-center mb-6">
                  <div className="p-4 bg-blue-50 rounded-full">
                    <feature.icon className="w-10 h-10 text-blue-600" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-10 text-center mt-auto">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
             <div className="text-lg font-bold text-gray-400">RASANI</div>
             <div className="text-gray-500 text-sm">Desenvolvido na UEMASUL com apoio do Sebrae</div>
          </div>
          <div className="border-t border-gray-800 pt-8">
            <p className="text-gray-500 text-sm">&copy; 2025 UEMASUL - Avaliação de Risco de Resistência Antimicrobiana.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

// --- TELA: LOGIN / REGISTRO ---
const AuthPage = ({ onAuth, error }) => {
  const [isRegister, setIsRegister] = useState(false);
  
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (isRegister) {
      onAuth('register', { nome, email, password });
    } else {
      onAuth('login', { email, password });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden max-w-4xl w-full flex flex-col md:flex-row">
        {/* Left Side */}
        <div className="md:w-1/2 bg-blue-900 p-12 text-white flex flex-col justify-center relative">
           <div className="absolute inset-0 opacity-20" style={{ 
              backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
              backgroundSize: '24px 24px' 
           }}></div>
          <div className="relative z-10">
            <h2 className="text-4xl font-bold mb-6">Bem-vindo ao RASANI</h2>
            <p className="text-blue-100 text-lg mb-8 leading-relaxed">
              A plataforma definitiva para gestão de biosseguridade e controle de resistência antimicrobiana.
            </p>
            <div className="flex items-center gap-4 text-blue-200 bg-blue-800 bg-opacity-50 p-4 rounded-lg">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <span className="font-semibold">Ambiente Seguro & Validado</span>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="md:w-1/2 p-12 flex flex-col justify-center">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-gray-800">
              {isRegister ? 'Criar Nova Conta' : 'Acesse sua Conta'}
            </h3>
            <p className="text-gray-500 mt-2">Entre com suas credenciais para continuar.</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-6 flex items-center gap-2">
              <AlertOctagon size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition" 
                  placeholder="Seu nome" 
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
              <input 
                type="email" 
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition" 
                placeholder="exemplo@email.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
              <input 
                type="password" 
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="w-full bg-blue-700 text-white py-3 rounded-lg font-bold hover:bg-blue-800 transition duration-300 shadow-md cursor-pointer border-none mt-2">
              {isRegister ? 'Cadastrar' : 'Entrar'}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-gray-600">
            {isRegister ? 'Já tem uma conta?' : 'Ainda não tem conta?'}
            <button 
              onClick={() => setIsRegister(!isRegister)} 
              className="ml-2 text-blue-600 font-bold hover:underline bg-transparent border-none cursor-pointer"
            >
              {isRegister ? 'Fazer Login' : 'Cadastre-se'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- TELA: DASHBOARD ---
// --- COMPONENTE: MODAL CADASTRO PROPRIETÁRIO ---
const OwnerModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({ nome_razao_social: '', cpf_cnpj: '', email_contato: '', telefone_contato: '' });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md animate-fade-in overflow-hidden">
        <div className="bg-blue-700 p-4 text-white flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2"><User size={20} /> Novo Proprietário</h3>
          <button onClick={onClose} className="bg-transparent border-none text-white cursor-pointer hover:bg-white/10 p-1 rounded"><X size={20} /></button>
        </div>
        <form className="p-6 space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome / Razão Social</label>
            <input type="text" required className="w-full px-4 py-2 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.nome_razao_social} onChange={e => setFormData({...formData, nome_razao_social: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CPF / CNPJ</label>
            <input type="text" required className="w-full px-4 py-2 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.cpf_cnpj} onChange={e => setFormData({...formData, cpf_cnpj: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
              <input type="email" className="w-full px-4 py-2 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.email_contato} onChange={e => setFormData({...formData, email_contato: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
              <input type="text" className="w-full px-4 py-2 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.telefone_contato} onChange={e => setFormData({...formData, telefone_contato: e.target.value})} />
            </div>
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer bg-white">Cancelar</button>
            <button type="submit" className="flex-1 px-4 py-2 bg-blue-700 text-white rounded-lg font-semibold hover:bg-blue-800 cursor-pointer border-none shadow-md">Salvar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- COMPONENTE: MODAL CADASTRO FAZENDA ---
const FarmModal = ({ isOpen, onClose, onSave, owners }) => {
  const [formData, setFormData] = useState({ proprietario_id: '', nome: '', cidade: '', tamanho_hectares: '', endereco_completo: '' });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md animate-fade-in overflow-hidden">
        <div className="bg-emerald-700 p-4 text-white flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2"><Home size={20} /> Nova Fazenda</h3>
          <button onClick={onClose} className="bg-transparent border-none text-white cursor-pointer hover:bg-white/10 p-1 rounded"><X size={20} /></button>
        </div>
        <form className="p-6 space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Proprietário Responsável</label>
            <select required className="w-full px-4 py-2 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-emerald-500"
              value={formData.proprietario_id} onChange={e => setFormData({...formData, proprietario_id: e.target.value})}>
              <option value="">Selecione um proprietário</option>
              {owners.map(o => <option key={o.id} value={o.id}>{o.nome_razao_social}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Fazenda</label>
            <input type="text" required className="w-full px-4 py-2 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-emerald-500"
              value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
              <input type="text" required className="w-full px-4 py-2 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.cidade} onChange={e => setFormData({...formData, cidade: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hectares</label>
              <input type="number" step="0.01" className="w-full px-4 py-2 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.tamanho_hectares} onChange={e => setFormData({...formData, tamanho_hectares: e.target.value})} />
            </div>
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer bg-white">Cancelar</button>
            <button type="submit" className="flex-1 px-4 py-2 bg-emerald-700 text-white rounded-lg font-semibold hover:bg-emerald-800 cursor-pointer border-none shadow-md">Salvar Fazenda</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- COMPONENTE: MODAL CADASTRO LOCAL/SETOR ---
const LocalModal = ({ isOpen, onClose, onSave, farm }) => {
  const [nome, setNome] = useState('');

  if (!isOpen || !farm) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md animate-fade-in overflow-hidden">
        <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2"><MapPin size={20} /> Novo Local em {farm.nome}</h3>
          <button onClick={onClose} className="bg-transparent border-none text-white cursor-pointer hover:bg-white/10 p-1 rounded"><X size={20} /></button>
        </div>
        <form className="p-6 space-y-4" onSubmit={(e) => { e.preventDefault(); onSave({ fazenda_id: farm.id, nome }); }}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Local/Setor</label>
            <input type="text" required placeholder="Ex: Galpão A, Pasto 10..." className="w-full px-4 py-2 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500" 
              value={nome} onChange={e => setNome(e.target.value)} />
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer bg-white">Cancelar</button>
            <button type="submit" className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 cursor-pointer border-none shadow-md">Adicionar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- COMPONENTE: MODAL DE RELATÓRIO DETALHADO ---
const ReportModal = ({ isOpen, onClose, report }) => {
  const [showFullReport, setShowFullReport] = useState(false);

  if (!isOpen || !report) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm no-print">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-fade-in overflow-hidden flex flex-col max-h-[90vh] report-container">
        {/* Header - Apenas Tela */}
        <div className={`p-6 text-white flex justify-between items-center no-print ${
          report.risk === 'BAIXO' ? 'bg-emerald-600' : 
          report.risk === 'MODERADO' ? 'bg-orange-500' : 'bg-red-600'
        }`}>
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2">
              <FileText size={24} /> Relatório de Avaliação
            </h3>
            <p className="text-sm opacity-90 mt-1">ID: #{report.id} • Realizado em {report.date}</p>
          </div>
          <button onClick={onClose} className="bg-white/20 border-none text-white cursor-pointer hover:bg-white/30 p-2 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Estilos Especiais para Impressão */}
        <style dangerouslySetInnerHTML={{ __html: `
          @media print {
            .no-print { display: none !important; }
            body, html { 
              background: white !important; 
              margin: 0 !important; 
              padding: 0 !important;
              height: auto !important;
              overflow: visible !important;
            }
            .flex.h-screen { 
              display: block !important; 
              height: auto !important; 
              overflow: visible !important; 
            }
            main {
              display: block !important;
              overflow: visible !important;
              height: auto !important;
              padding: 0 !important;
              margin: 0 !important;
            }
            .fixed.inset-0 { 
              position: relative !important; 
              display: block !important; 
              background: white !important;
              z-index: auto !important;
              padding: 0 !important;
              margin: 0 !important;
            }
            .report-container { 
              position: static !important; 
              width: 100% !important; 
              max-width: none !important; 
              height: auto !important; 
              max-height: none !important; 
              box-shadow: none !important;
              padding: 0 !important;
              margin: 0 !important;
              border: none !important;
              display: block !important;
            }
            .print-only { display: block !important; }
            .print-border { border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 20px; }
            .print-header { border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; text-align: center; }
            .print-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .print-tag { background: #f1f5f9 !important; -webkit-print-color-adjust: exact; border: 1px solid #e2e8f0; }
            .custom-scrollbar { overflow: visible !important; }
            .print-details { display: block !important; opacity: 1 !important; visibility: visible !important; }
          }
          .print-only { display: none; }
        `}} />
        
        <div className="p-8 overflow-y-auto custom-scrollbar space-y-8 print-p-0">
          
          {/* Cabeçalho de Impressão (Aparece só no PDF) */}
          <div className="print-only print-header">
            <h1 className="text-2xl font-black text-blue-800 uppercase tracking-tighter">RASANI - Relatório Sanitário de Riscos</h1>
            <p className="text-gray-500 mt-2 font-medium">Documento Gerado em {new Date().toLocaleString('pt-BR')}</p>
            <div className="mt-4 flex justify-center gap-8 text-sm font-bold text-gray-700">
              <span className="flex items-center gap-1"><User size={14}/> Avaliador: {report.evaluator}</span>
              <span className="flex items-center gap-1"><Activity size={14}/> ID: {report.fullId}</span>
            </div>
          </div>

          {/* Dados Gerais do Documento */}
          <div className="space-y-4">
            <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
              <Plus size={14} className="no-print"/> Identificação da Unidade
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 print-grid">
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 print-border">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Proprietário</span>
                <p className="font-bold text-gray-800 leading-tight truncate">{report.owner}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 print-border">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Fazenda / Local</span>
                <p className="font-bold text-gray-800 leading-tight">{report.farm} {report.farmCity && `(${report.farmCity})`}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 print-border">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Espécie</span>
                <p className="font-bold text-gray-800 leading-tight capitalize">{report.species}</p>
              </div>
            </div>
          </div>

          {/* Resultado do Diagnóstico */}
          <div className="space-y-4">
            <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest">Resultado da Análise</h4>
            <div className={`p-6 rounded-xl border flex flex-col md:flex-row justify-between items-center gap-6 ${
              report.risk === 'BAIXO' ? 'bg-emerald-50 border-emerald-200' : 
              report.risk === 'MODERADO' ? 'bg-orange-50 border-orange-200' : 'bg-red-50 border-red-200'
            }`}>
              <div className="text-center md:text-left">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Status Epidemiológico</span>
                <div className={`text-4xl font-black italic mt-1 ${
                  report.risk === 'BAIXO' ? 'text-emerald-700' : 
                  report.risk === 'MODERADO' ? 'text-orange-700' : 'text-red-700'
                }`}>
                  {report.risk}
                </div>
              </div>
              <div className="text-center md:text-right">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Score Total</span>
                <div className="text-5xl font-black text-gray-800 mt-1">{report.score || 0} <span className="text-lg opacity-50">pts</span></div>
              </div>
            </div>
          </div>

          {/* Recomendações Técnicas */}
          <div>
            <h4 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-3">Diretrizes de Manejo</h4>
            <div className="bg-white border-2 border-gray-100 p-6 text-gray-800 rounded-xl shadow-sm leading-relaxed whitespace-pre-wrap text-sm font-medium">
              {report.text || "Sem recomendações adicionais."}
            </div>
          </div>

          {/* Itens Marcados (Opcional na Tela / Sempre na Impressão se aberto) */}
          <div className="pt-2">
            <button 
              onClick={() => setShowFullReport(!showFullReport)}
              className="w-full py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-lg transition-all flex items-center justify-center gap-2 border-none cursor-pointer no-print"
            >
              {showFullReport ? "Ocultar Detalhes do Manejo" : "Ver Itens de Manejo Avaliados"}
              <ChevronRight className={`transition-transform ${showFullReport ? '-rotate-90' : 'rotate-90'}`} size={20} />
            </button>
          </div>

          {(showFullReport || window.location.search.includes('print')) && (
            <div className="space-y-6 animate-fade-in print-details">
              {/* Doenças */}
              {report.diseases && report.diseases.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-black text-gray-400 mb-3 uppercase tracking-widest">Doenças Observadas no Lote</h4>
                  <div className="flex flex-wrap gap-2">
                    {report.diseases.map((d, idx) => (
                      <span key={idx} className="bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-gray-200 uppercase print-tag">
                        {d.nome}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Tabela de Manejo */}
              <div>
                <h4 className="text-[10px] font-black text-gray-400 mb-3 uppercase tracking-widest">Checklist Sanitário Detalhado</h4>
                <div className="space-y-1">
                  {report.answers && report.answers.length > 0 ? (
                    report.answers.map((ans, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 border-b border-gray-50">
                        <span className="text-xs font-bold text-gray-600 capitalize">
                           {ans.tag.replace(/_/g, ' ')}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          ans.pontos > 0 ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          {ans.pontos > 0 ? `+${ans.pontos} pts` : 'CONFORME'}
                        </span>
                      </div>
                    ))
                  ) : null}
                </div>
              </div>
            </div>
          )}

          {/* Rodapé de Assinatura (Apenas PDF) */}
          <div className="print-only pt-20 flex justify-between gap-12 text-center text-[10px] font-bold text-gray-400">
            <div className="flex-1 border-t border-gray-300 pt-2">
               AVALIADOR RESPONSÁVEL<br/>{report.evaluator}
            </div>
            <div className="flex-1 border-t border-gray-300 pt-2">
               CIÊNCIA DO PRODUTOR / GERENTE<br/>{report.owner}
            </div>
          </div>
        </div>

        {/* Footer de Ação - Apenas Tela */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center no-print">
          <p className="text-[10px] text-gray-400 font-medium">RASANI v2.0 - Animal Sanity System</p>
          <button 
            onClick={() => window.print()}
            className="px-8 py-3 bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-800 transition-all cursor-pointer border-none flex items-center gap-2 shadow-lg shadow-blue-200"
          >
            <Save size={18} /> Imprimir Relatório Oficial
          </button>
        </div>
      </div>
    </div>
  );
};

const Dashboard = ({ user, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState('home'); 

  const [owners, setOwners] = useState([]);
  const [farms, setFarms] = useState([]);
  const [locations, setLocations] = useState([]);
  
  const [isOwnerModalOpen, setIsOwnerModalOpen] = useState(false);
  const [isFarmModalOpen, setIsFarmModalOpen] = useState(false);
  const [isLocalModalOpen, setIsLocalModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedFarmForLocal, setSelectedFarmForLocal] = useState(null);

  const [recentAssessments, setRecentAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ownersRes, farmsRes, locationsRes, assessmentsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/proprietarios/`),
        fetch(`${API_BASE_URL}/fazendas/`),
        fetch(`${API_BASE_URL}/locais/`),
        fetch(`${API_BASE_URL}/avaliacoes/`)
      ]);

      const ownersData = await ownersRes.json();
      const farmsData = await farmsRes.json();
      const locationsData = await locationsRes.json();
      const assessmentsData = await assessmentsRes.json();

      setOwners(ownersData || []);
      setFarms(farmsData?.map?.(f => ({ ...f, id: f.id, name: f.nome, city: f.cidade, size: f.tamanho_hectares })) || []);
      setLocations(locationsData?.map?.(l => ({ id: l.id, farmId: l.fazenda_id, name: l.nome })) || []);
      
      setRecentAssessments(assessmentsData?.map?.(a => {
        const farm = farmsData?.find?.(f => f.id === a.fazenda_id);
        const owner = ownersData?.find?.(o => o.id === farm?.proprietario_id);
        const evaluator = a.usuario_id === user?.id ? user : { nome: "Avaliador Autorizado" };
        
        return {
          id: a.id?.substring(0, 8) || '?',
          fullId: a.id,
          farm: farm?.nome || 'N/A', 
          farmCity: farm?.cidade || 'N/A',
          owner: owner?.nome_razao_social || 'N/A',
          evaluator: evaluator?.nome || 'N/A',
          species: a.especie_foco || 'N/A',
          risk: a.nivel_risco_calculado || 'BAIXO',
          date: a.data_realizacao ? new Date(a.data_realizacao).toLocaleDateString('pt-BR') : 'Data N/A',
          dateTime: a.data_realizacao ? new Date(a.data_realizacao).toLocaleString('pt-BR') : 'N/A',
          score: a.score_final,
          text: a.recomendacao_gerada,
          answers: a.respostas || [],
          diseases: a.doencas || []
        };
      }) || []);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  // Carregar dados da API ao montar ou trocar vista relevante
  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveAssessment = async (data) => {
    try {
      const payload = {
        usuario_id: user?.id,
        fazenda_id: data.farmId ? parseInt(data.farmId) : null,
        local_id: data.locationId ? parseInt(data.locationId) : null,
        species: data.species,
        score: data.score,
        level: data.level,
        text: data.text,
        answers: data.answers,
        diseases: data.selectedDiseases
      };

      const response = await fetch(`${API_BASE_URL}/avaliacoes/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Avaliação Salva com Sucesso!");
        fetchData();
        setCurrentView('home');
      }
    } catch (error) {
      console.error("Erro ao salvar avaliação:", error);
    }
  };

  const handleSaveOwner = async (formData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/proprietarios/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        alert("Proprietário cadastrado com sucesso!");
        setIsOwnerModalOpen(false);
        fetchData();
      }
    } catch (e) { console.error(e); }
  };

  const handleSaveFarm = async (formData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/fazendas/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        alert("Fazenda cadastrada com sucesso!");
        setIsFarmModalOpen(false);
        fetchData();
      }
    } catch (e) { console.error(e); }
  };

  const handleSaveLocal = async (formData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/locais/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        alert("Local/Setor adicionado!");
        setIsLocalModalOpen(false);
        fetchData();
      }
    } catch (e) { console.error(e); }
  };

  const SidebarItem = ({ icon: Icon, label, view, active }) => (
    <button 
      onClick={() => setCurrentView(view)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors cursor-pointer border-none text-left ${
        active 
          ? 'bg-blue-800 text-white shadow-inner' 
          : 'bg-transparent text-blue-100 hover:bg-blue-800 hover:text-white'
      }`}
    >
      <Icon size={20} />
      {sidebarOpen && <span className="font-medium">{label}</span>}
    </button>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className={`bg-blue-900 text-white transition-all duration-300 flex flex-col flex-shrink-0 no-print ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-5 flex items-center justify-between border-b border-blue-800 h-16">
          {sidebarOpen ? (
             <div className="flex items-center gap-2 font-bold text-xl truncate">
               <ShieldCheck className="text-emerald-400 flex-shrink-0" /> RASANI
             </div>
          ) : (
            <div className="w-full flex justify-center">
               <ShieldCheck className="text-emerald-400" />
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1 hover:bg-blue-800 rounded bg-transparent border-none text-white cursor-pointer">
             {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
          <div className="text-xs text-blue-300 font-semibold uppercase mb-2 px-4 mt-2">
            {sidebarOpen ? 'Menu Principal' : '...'}
          </div>
          <SidebarItem icon={Activity} label="Dashboard" view="home" active={currentView === 'home'} />
          <SidebarItem icon={FileText} label="Avaliações" view="history" active={currentView === 'history'} />
          
          <div className="my-4 border-t border-blue-800"></div>
          
          <div className="text-xs text-blue-300 font-semibold uppercase mb-2 px-4">
            {sidebarOpen ? 'Cadastros' : '...'}
          </div>
          <SidebarItem icon={User} label="Proprietários" view="owners" active={currentView === 'owners'} />
          <SidebarItem icon={Home} label="Fazendas & Locais" view="farms" active={currentView === 'farms'} />
        </nav>

        <div className="p-4 border-t border-blue-800">
          <button onClick={onLogout} className="flex items-center gap-3 text-red-300 hover:text-white hover:bg-red-500/20 w-full px-4 py-3 rounded-lg transition cursor-pointer border-none bg-transparent">
            <LogOut size={20} />
            {sidebarOpen && <span>Sair do Sistema</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col w-full">
        {/* Topbar */}
        <header className="bg-white h-16 border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-30 flex-shrink-0 no-print">
          <div className="flex items-center text-gray-500 gap-2">
             <span className="font-medium text-gray-400">Portal</span>
             <ChevronRight size={16} />
             <span className="font-semibold text-blue-700 capitalize">
               {currentView === 'home' ? 'Visão Geral' : 
                currentView === 'owners' ? 'Proprietários' :
                currentView === 'farms' ? 'Fazendas' : 
                currentView === 'new-assessment' ? 'Nova Avaliação' : currentView}
             </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col text-right mr-2 hidden md:block">
              <span className="text-sm font-bold text-gray-700">{user?.nome}</span>
              <span className="text-xs text-gray-500">Consultor Sebrae</span>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold border border-blue-200">
              {user?.nome?.charAt(0) || 'U'}
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="p-8">
          {currentView === 'home' && (
            <div className="animate-fade-in">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Visão Geral</h2>
                  <p className="text-gray-500">Bem-vindo de volta, {user?.nome}</p>
                </div>
                <Button onClick={() => setCurrentView('new-assessment')} variant="secondary">
                  <Plus size={18} /> Nova Avaliação
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                <Card title="Avaliações Totais" value="24" icon={FileText} colorClass="bg-blue-600" />
                <Card title="Risco Elevado" value="3" icon={AlertTriangle} colorClass="bg-red-500" />
                <Card title="Risco Moderado" value="8" icon={Activity} colorClass="bg-orange-500" />
                <Card title="Baixo Risco" value="13" icon={CheckCircle} colorClass="bg-emerald-500" />
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <Activity size={20} className="text-blue-600" />
                  Atividade Recente
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-500 text-sm">
                        <th className="py-3 px-2">Fazenda</th>
                        <th className="py-3 px-2">Espécie</th>
                        <th className="py-3 px-2">Data</th>
                        <th className="py-3 px-2">Nível de Risco</th>
                        <th className="py-3 px-2">Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAssessments.map((item) => (
                        <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                          <td className="py-4 px-2 font-medium text-gray-800">{item.farm}</td>
                          <td className="py-4 px-2">
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs uppercase font-bold">
                              {item.species}
                            </span>
                          </td>
                          <td className="py-4 px-2 text-gray-500 text-sm">{item.date}</td>
                          <td className="py-4 px-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                              item.risk === 'BAIXO' ? 'bg-emerald-100 text-emerald-700' :
                              item.risk === 'MODERADO' ? 'bg-orange-100 text-orange-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {item.risk}
                            </span>
                          </td>
                          <td className="py-4 px-2">
                            <button 
                              onClick={() => { setSelectedReport(item); setIsReportModalOpen(true); }}
                              className="text-blue-600 hover:text-blue-800 text-sm font-semibold bg-transparent border-none cursor-pointer"
                            >
                              Ver Relatório
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {currentView === 'history' && (
            <div className="animate-fade-in">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Histórico de Avaliações</h2>
                  <p className="text-gray-500">Lista completa de todas as análises realizadas.</p>
                </div>
              </div>
              
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-500 text-sm">
                        <th className="py-3 px-2">ID</th>
                        <th className="py-3 px-2">Fazenda</th>
                        <th className="py-3 px-2">Espécie</th>
                        <th className="py-3 px-2">Data</th>
                        <th className="py-3 px-2">Nível de Risco</th>
                        <th className="py-3 px-2">Ação</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAssessments.map((item) => (
                        <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                          <td className="py-4 px-2 text-xs font-mono text-gray-400">#{item.id}</td>
                          <td className="py-4 px-2 font-medium text-gray-800">{item.farm}</td>
                          <td className="py-4 px-2">
                            <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs uppercase font-bold">
                              {item.species}
                            </span>
                          </td>
                          <td className="py-4 px-2 text-gray-500 text-sm">{item.date}</td>
                          <td className="py-4 px-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                              item.risk === 'BAIXO' ? 'bg-emerald-100 text-emerald-700' :
                              item.risk === 'MODERADO' ? 'bg-orange-100 text-orange-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {item.risk}
                            </span>
                          </td>
                          <td className="py-4 px-2">
                            <button 
                              onClick={() => { setSelectedReport(item); setIsReportModalOpen(true); }}
                              className="text-blue-600 hover:text-blue-800 text-sm font-semibold bg-transparent border-none cursor-pointer"
                            >
                              Ver Detalhes
                            </button>
                          </td>
                        </tr>
                      ))}
                      {recentAssessments.length === 0 && (
                        <tr>
                          <td colSpan="6" className="py-8 text-center text-gray-500 italic">
                            Nenhuma avaliação encontrada.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {currentView === 'owners' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Gerenciar Proprietários</h2>
                <Button onClick={() => setIsOwnerModalOpen(true)}><Plus size={18} /> Novo Proprietário</Button>
              </div>
              <div className="grid gap-4">
                {owners.map(owner => (
                  <div key={owner.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-100 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                        <User size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800">{owner.nome_razao_social}</h4>
                        <p className="text-sm text-gray-500">{owner.cpf_cnpj} • {owner.email_contato}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="text-sm text-gray-500 hover:text-blue-600 border border-gray-300 bg-white px-3 py-1 rounded hover:bg-gray-50 cursor-pointer">Editar</button>
                      <button 
                        className="text-sm text-blue-600 hover:text-blue-800 border border-blue-200 bg-blue-50 px-3 py-1 rounded hover:bg-blue-100 cursor-pointer"
                        onClick={() => setCurrentView('farms')}
                      >
                        Ver Fazendas
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentView === 'farms' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Fazendas e Locais</h2>
                  <p className="text-sm text-gray-500 mt-1">É necessário ter um proprietário cadastrado para vincular a fazenda.</p>
                </div>
                <Button onClick={() => setIsFarmModalOpen(true)} variant="secondary"><Plus size={18} /> Cadastrar Fazenda</Button>
              </div>
              
              <div className="grid gap-4">
                {farms.map(farm => {
                  const owner = owners.find(o => o.id === farm.proprietario_id);
                  return (
                    <div key={farm.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-100">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                          <div className="bg-emerald-100 p-3 rounded-full text-emerald-600">
                            <Home size={24} />
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-800 text-lg">{farm.nome}</h4>
                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                              <User size={12} /> Prop: {owner?.nome_razao_social}
                            </p>
                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                               <MapPin size={12} /> {farm.cidade} • {farm.tamanho_hectares} Hectares
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded mb-2 inline-block">ID: #{farm.id}</span>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-100 flex gap-3">
                         <button 
                            onClick={() => { setSelectedFarmForLocal(farm); setIsLocalModalOpen(true); }}
                            className="text-sm font-semibold text-blue-600 hover:bg-blue-50 px-3 py-1 rounded transition border border-transparent bg-transparent cursor-pointer"
                         >
                           + Adicionar Local/Setor
                         </button>
                         <button className="text-sm font-semibold text-gray-600 hover:bg-gray-50 px-3 py-1 rounded transition border border-transparent bg-transparent cursor-pointer">Histórico</button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {currentView === 'new-assessment' && (
            <AssessmentModule 
              onBack={() => setCurrentView('home')} 
              onSave={handleSaveAssessment}
              farms={farms}
              locations={locations}
            />
          )}
        </div>
      </main>

      {/* Modais - Renderizados condicionalmente para resetar o estado ao fechar */}
      {isOwnerModalOpen && (
        <OwnerModal 
          isOpen={isOwnerModalOpen} 
          onClose={() => setIsOwnerModalOpen(false)} 
          onSave={handleSaveOwner} 
        />
      )}
      {isFarmModalOpen && (
        <FarmModal 
          isOpen={isFarmModalOpen} 
          onClose={() => setIsFarmModalOpen(false)} 
          onSave={handleSaveFarm}
          owners={owners}
        />
      )}
      {isLocalModalOpen && (
        <LocalModal
          isOpen={isLocalModalOpen}
          onClose={() => setIsLocalModalOpen(false)}
          onSave={handleSaveLocal}
          farm={selectedFarmForLocal}
        />
      )}
      {isReportModalOpen && (
        <ReportModal
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          report={selectedReport}
        />
      )}
    </div>
  );
};

// --- APP PRINCIPAL ---
export default function RasaniApp() {
  const [page, setPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState('');

  // Persistência de Login
  useEffect(() => {
    const savedUser = localStorage.getItem('rasani_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setPage('dashboard');
    }
  }, []);

  const handleAuth = async (type, credentials) => {
    try {
      setAuthError('');
      const endpoint = type === 'register' ? '/usuarios/' : '/login/';
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        localStorage.setItem('rasani_user', JSON.stringify(userData));
        setPage('dashboard');
      } else {
        const errorData = await response.json();
        setAuthError(errorData.detail || "Falha na autenticação");
      }
    } catch (err) {
      setAuthError("Erro ao conectar com o servidor.");
      console.error(err);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('rasani_user');
    setPage('landing');
  };

  return (
    <div className="w-full min-h-screen bg-white text-gray-800">
      {/* Fallback simples de estilos globais */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: rgba(255,255,255,0.2); border-radius: 10px; }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
      `}</style>

      {page === 'landing' && <LandingPage onNavigate={setPage} />}
      {page === 'login' && <AuthPage onAuth={handleAuth} error={authError} />}
      {page === 'dashboard' && <Dashboard user={user} onLogout={handleLogout} />}
    </div>
  );
}