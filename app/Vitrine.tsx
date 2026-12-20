import Link from "next/link";
import s from "./Vitrine.module.css";

const exemplos = [
  [
    "Clínicas",
    "Queria saber como funciona a primeira consulta.",
    "Claro! Você prefere atendimento pela manhã ou à tarde?",
    "Confirmar disponibilidade",
  ],
  [
    "Restaurantes",
    "Tem mesa para seis no sábado?",
    "Para qual horário? Vou encaminhar o pedido de reserva à equipe.",
    "Conferir mesas",
  ],
  [
    "Lojas",
    "Gostei do tênis branco. Tem no meu número?",
    "Qual é a sua numeração? Assim a equipe pode conferir o estoque.",
    "Verificar estoque",
  ],
  [
    "Salões",
    "Quanto custa fazer luzes?",
    "O valor varia com o comprimento. Seu cabelo é curto, médio ou longo?",
    "Enviar orçamento",
  ],
  [
    "Serviços",
    "Vocês fazem instalação em casa?",
    "Em qual bairro você precisa do serviço?",
    "Verificar cobertura",
  ],
];
const planos = [
  [
    "Essencial",
    "Para organizar o atendimento diário.",
    "R$ 350/mês",
    [
      "API oficial do WhatsApp (Meta)",
      "Conversas do WhatsApp",
      "Histórico por contato",
      "Funil de vendas e tarefas",
    ],
  ],
  [
    "Inteligente",
    "Para automatizar o primeiro contato e os retornos.",
    process.env.KTECH_INTELIGENTE,
    [
      "Tudo do Essencial",
      "Agente de IA para triagem",
      "Follow-up automático",
      "Transferência para a equipe",
    ],
  ],
  [
    "Personalizado",
    "Para operações com vários fluxos de atendimento.",
    process.env.KTECH_PERSONALIZADO,
    [
      "Tudo do Inteligente",
      "Desenho de fluxos por equipe",
      "Avaliação de integrações",
      "Implantação sob medida",
    ],
  ],
] as const;
const contato = (assunto: string) =>
  "https://wa.me/5599991124926?text=" + encodeURIComponent("Olá, KTech! " + assunto);
const demo = contato("Quero uma demonstração do CRM para WhatsApp.");
export default function Vitrine({ precos = false }: { precos?: boolean }) {
  return (
    <div className={s.site}>
      <header>
        <Link href="/" className={s.logo}>
          <svg width="32" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 40">
            <path
              fill="#720ce5"
              d="M2 0h13a1 1 0 0 1 1 1v15L30 1q1-1 3-1h15L30 19l18 21H31L16 23v16a1 1 0 0 1-1 1H2q-2 0-2-2V2q0-2 2-2"
            />
          </svg>{" "}
          KTech
        </Link>
        <nav>
          <Link href="/#recursos">Recursos</Link>
          <Link href="/#segmentos">Segmentos</Link>
          <Link href="/precos">Planos</Link>
        </nav>
        <Link href="/login">Entrar</Link>
        <a className={s.btn} href={demo}>
          Pedir demonstração ↗
        </a>
      </header>
      <main>
        {!precos && (
          <>
            <section className={s.hero}>
              <div>
                <small>CRM PARA WHATSAPP COM IA</small>
                <h1>
                  Responda na hora.
                  <br />
                  <em>Retome na hora certa.</em>
                </h1>
                <p>
                  Deixe a IA fazer as primeiras perguntas, organize as conversas da equipe e
                  programe o próximo contato com cada cliente.
                </p>
                <div className={s.actions}>
                  <a href={demo} className={s.btn}>
                    Quero uma demonstração ↗
                  </a>
                  <Link href="/precos">Ver planos →</Link>
                </div>
              </div>
              <div className={s.stage}>
                <article>
                  <div className={s.person}>
                    <b>ML</b>
                    <div>
                      Marina Lima<span>WhatsApp · Orçamento enviado</span>
                    </div>
                  </div>
                  <time>ONTEM</time>
                  <p>Gostei da proposta! Vou conversar com meu sócio.</p>
                  <time>HOJE · 10H00</time>
                  <p>
                    Oi, Marina! Ficou alguma dúvida sobre a proposta? Posso te ajudar com os
                    próximos passos.
                  </p>
                  <p>Vamos fechar! Como faço para começar?</p>
                  <div className={s.status}>
                    ✓　Follow-up enviado <strong>Respondido</strong>
                  </div>
                </article>
                <span>Exemplo de conversa</span>
              </div>
            </section>
            <section id="recursos">
              <small>COMO FUNCIONA</small>
              <h2>Da primeira mensagem ao fechamento</h2>
              <div className={s.grid}>
                {[
                  [
                    "Atenda com IA",
                    "Responda dúvidas frequentes e descubra o que o cliente procura antes de passar a conversa para alguém da equipe.",
                  ],
                  [
                    "Organize as oportunidades",
                    "Acompanhe cada negociação no funil. Veja quem pediu orçamento, quem aguarda resposta e quem está pronto para fechar.",
                  ],
                  [
                    "Programe o retorno",
                    "Defina quando retomar a conversa depois de uma proposta. O follow-up automático ajuda a equipe a acompanhar quem ainda não respondeu.",
                  ],
                ].map(([titulo, desc], i) => (
                  <article key={titulo}>
                    <small>0{i + 1}</small>
                    <h3>{titulo}</h3>
                    <p>{desc}</p>
                  </article>
                ))}
              </div>
            </section>
            <section id="segmentos">
              <small>SEU NEGÓCIO NO WHATSAPP</small>
              <h2>O que seus clientes perguntam?</h2>
              <p>
                Escolha um segmento para ver um exemplo. A conversa pode ser adaptada a outros
                negócios.
              </p>
              <div className={s.examples}>
                {exemplos.map(([nome, pergunta, resposta, tarefa], i) => (
                  <details key={nome} name="segmento" open={i === 0}>
                    <summary>{nome}</summary>
                    <div>
                      <b>Cliente</b>
                      <p>{pergunta}</p>
                      <b>Assistente de IA</b>
                      <p>{resposta}</p>
                      <strong>Próxima tarefa · {tarefa}</strong>
                    </div>
                  </details>
                ))}
              </div>
            </section>
          </>
        )}
        <section className={s.plans}>
          <small>PLANOS E PREÇOS</small>
          {precos ? <h1>Escolha seu plano</h1> : <h2>Qual plano combina com a sua equipe?</h2>}
          <p>
            Todos os planos incluem integração com a API oficial do WhatsApp (Cloud API da Meta). A
            ativação depende da configuração da conta empresarial e do número na Meta.
          </p>
          <div className={s.grid}>
            {planos.map(([nome, desc, valor, itens]) => (
              <article key={nome}>
                <h3>{nome}</h3>
                <p>{desc}</p>
                <strong>{valor || "Sob consulta"}</strong>
                <ul>
                  {itens.map((item) => (
                    <li key={item}>✓　{item}</li>
                  ))}
                </ul>
                <a
                  className={s.btn}
                  href={contato(
                    "Quero uma proposta para o plano " + nome + " do CRM para WhatsApp.",
                  )}
                >
                  {nome === "Essencial" ? "Contratar Essencial" : "Cotar " + nome} ↗
                </a>
              </article>
            ))}
          </div>
          <p>
            A mensalidade cobre o CRM. Tarifas da Meta por mensagens são cobradas à parte e variam
            conforme a categoria da mensagem entregue e o país do número de destino.{" "}
            <a href="https://developers.facebook.com/docs/whatsapp/pricing/">
              <u>Consultar tarifas da Meta ↗</u>
            </a>
          </p>
          {!precos && <Link href="/precos">Ver detalhes da contratação →</Link>}
        </section>
        <section className={s.faq}>
          <h2>Perguntas frequentes</h2>
          {[
            [
              "Como faço para contratar?",
              "Selecione um plano para abrir o WhatsApp da KTech. Informe quantas pessoas atendem, quantos números usam e o que deseja automatizar. A equipe combina com você o escopo, os valores e a implantação antes da contratação.",
            ],
            [
              "Quando posso retomar uma conversa no WhatsApp?",
              "Cada mensagem do cliente abre ou renova uma janela de 24 horas para respostas livres. Depois desse prazo, o retorno exige um modelo de mensagem aprovado pela Meta. Para iniciar contatos, obtenha a autorização do cliente e respeite os pedidos de cancelamento.",
            ],
            [
              "Como saber o custo total?",
              "Peça uma proposta com a mensalidade, os limites de uso e eventuais custos de implantação, mensagens e consumo de IA. Solicitar uma cotação não gera cobrança.",
            ],
            [
              "A equipe pode assumir a conversa?",
              "Sim. A IA pode fazer a triagem e encaminhar a conversa para uma pessoa, com o histórico do atendimento.",
            ],
            [
              "Meu segmento não aparece nos exemplos. Posso usar?",
              "Sim. Conte à KTech como seus clientes chegam pelo WhatsApp e quais etapas percorrem até a compra para avaliar a configuração ideal.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </main>
      <footer>
        <a href={demo}>Falar com a KTech ↗</a>
        <Link href="/legal/privacy">Privacidade</Link>
        <Link href="/legal/privacy#dados-do-google">Dados do Google</Link>
        <Link href="/legal/terms">Termos</Link>
      </footer>
    </div>
  );
}
