// Conteúdo e identidade visual por nicho. Textos seguem as regras de publicidade do CFO/CFM:
// sem preços, sem "antes e depois", sem promessa de resultado.
const U = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=72`;

export const NICHOS = {
  Odontologia: {
    paletas: [
      { cor: '#0f766e', clara: '#d9f3ee', escura: '#072b28', ouro: '#d4b483' },
      { cor: '#2350c8', clara: '#e1e9ff', escura: '#0b1a3d', ouro: '#e2c08d' },
      { cor: '#0e7490', clara: '#d6f1f7', escura: '#082a36', ouro: '#d9b88a' },
    ],
    // [principal (hero), sobre, detalhe] — fotos ilustrativas
    imagens: [
      [U('photo-1629909613654-28e377c37b09'), U('photo-1777331903190-341a3dd0441b'), U('photo-1629909614456-6b1c5c94cecc')],
      [U('photo-1704455306251-b4634215d98f'), U('photo-1663755489920-5e09f66d011a'), U('photo-1548382131-e0ebb1f0cdea')],
      [U('photo-1643660526741-094639fbe53a'), U('photo-1606811842243-af7e16970c1f'), U('photo-1677026010083-78ec7f1b84ed')],
    ],
    fotoCta: U('photo-1489278353717-f64c6ee8a4d2'),
    fotosServicos: {
      'Avaliação e limpeza': U('photo-1663755489920-5e09f66d011a'),
      'Clareamento dental': U('photo-1677026010083-78ec7f1b84ed'),
      'Implantes': U('photo-1657470179447-0f5aa16daa91'),
      'Ortodontia e alinhadores': U('photo-1777793636393-a0fec488f3fb'),
      'Lentes e facetas': U('photo-1548382131-e0ebb1f0cdea'),
      'Urgência': U('photo-1777331903190-341a3dd0441b'),
    },
    selo: 'Odontologia',
    titulo: b => `Seu sorriso em <em>boas mãos</em>, em ${b}.`,
    passos: [['Agende pelo WhatsApp', 'Escolha o melhor dia e horário direto com a nossa equipe.'], ['Avaliação completa', 'Conversa, exame clínico e todas as suas dúvidas esclarecidas.'], ['Plano sob medida', 'Você sai com um plano de tratamento claro, no seu ritmo.']],
    subtitulo: 'Odontologia com atendimento humanizado, do check-up ao tratamento completo.',
    quem: 'pacientes',
    servicos: [
      ['dente', 'Avaliação e limpeza', 'Check-up completo, profilaxia e um plano de tratamento claro.'],
      ['brilho', 'Clareamento dental', 'Técnicas de consultório e caseiras, com acompanhamento profissional.'],
      ['ancora', 'Implantes', 'Reabilitação para devolver função e estética ao sorriso.'],
      ['sorriso', 'Ortodontia e alinhadores', 'Aparelhos fixos e alinhadores transparentes.'],
      ['gema', 'Lentes e facetas', 'Planejamento estético personalizado para o seu sorriso.'],
      ['sirene', 'Urgência', 'Dor de dente? Fale com a gente pelo WhatsApp.'],
    ],
    diferenciais: [
      ['Atendimento humanizado', 'Explicamos cada etapa do tratamento, sem pressa.'],
      ['Biossegurança', 'Protocolos rigorosos de esterilização em todos os atendimentos.'],
      ['Agendamento fácil', 'Marque sua consulta em poucos minutos pelo WhatsApp.'],
    ],
    rodapeLegal: 'Responsável técnico: CRO-PE a informar',
    sugestoesChat: ['Qual o horário de vocês?', 'Onde vocês ficam?', 'Vocês fazem clareamento?'],
  },
  'Estética': {
    paletas: [
      { cor: '#a0526a', clara: '#f8e8ec', escura: '#2e1219', ouro: '#d8b48a' },
      { cor: '#94634a', clara: '#f5e9e0', escura: '#2a1a12', ouro: '#dcbf95' },
      { cor: '#617a55', clara: '#ebf0e5', escura: '#1b2417', ouro: '#d2b98c' },
    ],
    imagens: [
      [U('photo-1570172619644-dfd03ed5d881'), U('photo-1761718210089-ba3bb5ccb54f'), U('photo-1611073615830-9f76902c10fe')],
      [U('photo-1552693673-1bf958298935'), U('photo-1643684391140-c5056cfd3436'), U('photo-1616394584738-fc6e612e71b9')],
      [U('photo-1647004692483-c5d942fe1137'), U('photo-1761718209835-c8586b7dcac0'), U('photo-1544161515-4ab6ce6db874')],
    ],
    fotoCta: U('photo-1598901986949-f593ff2a31a6'),
    fotosServicos: {
      'Limpeza de pele': U('photo-1761718209708-9ab9ba1c7252'),
      'Tratamentos faciais': U('photo-1570172619644-dfd03ed5d881'),
      'Harmonização': U('photo-1567516364473-233c4b6fcfbe'),
      'Drenagem linfática': U('photo-1519823551278-64ac92734fb1'),
      'Depilação': U('photo-1602005106644-a2cd13870f56'),
      'Protocolos corporais': U('photo-1544161515-4ab6ce6db874'),
    },
    selo: 'Estética e bem-estar',
    titulo: b => `Cuidado, <span style="white-space:nowrap">bem-estar</span> e <em>autoestima</em>, em ${b}.`,
    passos: [['Agende pelo WhatsApp', 'Escolha o melhor dia e horário direto com a nossa equipe.'], ['Avaliação individual', 'Entendemos sua pele, sua rotina e o que você deseja.'], ['Protocolo personalizado', 'Um plano pensado para você, com acompanhamento de perto.']],
    subtitulo: 'Tratamentos faciais e corporais com atenção a cada detalhe.',
    quem: 'clientes',
    servicos: [
      ['folha', 'Limpeza de pele', 'Higienização profunda e cuidado personalizado para o seu tipo de pele.'],
      ['sorriso', 'Tratamentos faciais', 'Protocolos para viço, hidratação e uniformização.'],
      ['brilho', 'Harmonização', 'Avaliação individual e planejamento com profissional habilitado.'],
      ['gota', 'Drenagem linfática', 'Mais leveza e bem-estar para o corpo.'],
      ['sol', 'Depilação', 'Métodos modernos com conforto e segurança.'],
      ['corpo', 'Protocolos corporais', 'Tratamentos pensados para os seus objetivos.'],
    ],
    diferenciais: [
      ['Avaliação individual', 'Cada protocolo começa entendendo você.'],
      ['Ambiente acolhedor', 'Um espaço pensado para o seu conforto.'],
      ['Agendamento fácil', 'Marque seu horário em poucos minutos pelo WhatsApp.'],
    ],
    rodapeLegal: '',
    sugestoesChat: ['Qual o horário de vocês?', 'Onde vocês ficam?', 'Que tratamentos vocês fazem?'],
  },
};

// Ícones de linha (24x24, stroke = currentColor)
export const ICONES = {
  dente: '<path d="M12 5.5c-1.5-1.3-3-2-4.5-2C5 3.5 3.5 5.5 3.5 8c0 2.2 1 3.6 1.6 5.2.6 1.7.6 3.6 1 5.4.3 1.4.7 2.4 1.7 2.4 1.6 0 1.4-5 4.2-5s2.6 5 4.2 5c1 0 1.4-1 1.7-2.4.4-1.8.4-3.7 1-5.4.6-1.6 1.6-3 1.6-5.2 0-2.5-1.5-4.5-4-4.5-1.5 0-3 .7-4.5 2z"/>',
  brilho: '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0l1.58 6.14a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96l-6.14 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/>',
  ancora: '<circle cx="12" cy="5" r="3"/><path d="M12 22V8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/>',
  sorriso: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>',
  gema: '<path d="M6 3h12l4 6-10 13L2 9z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
  sirene: '<path d="M7 18v-6a5 5 0 1 1 10 0v6"/><path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"/><path d="M21 12h1M18.5 4.5 18 5M2 12h1M12 2v1M4.9 4.9l.7.7"/>',
  folha: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  gota: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  corpo: '<circle cx="12" cy="5" r="1.5"/><path d="m9 20 3-6 3 6"/><path d="m6 8 6 2 6-2"/><path d="M12 10v4"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  relogio: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  fone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  seta: '<path d="M5 12h14M12 5l7 7-7 7"/>',
};
