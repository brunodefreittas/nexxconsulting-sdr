/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── Playbooks ────────────────────────────────────────────────────────────────

const AREA_PLAYBOOKS: Record<string, any> = {
  "Diretoria / CEO": { dailyPains: ["decisão lenta por falta de número confiável", "iniciativas de tecnologia que não viram resultado", "M&A/expansão freando por sistemas que não conversam"], metricsTheyWatch: ["EBITDA", "ROIC", "tempo de fechamento"], triggerLanguage: ["previsibilidade", "alavanca de margem", "risco operacional", "velocidade de execução"], nexxAngle: "Quick Wins de 60 a 90 dias com impacto em margem e velocidade de decisão, sem trocar o ERP." },
  "Financeiro / CFO": { dailyPains: ["fechamento mensal travado em D+10/D+15", "conciliação bancária e cartão manual", "planilhas paralelas alimentando relatórios gerenciais"], metricsTheyWatch: ["dias de fechamento", "% de lançamentos manuais", "aging de contas"], triggerLanguage: ["fechamento", "conciliação", "rastreabilidade", "auditoria limpa"], nexxAngle: "Add-ons e automação modular que tiram trabalho manual do time financeiro sem mexer no ERP." },
  "Controladoria": { dailyPains: ["consolidação multi-empresa manual", "rateios travados em planilha", "diferença entre gerencial e contábil"], metricsTheyWatch: ["dias de consolidação", "ajustes pós-fechamento"], triggerLanguage: ["consolidação", "rastreabilidade", "número único"], nexxAngle: "Add-ons de consolidação e rateio acoplados ao ERP, com trilha de auditoria." },
  "Contabilidade": { dailyPains: ["lançamentos manuais e correção de NF", "obrigações acessórias (SPED, ECD, ECF) com retrabalho"], metricsTheyWatch: ["% de NF rejeitada", "horas em obrigações acessórias"], triggerLanguage: ["SPED", "escrituração", "amarração fiscal-contábil"], nexxAngle: "Automação fiscal modular que reduz retrabalho na escrituração." },
  "Compras / Suprimentos": { dailyPains: ["cotação e RFQ rodando fora do ERP", "aprovação de PO travada", "homologação de fornecedor manual"], metricsTheyWatch: ["lead time de compra", "saving por categoria", "OTIF de fornecedor"], triggerLanguage: ["cotação", "SLA de fornecedor", "aprovação de PO"], nexxAngle: "Add-ons de cotação e portal de fornecedor integrados ao ERP." },
  "Planejamento / FP&A": { dailyPains: ["orçamento em planilha quebrando toda revisão", "realizado vs. orçado com defasagem"], metricsTheyWatch: ["acurácia do forecast", "tempo de ciclo de planejamento"], triggerLanguage: ["forecast", "orçado vs realizado", "cenários"], nexxAngle: "Integração ERP com ferramenta de planejamento para alimentar realizado em tempo real." },
  "Operações / COO": { dailyPains: ["visibilidade pedido-entrega quebrada entre sistemas", "indicadores que chegam tarde", "retrabalho entre filiais"], metricsTheyWatch: ["OTIF", "lead time", "produtividade por filial"], triggerLanguage: ["fim a fim", "visibilidade", "retrabalho"], nexxAngle: "Integrações modulares que dão visibilidade fim a fim sem ripar o ecossistema atual." },
  "Industrial / Produção": { dailyPains: ["apontamento de chão de fábrica em papel", "divergência entre produção e estoque", "OEE calculado manualmente"], metricsTheyWatch: ["OEE", "refugo", "aderência ao plano de produção"], triggerLanguage: ["apontamento", "OEE", "ordem de produção", "rastreabilidade de lote"], nexxAngle: "Add-ons de chão de fábrica integrados ao ERP, com coleta em tempo real." },
  "Logística / Supply Chain": { dailyPains: ["integração ERP-WMS-TMS frágil", "expedição com divergência de NF", "controle de lote/serial manual"], metricsTheyWatch: ["OTIF", "acuracidade de estoque", "custo de frete por pedido"], triggerLanguage: ["WMS", "TMS", "expedição", "rastreabilidade"], nexxAngle: "Conectores ERP-WMS-TMS estáveis e monitorados via AMS." },
  "Qualidade": { dailyPains: ["não-conformidades rastreadas em planilha", "auditoria com retrabalho de evidência"], metricsTheyWatch: ["PPM", "taxa de não-conformidade"], triggerLanguage: ["não-conformidade", "rastreabilidade", "auditoria"], nexxAngle: "Add-ons de qualidade acoplados ao ERP com trilha de auditoria." },
  "Manutenção": { dailyPains: ["ordem de manutenção fora do ERP", "histórico de ativo incompleto", "preventiva virando corretiva"], metricsTheyWatch: ["MTBF", "MTTR"], triggerLanguage: ["MTBF", "MTTR", "ordem de serviço"], nexxAngle: "Integração de CMMS ou add-on de manutenção com o ERP." },
  "Engenharia": { dailyPains: ["BOM divergente entre engenharia e produção", "revisão de desenho desconectada do ERP"], metricsTheyWatch: ["acuracidade da BOM", "tempo de liberação de revisão"], triggerLanguage: ["BOM", "revisão", "PLM"], nexxAngle: "Conectores PLM-ERP que sincronizam BOM e revisões." },
  "PCP": { dailyPains: ["plano de produção em planilha refeito toda semana", "MRP do ERP não bate com a realidade do chão"], metricsTheyWatch: ["aderência ao plano", "lead time de produção"], triggerLanguage: ["MRP", "sequenciamento", "aderência ao plano"], nexxAngle: "Add-ons de APS/sequenciamento integrados ao ERP." },
  "TI": { dailyPains: ["backlog cheio de pedido de integração", "custo alto de manter conectores caseiros", "AMS atual lenta ou cara"], metricsTheyWatch: ["tickets em aberto", "uptime de integrações", "custo de AMS"], triggerLanguage: ["integração", "AMS", "SDK", "API"], nexxAngle: "Add-ons via SDK e AMS com SLA, complementar ao parceiro VAR atual." },
  "Projetos / PMO": { dailyPains: ["status de projeto em apresentações estáticas", "dependência de TI para indicadores"], metricsTheyWatch: ["on-time delivery", "burn de horas", "ROI de iniciativa"], triggerLanguage: ["roadmap", "go-live", "rollout", "ROI"], nexxAngle: "Quick Wins entregáveis em 60 a 90 dias, com escopo modular." },
  "Comercial / Vendas": { dailyPains: ["vendedor em campo sem app de pedido", "estoque/preço desatualizado na hora da venda"], metricsTheyWatch: ["ticket médio", "ciclo de venda"], triggerLanguage: ["força de vendas", "pedido em campo", "portal B2B"], nexxAngle: "App de vendas e portal B2B integrados ao ERP em tempo real." },
  "Trade / Pós-vendas": { dailyPains: ["execução em PDV sem dado consolidado", "trocas e devoluções com retrabalho no ERP"], metricsTheyWatch: ["share of shelf", "tempo de RMA"], triggerLanguage: ["execução em PDV", "RMA", "pós-venda"], nexxAngle: "Add-ons de pós-venda e trade integrados ao ERP." },
  "Marketing": { dailyPains: ["atribuição de receita por campanha sem dado do ERP", "lista de cliente desatualizada"], metricsTheyWatch: ["CAC", "LTV", "receita por campanha"], triggerLanguage: ["atribuição", "base de clientes", "campanha"], nexxAngle: "Conector ERP-CRM-MarTech para alimentar atribuição com receita real." },
  "RH / Gente e Gestão": { dailyPains: ["folha conferida em planilha contra ERP", "indicadores de turnover/headcount fora do sistema"], metricsTheyWatch: ["turnover", "headcount", "custo de pessoal vs orçado"], triggerLanguage: ["folha", "headcount", "custo de pessoal"], nexxAngle: "Conector RH-ERP para custo de pessoal real-time." },
  "Jurídico": { dailyPains: ["contratos fora do ERP, sem amarração com pedido", "passivo sem rastreabilidade"], metricsTheyWatch: ["ciclo de contrato", "passivo provisionado"], triggerLanguage: ["contrato", "passivo", "compliance"], nexxAngle: "Add-on de gestão de contratos integrado ao ERP." },
  "Fiscal / Tributário": { dailyPains: ["regras tributárias customizadas espalhadas no ERP", "obrigação acessória com retrabalho"], metricsTheyWatch: ["% de NF rejeitada", "multas/autuações"], triggerLanguage: ["SPED", "NF-e", "ICMS-ST", "obrigação acessória"], nexxAngle: "Add-ons fiscais modulares com atualização contínua de regras." },
  "Auditoria / Riscos": { dailyPains: ["trilha de auditoria incompleta", "controles compensatórios manuais"], metricsTheyWatch: ["findings de auditoria", "% de controles automatizados"], triggerLanguage: ["trilha", "SoD", "controle interno"], nexxAngle: "Add-ons com trilha de auditoria nativa e segregação de função." },
  "ESG / Sustentabilidade": { dailyPains: ["coleta de dado ESG em planilha entre áreas", "reporte GRI/SASB com retrabalho"], metricsTheyWatch: ["emissão (escopo 1/2/3)", "consumo de insumos"], triggerLanguage: ["ESG", "GRI", "escopo 1/2/3"], nexxAngle: "Add-on ESG que puxa dado direto do ERP e operação." },
  "Atendimento / CX": { dailyPains: ["atendente sem visão 360 do pedido/financeiro do cliente", "SLA de atendimento não amarrado ao ERP"], metricsTheyWatch: ["NPS", "tempo de resolução", "FCR"], triggerLanguage: ["visão 360", "SLA", "ticket"], nexxAngle: "Conector ERP-Service Desk para visão 360 do cliente." },
  "Outro": { dailyPains: ["dor específica da área não mapeada"], metricsTheyWatch: ["KPIs típicos do cargo"], triggerLanguage: ["vocabulário do cargo informado"], nexxAngle: "Add-ons modulares e AMS, complementar ao ecossistema atual." },
};

const SEGMENT_PLAYBOOKS: Record<string, any> = {
  "Indústria": { segmentPains: ["chão de fábrica desconectado do ERP", "rastreabilidade de lote/serial", "BOM complexa e apontamento manual"], segmentLanguage: ["OEE", "ordem de produção", "apontamento", "BOM", "rastreabilidade de lote", "rendimento"], nexxAngle: "Add-ons de apontamento, rastreabilidade e integração ERP-MES-WMS sem trocar o core." },
  "Agro e Cooperativas": { segmentPains: ["safra, sazonalidade e rastreabilidade campo-indústria", "logística de granel, balança e barter"], segmentLanguage: ["safra", "barter", "balança", "cooperado", "sobras", "ato cooperativo"], nexxAngle: "Conectores de balança, originação e portal cooperado plugados no ERP." },
  "Distribuição e Logística": { segmentPains: ["margem apertada e ruptura de estoque", "OTIF e custo por entrega sem visibilidade"], segmentLanguage: ["ruptura", "OTIF", "EDI", "CT-e", "DIFAL", "roteirização", "last mile"], nexxAngle: "Conectores TMS-ERP, EDI e força de vendas, com regras fiscais e SLA por cliente." },
  "Varejo e E-commerce": { segmentPains: ["omnichannel quebrado entre loja, e-commerce e ERP", "estoque divergente entre canais"], segmentLanguage: ["omnichannel", "OMS", "PDV", "marketplace", "reversa"], nexxAngle: "Conector omnichannel ERP-OMS-PDV-marketplace com estoque e preço únicos." },
  "Construção e Projetos (EPC)": { segmentPains: ["medição de obra e apropriação por centro de custo", "compras descentralizadas por empreendimento"], segmentLanguage: ["medição", "diário de obra", "VGV", "earned value", "subcontratado"], nexxAngle: "Add-ons de medição, apropriação e fluxo por empreendimento conectados ao ERP." },
  "Energia, Óleo e Gás e Mineração": { segmentPains: ["ativos distribuídos e manutenção crítica", "compliance regulatório (ANEEL, ANP)"], segmentLanguage: ["ROM", "blend", "CMMS", "ativo crítico", "ANEEL", "ANP", "upstream"], nexxAngle: "Conectores entre ERP, CMMS e sistemas operacionais sem mexer no core regulado." },
  "Saúde e Educação": { segmentPains: ["faturamento TISS lento e glosa alta", "HIS/LIS desconectados do financeiro"], segmentLanguage: ["TISS", "glosa", "OPME", "convênio", "LIS", "matrícula", "inadimplência"], nexxAngle: "Conectores HIS/LIS/acadêmico ao ERP, com faturamento e cobrança em dia." },
  "Serviços Financeiros e Profissionais": { segmentPains: ["compliance pesado (Bacen, LGPD)", "margem por cliente invisível"], segmentLanguage: ["Bacen", "PLD", "conciliação", "billable", "margem por cliente"], nexxAngle: "Add-ons de conciliação, timesheet e margem por cliente conectados ao core." },
  "Tecnologia e Telecom": { segmentPains: ["billing complexo, MRR/ARR e churn", "reconhecimento de receita (ASC 606, IFRS 15)"], segmentLanguage: ["MRR", "ARR", "churn", "ASC 606", "IFRS 15", "BSS", "OSS", "Anatel"], nexxAngle: "Conector billing/BSS-ERP-financeiro com reconhecimento de receita correto." },
  "Setor Público e Terceiro Setor": { segmentPains: ["legislação (8.666/14.133), licitação e empenho", "transparência e prestação de contas"], segmentLanguage: ["empenho", "licitação", "TCE", "transparência", "edital"], nexxAngle: "Add-ons de licitação, empenho e prestação de contas aderentes à legislação." },
  "Outro": { segmentPains: ["dor específica do segmento informado"], segmentLanguage: ["vocabulário do segmento informado"], nexxAngle: "Add-ons modulares e AMS, complementar ao ecossistema atual." },
};

// ─── Firecrawl (import dinâmico para evitar erro de build) ────────────────────

async function researchCompany(empresa: string, site: string, segmento: string): Promise<string> {
  const parts: string[] = [];
  try {
    const { default: FirecrawlApp } = await import("@mendable/firecrawl-js");
    const fc = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY || "" });

    if (site) {
      try {
        const scrape = await (fc as any).scrapeUrl(site, { formats: ["markdown"], onlyMainContent: true });
        if (scrape?.success && scrape?.markdown) {
          parts.push(`## Site da empresa\n${String(scrape.markdown).slice(0, 3000)}`);
        }
      } catch { /* scrape falhou */ }
    }

    try {
      const search = await (fc as any).search(`"${empresa}" novidades OR expansão OR lançamento OR contratação OR parceria`, { limit: 4, lang: "pt", country: "br" });
      if (search?.success && Array.isArray(search?.data) && search.data.length) {
        const noticias = search.data.map((r: any) => `- ${r.title || ""}: ${r.description || ""}`).join("\n");
        parts.push(`## Notícias recentes sobre ${empresa}\n${noticias}`);
      }
    } catch { /* busca falhou */ }

    try {
      const searchSeg = await (fc as any).search(`tendências ${segmento} Brasil 2025`, { limit: 3, lang: "pt", country: "br" });
      if (searchSeg?.success && Array.isArray(searchSeg?.data) && searchSeg.data.length) {
        const segNoticias = searchSeg.data.map((r: any) => `- ${r.title || ""}: ${r.description || ""}`).join("\n");
        parts.push(`## Movimentos recentes no setor: ${segmento}\n${segNoticias}`);
      }
    } catch { /* busca setor falhou */ }
  } catch { /* firecrawl não disponível */ }

  return parts.join("\n\n").slice(0, 6000);
}

// ─── Prompt ───────────────────────────────────────────────────────────────────

function buildPrompt(lead: any, dossie: string): string {
  const ap = AREA_PLAYBOOKS[lead.area] || AREA_PLAYBOOKS["Outro"];
  const sp = SEGMENT_PLAYBOOKS[lead.segmento] || SEGMENT_PLAYBOOKS["Outro"];

  const ganchoVariacoes = [
    `Use uma informação concreta do dossiê sobre o que a ${lead.empresa} faz ou como opera. Mostre que você pesquisou essa empresa específica.`,
    `Use um dado do dossiê sobre um movimento recente da ${lead.empresa} e conecte à rotina da área de ${lead.area}.`,
    `A partir do dossiê, identifique algo sobre o posicionamento da ${lead.empresa} relevante para quem cuida de ${lead.area}.`,
    `Use uma tendência do setor de ${lead.segmento} encontrada no dossiê e conecte ao contexto da ${lead.empresa}.`,
    `Descreva uma situação reconhecível para quem é ${lead.cargo} na ${lead.empresa}, ancorada em algo concreto do dossiê.`,
  ];
  const ganchoInstrucao = ganchoVariacoes[lead.id % ganchoVariacoes.length];

  return `Você é a Leila Resende, executiva de contas da Nexx Consulting. Escreva um e-mail de prospecção frio para ${lead.nome}, que é ${lead.cargo} na ${lead.empresa}.

=== OBJETIVO ===
Não é vender. É abrir uma conversa.
O destinatário precisa terminar de ler e pensar: "essa pessoa entende o meu mundo."
Se ele responder com uma pergunta, uma opinião ou até uma objeção, o e-mail funcionou.

=== VOZ E RITMO ===
Escreva como uma pessoa real falando com outra pessoa real.
Frases curtas. Algumas médias. Nunca longas demais.
Ritmo variado. Zero linguagem corporativa. Zero tom de newsletter.

=== REGRAS ===
1. NUNCA bajule: proibido "referência no setor", "trabalho impressionante", "parabéns pela trajetória".
2. NUNCA apresente a Nexx além de "Sou a Leila, da Nexx." — uma vez.
3. NUNCA sugira reunião, call, demo, agenda, café, Calendly, Meet, Zoom, Teams.
4. NUNCA use travessão (— ou –). Use vírgula, ponto ou frase nova.
5. NUNCA use: sinergia, disruptivo, alavancar, inovador, revolucionário, ecossistema, jornada, transformacional, mindset, solução, entregar valor, proposta de valor.
6. NUNCA assuma que a empresa usa SAP sem evidência no dossiê.
7. NUNCA abra com: "No cenário atual", "Nos dias de hoje", "Em um mundo onde", "Imagine que".
8. O gancho DEVE usar algo real do dossiê. Se vazio, use cargo e segmento para ser específico.

=== ESTRUTURA ===
Bloco 1: Saudação natural. "Olá ${lead.nome}," / "Oi ${lead.nome}," / "${lead.nome},"
Bloco 2: Apresentação. "Sou a Leila, da Nexx."
Bloco 3: GANCHO — ${ganchoInstrucao}. Máximo 2 a 3 frases. Específico para a ${lead.empresa}.
Bloco 4: PERSPECTIVA — Observação consultiva sobre ${lead.area}. Vocabulário real: ${ap.triggerLanguage.join(", ")}. Uma frase que o destinatário nunca ouviu de um vendedor, mas que faz sentido para quem vive aquela rotina.
Bloco 5: CTA — Pergunta genuína, sem pedir reunião. Ex: "Como vocês estão lidando com isso hoje?" / "Isso aparece aí também?"
Bloco 6: Assinatura. Leila Resende / Nexx Consulting.

Cada bloco separado por linha em branco. Total: 90 a 130 palavras.

=== DADOS ===
Empresa: ${lead.empresa} | Site: ${lead.site} | Segmento: ${lead.segmento} | Setor: ${lead.industria}
Nome: ${lead.nome} | Cargo: ${lead.cargo} | Área: ${lead.area}

=== PLAYBOOK DA ÁREA ===
Dores: ${ap.dailyPains.join("; ")}
Métricas: ${ap.metricsTheyWatch.join(", ")}
Linguagem: ${ap.triggerLanguage.join(", ")}
Ângulo Nexx: ${ap.nexxAngle}

=== PLAYBOOK DO SEGMENTO ===
Dores: ${sp.segmentPains.join("; ")}
Vocabulário: ${sp.segmentLanguage.join(", ")}
Ângulo Nexx: ${sp.nexxAngle}

=== DOSSIÊ ===
${dossie || "Sem informações. Use cargo e segmento para construir o gancho de forma específica."}

=== SAÍDA ===
Responda SOMENTE com JSON válido, sem markdown, sem texto antes ou depois:
{"subject":"assunto específico para o cargo e momento","body":"corpo com blocos separados por \\n\\n","research_signals":["sinal 1","sinal 2","sinal 3"],"objections":[{"barrier":"objeção 1","response":"resposta curta e consultiva"},{"barrier":"objeção 2","response":"resposta"},{"barrier":"objeção 3","response":"resposta"}]}`;
}

// ─── Handler ──────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, nome, cargo, empresa, site, segmento, industria, area } = body;

    if (!nome || !empresa || !area || !segmento) {
      return NextResponse.json({ error: "Campos obrigatórios ausentes." }, { status: 400 });
    }

    const dossie = await researchCompany(empresa, site || "", segmento);
    const prompt = buildPrompt({ id: id ?? 0, nome, cargo, empresa, site: site || "", segmento, industria: industria || segmento, area }, dossie);

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const raw = message.content.map((b: any) => ("text" in b ? b.text : "")).join("");
    const clean = raw.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch {
      return NextResponse.json({ error: "Formato inesperado da IA. Tente novamente." }, { status: 500 });
    }

    return NextResponse.json({
      subject: parsed.subject || "",
      body: parsed.body || "",
      research_signals: parsed.research_signals || [],
      objections: parsed.objections || [],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Erro interno." }, { status: 500 });
  }
}
