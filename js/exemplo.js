/* =====================================================================
   exemplo.js — Dados de demonstração
   ---------------------------------------------------------------------
   Preenche o sistema com técnicos, hospitais, viagens, verbas e
   certificados FICTÍCIOS, com datas próximas de hoje, para que o
   sistema possa ser avaliado sem cadastrar tudo à mão.
   Nenhum nome, CPF ou e-mail abaixo pertence a uma pessoa real.
   ===================================================================== */

/** Data (AAAA-MM-DD) a n dias de hoje. */
const exDia = n => somaD(iso(hoje()), n);

function carregarExemplo() {
  const tem = S.passagens.length + S.verbas.length + S.tecnicos.length;
  if (tem && !confirm('Isto vai substituir os dados atuais pelos dados de exemplo. Continuar?')) return;
  const b = Date.now();

  S.tecnicos = [
    { id: b + 1, nome: 'Carlos Andrade', email: 'carlos.andrade@exemplo.com', tel: '(11) 90000-0001' },
    { id: b + 2, nome: 'Mariana Souza', email: 'mariana.souza@exemplo.com', tel: '(11) 90000-0002' },
    { id: b + 3, nome: 'João Pereira', email: 'joao.pereira@exemplo.com', tel: '(11) 90000-0003' },
    { id: b + 4, nome: 'Fernanda Lima', email: 'fernanda.lima@exemplo.com', tel: '(11) 90000-0004' }
  ];

  S.hospitais = [
    { id: b + 11, nome: 'Hospital Vida Nova', cidade: 'Campinas - SP', contratos: ['Preventiva'] },
    { id: b + 12, nome: 'Clínica Horizonte', cidade: 'Santos - SP', contratos: ['Comodato'] },
    { id: b + 13, nome: 'Hospital Bem-Estar', cidade: 'Curitiba - PR', contratos: ['Locação', 'Preventiva'] },
    { id: b + 14, nome: 'Santa Casa de Vila Serena', cidade: 'Ribeirão Preto - SP', contratos: [] },
    { id: b + 15, nome: 'Hospital Municipal Campo Verde', cidade: 'Belo Horizonte - MG', contratos: ['Preventiva'] }
  ];

  /* Passagem: viagem com transporte, hotel e custos. */
  const P = (id, tec, loc, ida, volta, tipo, motivo, status, extra = {}) => ({
    id: b + id, nomeTecnico: tec, local: loc, dataViagem: exDia(ida), dataVolta: exDia(volta),
    tipo, motivo, status, horaIda: '07:00', retorno: '18:00', carro: tipo.includes('Carro') ? 'Locação' : '',
    tituloEmail: tituloPad(tec, exDia(ida), exDia(volta), loc), custos: {}, localizador: '', ...extra
  });

  S.passagens = [
    P(101, 'Carlos Andrade', 'Hospital Vida Nova', 2, 3, ['Carro'], 'Instalação e treinamento', 'pendente', { carro: 'Carro 1', custos: { carro: 180 } }),
    P(102, 'Mariana Souza', 'Hospital Bem-Estar', 5, 7, ['Avião', 'Hotel'], 'Contrato', 'recebido', { custos: { passagem: 980, hotel: 620 }, localizador: 'XYZ123 / Cia Aérea Exemplo' }),
    P(103, 'João Pereira', 'Clínica Horizonte', -1, 0, ['Rodoviária'], 'Garantia do fabricante', 'enviado', { custos: { passagem: 95 } }),
    P(104, 'Fernanda Lima', 'Hospital Municipal Campo Verde', 9, 12, ['Avião', 'Hotel', 'Carro'], 'Pós-venda', 'pendente', { custos: { passagem: 1150, hotel: 840, carro: 320 } }),
    P(105, 'Carlos Andrade', 'Santa Casa de Vila Serena', 3, 4, ['Carro', 'Hotel'], 'Service', 'pendente', { carro: 'Locação', custos: { hotel: 260, carro: 210 } }),
    P(106, 'Mariana Souza', 'Hospital Vida Nova', -10, -9, ['Carro'], 'Avulso', 'enviado', { carro: 'Carro 2', custos: { carro: 150 } }),
    P(107, 'João Pereira', 'Hospital Bem-Estar', 15, 16, ['Avião'], 'Locação/comodato', 'pendente', { custos: { passagem: 870 } })
  ];
  /* A passagem 105 coincide com a 101 (mesmo técnico em dois lugares): demonstra o aviso de conflito. */

  /* Verba: dinheiro de alimentação do técnico, ligada à passagem. */
  const V = (id, pid, valor, status, extra = {}) => {
    const p = S.passagens.find(x => x.id == b + pid);
    return {
      id: b + id, passagemId: p.id, tituloEmail: p.tituloEmail, tecnico: p.nomeTecnico, local: p.local,
      data: p.dataViagem, dataVolta: p.dataVolta, horaIda: p.horaIda, retorno: p.retorno, tipo: p.tipo,
      motivo: p.motivo, status, valor, descricao: 'Calculado pelas regras de alimentação (exemplo).', gasto: '', obsPrest: '', ...extra
    };
  };

  S.verbas = [
    V(201, 101, 130, 'pendente'),
    V(202, 102, 245, 'solicitada'),
    V(203, 103, 95, 'paga', { gasto: 88.5, obsPrest: 'Notas entregues.' }),
    V(204, 104, 310, 'pendente'),
    V(205, 106, 110, 'liberada', { gasto: 110 })
  ];

  S.certificados = [
    { id: b + 301, eq: EQUIP[0], tec: 'João Pereira', loc: 'Clínica Horizonte', ini: exDia(-1), fim: exDia(0), ch: '16', em: exDia(0), nome: 'Paula Ribeiro', cpf: '', g: 'portadora', arquivo: '' },
    { id: b + 302, eq: EQUIP[2], tec: 'Mariana Souza', loc: 'Hospital Vida Nova', ini: exDia(-10), fim: exDia(-9), ch: '16', em: exDia(-9), nome: 'Ricardo Alves', cpf: '', g: 'portador', arquivo: '' }
  ];
  S.certificados.forEach(c => (c.arquivo = ctArq(c, c)));

  S.motivos = [];
  Object.assign(S.cfg, {
    comprasNome: 'Equipe de Compras', comprasEmail: 'compras@exemplo.com',
    finNome: 'Equipe Financeira', finEmail: 'financeiro@exemplo.com',
    carros: ['Carro 1', 'Carro 2']
  });

  save();
  go('painel');
  toast('Dados de exemplo carregados');
}
