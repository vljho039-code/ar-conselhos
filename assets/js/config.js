/* ============================================================
   CONFIGURAÇÃO DA PÁGINA · edite só este arquivo no dia a dia
   ============================================================ */
window.AR_CONFIG = {
  /* WhatsApp que recebe os agendamentos (DDI + DDD + número, só dígitos) */
  whatsapp: '5517992291121',

  /* Agenda rolante: mostra os próximos N dias úteis a partir de hoje */
  diasUteis: 10,
  /* Horários oferecidos em cada dia útil (horário de Brasília) */
  horarios: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'],
  /* Antecedência mínima, em horas, para um horário aparecer como disponível */
  antecedenciaHoras: 2,
  /* Link da agenda do time Comercial (Calendly, Google Agenda etc.).
     Preenchido: a página troca a escolha de dia e horário por um botão que abre essa agenda,
     com a disponibilidade real do time. Vazio: usa a agenda da página, com as regras abaixo. */
  agendaUrl: '',

  /* Recesso: períodos inteiros sem atendimento (de/até, AAAA-MM-DD, inclusive).
     PENDENTE: confirmar as datas do recesso de fim de ano com o Comercial. */
  recesso: [
    { de: '2026-12-24', ate: '2027-01-01' }
  ],

  /* Datas avulsas sem atendimento (AAAA-MM-DD): feriados etc. */
  semAtendimento: [
    '2026-12-24', '2026-12-25', '2026-12-31',
    '2027-01-01', '2027-02-15', '2027-02-16', '2027-02-17',
    '2027-03-26', '2027-04-21', '2027-05-01', '2027-05-27'
  ],
  duracaoMinutos: 30,

  /* Prazo da contagem regressiva do topo */
  prazo: '2026-12-31T23:59:59-03:00',

  /* Formulário alternativo ao WhatsApp.
     Coloque aqui a URL que recebe o POST (Formspree, Getform, RD Station, Apps Script...).
     Vazio: o envio abre o e-mail do visitante já preenchido para o endereço abaixo. */
  formEndpoint: '',
  formEmailDestino: 'lilian@ar-online.com.br',

  /* Mensuração. Vazio = nada é carregado e o aviso de cookies não aparece.
     Com ID, os scripts só carregam depois do "Aceitar". */
  ga4: '',        /* ex.: 'G-XXXXXXXXXX' */
  metaPixel: ''   /* ex.: '123456789012345' */
};
