// Conteúdo padrão por nicho. Textos seguem as regras de publicidade do CFO/CFM:
// sem preços, sem "antes e depois", sem promessa de resultado.
const U = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=75`;

export const NICHOS = {
  Odontologia: {
    cor: '#0f766e', corClara: '#ccfbf1', corTexto: '#134e4a',
    titulo: b => `Seu sorriso em boas mãos, em ${b}.`,
    subtitulo: 'Odontologia com atendimento humanizado, do check-up ao tratamento completo.',
    imagens: {
      hero: U('photo-1629909613654-28e377c37b09'),
      sobre: U('photo-1629909614456-6b1c5c94cecc'),
    },
    creditos: 'Benyamin Bohlouli',
    servicos: [
      ['🦷', 'Avaliação e limpeza', 'Check-up completo, profilaxia e plano de tratamento claro.'],
      ['✨', 'Clareamento dental', 'Técnicas de consultório e caseiras, com acompanhamento profissional.'],
      ['🔩', 'Implantes', 'Reabilitação para devolver função e estética ao sorriso.'],
      ['😁', 'Ortodontia e alinhadores', 'Aparelhos fixos e alinhadores transparentes.'],
      ['💎', 'Lentes e facetas', 'Planejamento estético personalizado para o seu sorriso.'],
      ['🚑', 'Urgência', 'Dor de dente? Fale com a gente pelo WhatsApp.'],
    ],
    diferenciais: [
      ['Atendimento humanizado', 'Explicamos cada etapa do tratamento, sem pressa.'],
      ['Biossegurança', 'Protocolos rigorosos de esterilização em todos os atendimentos.'],
      ['Agendamento fácil', 'Marque sua consulta em poucos minutos pelo WhatsApp.'],
    ],
    rodapeLegal: 'Responsável técnico: CRO-PE a informar',
    sugestoesChat: ['Qual o horário de atendimento?', 'Onde vocês ficam?', 'Vocês fazem clareamento?'],
  },
  'Estética': {
    cor: '#9d4b5f', corClara: '#fbe7ec', corTexto: '#5b2333',
    titulo: b => `Cuidado, bem-estar e autoestima, em ${b}.`,
    subtitulo: 'Tratamentos faciais e corporais com atenção a cada detalhe.',
    imagens: {
      hero: U('photo-1570172619644-dfd03ed5d881'),
      sobre: U('photo-1596740926849-2d473dee8d60'),
    },
    creditos: 'Rosa Rafael, Atikah Akhtar',
    servicos: [
      ['🌿', 'Limpeza de pele', 'Higienização profunda e cuidado personalizado para o seu tipo de pele.'],
      ['💆', 'Tratamentos faciais', 'Protocolos para viço, hidratação e uniformização.'],
      ['✨', 'Harmonização', 'Avaliação individual e planejamento com profissional habilitado.'],
      ['💧', 'Drenagem linfática', 'Mais leveza e bem-estar para o corpo.'],
      ['🔆', 'Depilação', 'Métodos modernos com conforto e segurança.'],
      ['🧖', 'Protocolos corporais', 'Tratamentos pensados para os seus objetivos.'],
    ],
    diferenciais: [
      ['Avaliação individual', 'Cada protocolo começa entendendo você.'],
      ['Ambiente acolhedor', 'Um espaço pensado para o seu conforto.'],
      ['Agendamento fácil', 'Marque seu horário em poucos minutos pelo WhatsApp.'],
    ],
    rodapeLegal: '',
    sugestoesChat: ['Qual o horário de atendimento?', 'Onde vocês ficam?', 'Que tratamentos vocês fazem?'],
  },
};
