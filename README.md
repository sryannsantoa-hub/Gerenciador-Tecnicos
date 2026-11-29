# Gerenciador de Técnicos

Sistema web para organizar as viagens da equipe de assistência técnica de uma empresa de equipamentos hospitalares: passagens, verbas de alimentação, carros da empresa, agenda, certificados de treinamento e relatórios de custos.

Projeto Integrador: Programação Web. Curso Superior de Tecnologia em Análise e Desenvolvimento de Sistemas, Universidade Santo Amaro (UNISA).

> **Aviso:** o sistema nasceu de uma necessidade real de trabalho. Nesta versão pública, todos os nomes de pessoas, empresas, hospitais, equipamentos, e-mails e endereços foram trocados por dados fictícios.

## O problema

O controle das viagens dos técnicos era feito à mão, com planilhas, e-mails e anotações separadas. Para cada atendimento era preciso:

- pedir a Compras o carro, o hotel e a passagem;
- calcular a verba de alimentação dia a dia, seguindo regras de horário, fim de semana e feriado;
- preencher a planilha de verba e mandá-la ao Financeiro;
- conferir se o técnico ou o carro já estavam ocupados naquelas datas;
- emitir os certificados de treinamento dos clientes, um por participante.

O trabalho era repetitivo e sujeito a erros de cálculo, a esquecimentos e a conflitos de agenda.

## O que o sistema faz

| Tela | Funções |
|---|---|
| **Painel** | Indicadores (passagens em aberto, verbas a liberar, prioridades, conflitos), andamento, viagens da semana, custos do mês e o top 3 de técnicos |
| **Agenda** | Calendário mensal com as viagens de cada técnico, filtro por técnico e destaque de conflitos |
| **Passagens** | Cadastro da viagem (transporte, hotel, carro, custos), lista com filtros, status, duplicar, excluir e prioridades por prazo |
| **Verbas** | Cálculo automático da alimentação (café, almoço, janta, fim de semana e feriados), status e prestação de contas (devolver ou reembolsar) |
| **Pedidos por e-mail** | Monta o e-mail para Compras e/ou Financeiro, preenche a planilha de verba (.xlsx) e gera um rascunho .eml que abre no Outlook |
| **Carros** | Quem está com cada carro da empresa e as próximas reservas, com aviso de carro já reservado |
| **Certificados** | Prévia ao vivo e PDF por participante, com histórico dos certificados emitidos |
| **Relatórios** | Custos por técnico, hospital ou motivo, exportados para Excel, CSV ou PDF |
| **Técnicos / Hospitais** | Cadastros com contatos, contratos e custo total |
| **Ajustes** | Valores de alimentação, horários de corte, feriados extras, contatos, backup e dados de exemplo |

## Tecnologias

- **HTML5, CSS3 e JavaScript puro**, sem framework e sem servidor
- **localStorage** do navegador como armazenamento (os dados ficam em formato JSON)
- **File System Access API** para o backup automático em uma pasta do computador (Chrome/Edge)
- **IndexedDB** para lembrar a pasta escolhida
- **Canvas** para a prévia do certificado
- Bibliotecas carregadas sob demanda (CDN), só quando a função é usada:
  - [JSZip](https://stuk.github.io/jszip/): preenche o modelo da planilha de verba
  - [SheetJS (xlsx)](https://sheetjs.com/): exporta o relatório para Excel
  - [jsPDF](https://github.com/parallax/jsPDF): gera os certificados e o relatório em PDF

## Como executar

1. Baixe ou clone o repositório.
2. Abra o arquivo **`index.html`** no Google Chrome ou no Microsoft Edge.
3. No Painel, clique em **"Carregar dados de exemplo"** para ver o sistema com registros fictícios.

Não precisa instalar nada. Para gerar planilhas e PDFs, o computador precisa de internet, porque as bibliotecas são carregadas na hora. Sem internet, o relatório é baixado em CSV.

## Estrutura do projeto

```
gerenciador-tecnicos/
├── index.html              Página única; carrega o CSS e os scripts em ordem
├── css/
│   └── style.css           Tema escuro, componentes e regras responsivas
├── js/
│   ├── recursos/
│   │   ├── certificado.js  Fundo e fontes do certificado (base64)
│   │   └── modelo-verba.js Modelo da planilha de verba (base64)
│   ├── nucleo.js           Estado, persistência e funções utilitárias
│   ├── custos-email.js     Custos, conflitos de agenda e e-mail para o técnico
│   ├── pedidos.js          Pedidos a Compras/Financeiro, planilha e .eml
│   ├── carros.js           Tela Carros
│   ├── painel.js           Tela Painel
│   ├── viagens.js          Telas Passagens e Verbas, cálculo e feriados
│   ├── agenda.js           Tela Agenda
│   ├── relatorios.js       Tela Relatórios e exportações
│   ├── cadastros.js        Telas Técnicos e Hospitais
│   ├── certificados.js     Tela Certificados e geração de PDF
│   ├── backup.js           Backup automático em pasta
│   ├── ajustes.js          Tela Ajustes, importar e exportar
│   ├── exemplo.js          Dados fictícios de demonstração
│   └── main.js             Menu, render() e inicialização
└── assets/                 Arquivos originais dos recursos (imagem, planilha, fontes)
```

## Como os dados são guardados

Cada coleção (`passagens`, `verbas`, `tecnicos`, `hospitais`, `motivos`, `certificados` e `cfg`) é um vetor de objetos JavaScript salvo como texto JSON no `localStorage`. Toda alteração chama `save()`, que regrava as coleções e, se o backup estiver ativo, grava uma cópia na pasta escolhida: `viagens-backup.json`, mais uma cópia por dia, guardadas por 30 dias.

Exemplo de registro de passagem:

```json
{
  "id": 1764370000101,
  "nomeTecnico": "Carlos Andrade",
  "local": "Hospital Vida Nova",
  "dataViagem": "2026-11-30",
  "dataVolta": "2026-12-01",
  "tipo": ["Carro"],
  "motivo": "Instalação e treinamento",
  "status": "pendente",
  "custos": { "carro": 180 }
}
```

O relacionamento entre as coleções é feito por campos de ligação, como em um banco relacional: a verba guarda `passagemId`, e as passagens se ligam aos técnicos e hospitais pelo nome.

## Melhorias futuras

- Trocar o `localStorage` por um banco de dados em servidor (por exemplo, PostgreSQL ou SQLite com uma API REST), para várias pessoas usarem ao mesmo tempo
- Login de usuários e níveis de acesso
- Envio dos e-mails direto pelo sistema

## Licenças de terceiros

As fontes Caladea e Carlito (pasta `assets/fontes`) são distribuídas sob a SIL Open Font License 1.1.
