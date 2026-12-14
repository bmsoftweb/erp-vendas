# Histórico de versões

Mais recente primeiro. PATCH a cada envio ao GitHub; MAJOR/MINOR só quando pedido.

## 0.1.36 — 2026-12-14

- Entrada (login e link do Master): o banco do login é procurado sempre a partir do banco padrão. A sessão antiga do navegador ("Manter Conectado" de um banco que não existe mais, como o bmerp_000000) não derruba mais a entrada com "Banco de dados indisponível".
- Banco padrão do ERP passa a ser o bmerp_000001.

## 0.1.35 — 2026-12-10

- Login: "Manter Conectado" (sessão de 30 dias, até Sair), o último usuário já preenchido e a senha lembrada cifrada pelo servidor (o campo mostra só pontinhos; senha trocada pede de novo). Campos que o navegador reconhece para salvar a senha.
- Saiu o "Lembrar neste dispositivo" (guardava a senha só em base64).

## 0.1.34 — 2026-12-10

- Menu e acesso pelo perfil do BM-Master (perfis por grupo): o operador só vê e abre as opções do menu que o perfil libera; sem o módulo no perfil, não entra.

## 0.1.33 — 2026-12-10

- Entrada automática (`/api/entrar`): aceita `ir=/<tela>` e abre o módulo direto nela (cards de tela do organograma do Master).

## 0.1.32 — 2026-12-10

- Pessoas: o campo E-mail aceita vários e-mails separados por ; ou , (o navegador barrava com o aviso do símbolo ;).
- NF-e e NFS-e: o XML leva só o primeiro e-mail do cadastro, porque a nota aceita um só.

## 0.1.31 — 2026-12-10

- Modo claro/escuro: NFe, NFS-e e Produtos do menu e o botão NFe da venda abrem o outro módulo no mesmo modo do Vendas (`comTema` em `lib/api.ts`).

## 0.1.30 — 2026-12-10

- Emissão da nota (Emitir nota na lista e Concluir e emitir na venda): janela "Aguarde até terminar" com a barra correndo enquanto espera a SEFAZ ou a prefeitura (`ProgressoModal`, modelo do erp-bancos). Vale também para as outras ações com confirmação da lista (EConf, cancelar, aprovar); só aparece se passar de 0,3 s.

## 0.1.29 — 2026-12-10

- Faturar pedidos: a tela passa ao grid padrão das listas (uma linha por pedido, com Faturar, Pedido, Senha, Data, Cliente, CPF/CNPJ, Natureza, Situação, Itens e Saldo a faturar). Ligar "Faturar" abre os itens embaixo da linha para ajustar o "a faturar"; a seta abre sem marcar; a busca é a da lista e acha também pelos itens. Senha da pré-venda e Caixa ficam na barra da lista.
- Listas: no tema escuro, a linha selecionada e a linha sob o mouse ficam com fundo opaco; o texto rolado por baixo não aparece mais através da seta e da coluna Ações.

## 0.1.28 — 2026-12-09

- Pedido com item em produção (erp-producao, `pcp_op_pedidos`): o item ligado a uma OP não cancelada aparece com o ícone da fábrica e o número da OP.
- Esse item não sai do pedido, não troca de produto nem de variante e não fica com menos do que coube às ordens (aumentar, preço e desconto continuam livres).

## 0.1.27 — 2026-12-09

- Banco do ERP por login (`server/banco.ts`, igual ao BM-Master): quem está em `bmsoft.login_banco` abre o banco dele; os demais, o banco padrão.
- Regiões passam a ser do grupo de empresas (`cad_regioes.grupo_id`, script `D:/projetos/sqls/2026-12-09_cad_regioes_por_grupo.sql`): o cadastro de pessoas lista só as regiões do grupo e recusa região de outro grupo.
- Baixa da venda: item de pedido reservado pela produção (erp-producao) solta a reserva e sai do lote reservado; cancelada a nota, o produto volta livre.

## 0.1.26 — 2026-12-08

- Login: o desenho de fundo passa a ser um carrinho de compras com colunas que sobem, no lugar das barras empilhadas.

## 0.1.25 — 2026-12-08

- Acesso por módulo: o login, a entrada pelo BM-Master e a sessão já aberta conferem se o módulo está liberado para a empresa (`sys_empresas_modulos`, no BM-Master) e, para o operador, também para o usuário (`sys_usuarios_modulos`). Nada marcado = liberado; o super sempre entra.
- Baixa da venda: a escolha do local da baixa não pega localização do tipo `terceiros` (material em poder de terceiros, do erp-producao), que continua no custo médio.
- Pesquisa de produtos: a coluna Disponível não soma mais as localizações virtuais (avarias) nem as de terceiros.

## 0.1.24 — 2026-12-07

- NFC-e automática dos DAV com mais de 180 dias: grupos com a edição Lite ficam de fora; quem emite para eles é o BM-ERP Lite (erp-lite 0.1.3), que conhece as variações.

## 0.1.23 — 2026-12-07

- Login: usuário de grupo com a edição Lite (marcada no BM-Master em Grupos, `sys_grupos.config.edicao`) não entra mais neste módulo e é avisado para usar o BM-ERP Lite. Grupo sem a marca entra como antes.

## 0.1.22 — 2026-12-02

- Cadastros › Intermediadores: a tabela de intermediadores de pagamento e de transação (`cad_intermediadores`, a mesma do erp-pdv), sem exclusão (inativa).
- Dinheiro, boleto e crédito em loja sem intermediador ficam com o "próprio estabelecimento" (o intermediador com o CNPJ da empresa), no DAV, na venda e no Faturar; trocando para outra forma, ele sai e o intermediador volta a ser informado.
- Banco do boleto (`conta_boleto_id`, conta financeira do tipo banco do erp-financ): no plano de pagamento em Boleto, no DAV (vem do plano e pode trocar) e na venda; o financeiro emite os boletos nele.
- NF-e de entrada (natureza com tpNF 0) dá entrada no estoque, sem mudar o custo médio; cancelada, sai de novo. Só movimenta com a natureza marcada "movimenta estoque".
- Naturezas padrão "Reclassificação, insumos" (5.926) e "Reclassificação, produtos" (1.926, entrada) para as notas do fim do dia do self-service (Produção do dia do erp-pdv).

## 0.1.21 — 2026-12-01

- NF-e pelo erp-nfe: o emitente é o da empresa da venda pelo id (não mais pelo CNPJ), para a empresa de testes e a verdadeira usarem o mesmo CNPJ e certificado (erp-nfe 0.1.29). A NFS-e segue ligada pelo CNPJ.

## 0.1.20 — 2026-11-30

- Cadastros › Planos de pagamento: o cadastro saiu do erp-crm para o erp-vendas, na tabela `ven_planos_pagamento` (antiga `crm_condicoes_pagamento`). Script `extras/2026-11-30_ven_planos_pagamento.sql`, com reversão.
- Plano com dia fixo do mês e carência: a 1ª parcela vence no dia escolhido, respeitando a carência mínima (dia 10, carência 10, venda em 01/01 → 10/02, 10/03…); dia 31 em mês menor vence no último dia.
- Plano "Mesmo dia" (só prazos de 30 em 30): vence no dia da venda, mês a mês (15/01 → 15/02, 15/03, 15/04).
- Orçamento e pedido: "Gerar pelo plano" e o faturamento seguem a regra do plano; o formulário mostra o exemplo dos vencimentos de uma venda feita hoje.
- Pessoas: documento estrangeiro (pessoa física sem CPF) para a NFC-e sair com `idEstrangeiro` (PAF, Requisito IV, II, a). Script `extras/2026-11-30_pessoas_id_estrangeiro.sql`.

## 0.1.19 — 2026-11-30

- Menu Fiscal › NFe e NFS-e dentro do Master: abrem o erp-nfe e o erp-nfs numa aba do Master, já logados, como a opção Produtos; fora do Master continuam numa aba do navegador.

## 0.1.18 — 2026-11-30

- Menu Cadastros › Produtos dentro do Master: pede ao Master (postMessage só para o endereço do MASTER_URL) que abra o erp-estoque numa aba dele, já em Produtos; fora do Master continua abrindo numa aba do navegador.

## 0.1.17 — 2026-11-30

- Menu Cadastros: opção "Produtos" que abre a tela de produtos do erp-estoque numa aba nova, já logado na mesma empresa (token de 5 min, como NFe/NFS-e; usa ESTOQUE_URL e ESTOQUE_SECRET = SESSION_SECRET do erp-estoque).

## 0.1.16 — 2026-11-30

- Vendas: nota cancelada fora do erp-vendas (NFS-e no erp-nfs, NF-e/NFC-e no erp-nfe) cancela a venda sozinha ao abrir a lista e na rodada de 1 minuto das telas: os itens voltam aos pedidos e ao estoque e o título é cancelado no financeiro.
- Vendas: selo "Nota cancelada" na Situação quando a venda não pôde ser acertada sozinha (ex.: parcela já recebida); a ação "Cancelar nota" vale também para a NFS-e já cancelada no erp-nfs e mostra o motivo.

## 0.1.15 — 2026-11-29

- Menu Fiscal: opção "NFS-e" que abre o erp-nfs numa aba nova, já logado e na tela de Notas (token de 5 min no hash, como a opção NFe; usa NFS_URL e NFS_SECRET).

## 0.1.14 — 2026-11-29

- Pessoas: lupa no Logradouro que procura o CEP pela UF, cidade e rua (ViaCEP). Com o número preenchido, escolhe sozinha o CEP da faixa dele; senão mostra a lista da rua (faixas primeiro). Resolve o CEP genérico de cidade com CEP por rua, recusado na NFS-e (E0240).

## 0.1.13 — 2026-11-29

- Emissão da nota: quando o erp-nfs ou o erp-nfe recusa a autenticação do erp-vendas (401), a mensagem diz que é a integração (segredo `NFS_SECRET`/`NFE_SECRET` diferente do `SESSION_SECRET` do concentrador, ou `NFS_URL`/`NFE_URL` apontando para outro app), e não mais "Sessão expirada" como se fosse a sessão do usuário.

## 0.1.12 — 2026-11-29

- Requisição Externa: recusar ou baixar o DAV marca a RE pendente dele como denegada, com o motivo.
- DAV em aberto há mais de 180 dias sem o usuário que o criou: a rotina emite em nome do primeiro usuário ativo da filial.

## 0.1.11 — 2026-11-29

- PAF por filial (`sys_empresas.paf_uf`): filial sem PAF não tem aviso do Menu Fiscal, regra dos 180 dias do DAV, modelo de nota exigido, log do DAV nem RE denegada; motivo da baixa/recusa e intermediador opcionais; descrição do item editável; nota sem a versão e o obsFisco do PAF.
- DAV: "Salvar sem emitir" e excluir orçamento (só em filial sem PAF, com confirmação).

## 0.1.10 — 2026-11-25

- Integração com o erp-financ (FINANC_URL e FINANC_CHAVE_API): venda a prazo consulta o crédito do cliente e é recusada
  com o motivo (cliente bloqueado, parcela vencida além da carência ou limite insuficiente); nota autorizada vira conta
  a receber; cancelar a nota é recusado se alguma parcela já foi recebida no financeiro e, se não, cancela o título.
- Pedidos fechados no portal B2B entram como requisição externa junto com os do CRM (tela "Pedidos do CRM e B2B").
- Cadastro do cliente: "Liberado no B2B".
- Coluna Ações: a ação que não vale na linha aparece desativada em cinza no mesmo lugar, e o ícone ao lado de "Ações"
  mostra as ações como botões com nome.

## 0.1.9 — 2026-11-24

- Barras de rolagem no tom do tema (no escuro a nativa ficava branca).

## 0.1.8 — 2026-11-23

- Marca BM na tela: mensagens e textos citam o "BM-Master" (no lugar de "ERP-Master").

## 0.1.7 — 2026-11-23

- Custo médio nas saídas: as baixas de estoque gravam `custo_medio` e `estoque_valor` no movimento, mantendo o médio da filial (mesma conta do erp-compras).
- Pesquisa do catálogo ganha "Fornecedores" (`cad_pessoas.is_fornecedor = 1`), usada pelo erp-compras.
- Pesquisa: Enter digitado logo depois do texto espera a busca terminar e pega o item certo.
- Nome "ERP-Master" no lugar de "BM-Master" em mensagens e comentários.

## 0.1.6 — 2026-11-23

- PAF-NFC-e (Ato DIAT 54/2026 e RICMS/SC Anexo 11), adequações da auditoria:
  - Requisição externa (pedidos do CRM), DAV de 180 dias com NFC-e automática e impressão do DAV com código GTIN ou id.
  - Modelo da nota automático, inclusive a NF-e a partir de R$ 200.000,00 (art. 96 § 7º): telas, Faturar e DAV de 180 dias escolhem sozinhos a natureza de venda do modelo certo.
  - DAV que já teve DF-e (mesmo cancelado) não é alterado nem reimpresso; item removido fica cancelado com o número (script `extras/2026-11-23_dav_itens_cancelado.sql`, rodar antes de usar).
  - Data de emissão e validade pelo servidor; unidade e descrição do cadastro; IAT (truncamento) no DAV, na venda e no Faturar.
  - Nota: GTIN só público (senão "SEM GTIN"), recusa grupo sem IBS/CBS e ST sem CEST, intermediador obrigatório, EConf só eletrônico, DANFE de contingência em duas vias, aviso de NF-e de estorno.
  - Aviso "MENU FISCAL INACESSÍVEL NESTA TELA" em todas as telas.
- Pessoas: clube de descontos no cadastro e código único no grupo.

## 0.1.5 — 2026-11-21

- Naturezas de operação: botão "Naturezas padrão" cria as mais comuns da NF-e com o CFOP dentro e fora do estado (as que já existem com o mesmo nome ficam como estão).

## 0.1.4 — 2026-11-19

- Novas telas no menu: Pessoas (clientes, fornecedores e transportadoras do grupo de empresas, com CPF/CNPJ validado) e Vendedores (cad_vendedores, um cadastro por empresa).
- Vendedor dos orçamentos, pedidos e vendas passa a vir do cadastro de vendedores (antes eram os usuários).
- Pesquisas de produto, cliente e transportadora configuráveis pelo usuário (colunas e campos pesquisados), com o catálogo compartilhado com o BM-Master.
- NF-e, pelo grupo tributário do produto:
  - manda a alíquota de crédito do Simples (o erp-nfe calcula o valor), e trava o CSOSN 101 sem alíquota;
  - trava a nota se o grupo não serve ao regime de quem emite (sem CSOSN no Simples, sem CST fora dele) ou está inativo.
  - Teste: `npx tsx --env-file=.env server/notas.test.ts`.
- Seta do select encostada à direita, com a moldura do foco também com a lista aberta.
- Conexão com o banco: fecha as conexões paradas antes de reaproveitar (evita ECONNRESET).

## 0.1.3 — 2026-11-19

- Menu: grupo Fiscal com a opção NFe, que abre o erp-nfe já logado numa nova aba (direto na tela de Envios).

## 0.1.2 — 2026-11-19

- Campos de digitação com fundo azul bem fraco (inclusive as células da grade de itens e parcelas); campo bloqueado continua cinza.
- Moldura dos campos mais clara; no foco, moldura de 2px na cor da barra da esquerda (âmbar se obrigatório, verde se opcional).
- Escolha do Cliente com a barra âmbar de campo obrigatório.
- Observações: Informações complementares à esquerda e Observações internas à direita.

## 0.1.1 — 2026-11-19

Primeiro envio ao repositório bmsoftweb/erp-vendas.

- Orçamentos e Pedidos (DAV, `ven_davs`): o orçamento aprovado gera o pedido; só o pedido é faturado.
- Faturar pedidos e Vendas (`ven_vendas`): faturamento parcial, vários pedidos numa venda e venda direta sem pedido.
- Naturezas de operação.
- Emissão pelos concentradores do erp-nfe e do erp-nfs (o vendas gera o token de sessão deles para o usuário logado); impostos calculados pelo erp-nfe.
- Dicas (tooltips) no padrão BMsoft em todo o app: caixa escura com seta no lugar da dica nativa do navegador.
