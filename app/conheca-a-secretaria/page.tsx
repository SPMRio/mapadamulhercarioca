import Carta from "./Carta";
import type { Metadata } from "next";
import styles from "./secretaria.module.css";
import PortalHero from "../PortalHero";

export const metadata: Metadata = {
  title: "Conheça a Secretaria | Mapa da Mulher Carioca",
  description: "Conheça a Secretaria de Políticas para Mulheres e Cuidados e a rede de equipamentos e serviços no município do Rio de Janeiro.",
};

const legenda = [
  {nome:"Casa da Mulher Carioca", cor:"#88358f", icone:"home"},
  {nome:"CEAM - Centro Especializado de Atendimento à Mulher", cor:"#f40142", icone:"volunteer_activism"},
  {nome:"Abrigo Sigiloso", cor:"#db8158", icone:"lock"},
  {nome:"NEAP - Núcleo Especializado de Atendimento Psicoterapêutico", cor:"#7ed957", icone:"psychiatry"},
  {nome:"NEAM - Núcleo Especializado de Atendimento à Mulher", cor:"#ef78ca", icone:"favorite"},
  {nome:"Programa Mulher Cidadã", cor:"#2cb0a2", icone:"woman"},
  {nome:"Programa Mulheres do Rio e Parceiros", cor:"#3d7492", icone:"handshake"},
];

type Equipamento = { nome: string; endereco: string; telefones?: string[] };
type Grupo = { titulo: string; cor: string; icone: string; descricao?: string; itens: Equipamento[]; programas?: boolean };

const gruposOriginais: Grupo[] = [
  {titulo:"Centros Especializados de Atendimento à Mulher (CEAMs)", cor:"#f40142", icone:"volunteer_activism",
    descricao:"Atendimento especializado com advogadas, psicólogas e assistentes sociais para mulheres em situação de violência.",
    itens:[
      {nome:"CEAM Chiquinha Gonzaga",endereco:"Rua Benedito Hipólito, 125 - Centro",telefones:["(21) 2517-2726","(21) 98555-2151"]},
      {nome:"CEAM Tia Gaúcha",endereco:"Avenida Isabel, 136 - Santa Cruz",telefones:["(21) 97092-8071"]},
    ]},
  {titulo:"Casas da Mulher Carioca e NEAMs",cor:"#88358f",icone:"home",itens:[
      {nome:"Casa da Mulher Carioca e NEAM Dinah Coutinho",endereco:"Rua Limites, 1260 - Realengo",telefones:["(21) 3464-1870"]},
      {nome:"Casa da Mulher e NEAM Tia Doca",endereco:"Rua Júlio Fragoso, 47 - Madureira",telefones:["(21) 2452-2217","(21) 3796-0228"]},
      {nome:"Casa da Mulher e NEAM Elza Soares",endereco:"Rua Marechal Falcão da Frota, s/n - Padre Miguel",telefones:["(21) 3900-3749"]},
      {nome:"Casa da Mulher Carioca e NEAM - Polo Campo Grande",endereco:"Rua Mário Barbosa, 137 - Campo Grande",telefones:["(21) 96814-8886","(21) 99022-6944"]},
      {nome:"Casa da Mulher Carioca e NEAM - Polo Coelho Neto",endereco:"Avenida Pastor Martin Luther King Jr, 10.055 - Coelho Neto",telefones:["(21) 96815-1042","(21) 3269-2595"]},
    ]},
  {titulo:"Casas e Salas da Mulher Cidadã",cor:"#2cb0a2",icone:"woman",itens:[
      {nome:"Sala da Mulher Cidadã - Gouveia",endereco:"Estrada do Gouveia, 2 - Paciência",telefones:["(21) 96701-7976"]},
      {nome:"Sala da Mulher Cidadã - Cosmos",endereco:"Clínica da Família Valdecir Salustino Cardozo - Praça Manuel Mariz, s/n - Cosmos",telefones:["(21) 99510-5216"]},
      {nome:"Casa da Mulher Cidadã - Paciência",endereco:"Estrada Santa Eugênia, 653 - Paciência",telefones:["(21) 99943-4542"]},
      {nome:"Casa da Mulher Cidadã - Sepetiba",endereco:"Estrada Santo Antônio 85/836 - Sepetiba",telefones:["(21) 97120-4029"]},
      {nome:"Casa da Mulher Cidadã - Santa Cruz",endereco:"Avenida Isabel, 136 - Santa Cruz",telefones:["(21) 96750-7285"]},
      {nome:"Sala da Mulher Cidadã - Conjunto Campinho",endereco:"Clínica da Família Lecy Ranquine - Estrada do Campinho, s/n - Conjunto Campinho",telefones:["(21) 99867-1237"]},
      {nome:"Casa da Mulher Cidadã - Gamboa",endereco:"Rua Bento Ribeiro, 85 - Gamboa",telefones:["(21) 99606-7112"]},
      {nome:"Casa da Mulher Cidadã - Penha",endereco:"Avenida Vicente de Carvalho, 1129 - Vila da Penha",telefones:["(21) 97184-2635"]},
    ]},
  {titulo:"Núcleo Especializado de Atendimento Psicoterapêutico (NEAP)",cor:"#7ed957",icone:"psychiatry",
    descricao:"Atendimento psicoterapêutico para mulheres em situação de violência.",
    itens:[
      {nome:"NEAP - Centro",endereco:"Rua Benedito Hipólito, 125 - Centro"},
      {nome:"NEAP - Santa Cruz",endereco:"Rua Álvaro Alberto, 601 - Santa Cruz"},
    ]},
];

const [ceams, casasCompartilhadas, cidadas, neaps] = gruposOriginais;
const grupos: Grupo[] = [
  {...casasCompartilhadas, titulo:legenda[0].nome, descricao:"Casas da Mulher Carioca. As unidades abaixo compartilham endereço com os NEAMs.", itens:casasCompartilhadas.itens.map(item=>({...item,nome:item.nome.replace(/^Casa da Mulher(?: Carioca)? e NEAM/, "Casa da Mulher Carioca")}))},
  {...ceams, titulo:legenda[1].nome},
  {titulo:legenda[2].nome, cor:legenda[2].cor, icone:legenda[2].icone, descricao:"Abrigo sigiloso para mulheres em risco de morte. Local seguro e secreto para as mulheres e seus filhos. O acesso é realizado por meio dos serviços de enfrentamento à violência, com solicitação via CEAMs e NEAMs.", itens:[]},
  {...neaps, titulo:legenda[3].nome},
  {...casasCompartilhadas, titulo:legenda[4].nome, cor:legenda[4].cor, icone:legenda[4].icone, descricao:"Os NEAMs abaixo funcionam nos mesmos endereços das Casas da Mulher Carioca.", itens:casasCompartilhadas.itens.map(item=>({...item,nome:item.nome.replace(/^Casa da Mulher(?: Carioca)? e NEAM/, "NEAM")}))},
  {...cidadas, titulo:legenda[5].nome, descricao:"Casas e Salas da Mulher Cidadã nos territórios do Rio de Janeiro."},
  {titulo:legenda[6].nome, cor:legenda[6].cor, icone:legenda[6].icone, descricao:"Formações gratuitas para mulheres em áreas como tecnologia, indústria, culinária, idiomas e muito mais.", itens:[], programas:true},
];
const oportunidades = [
  {nome:"Programa Mulheres do Rio", icone:"school", descricao:"Formações gratuitas para mulheres em áreas como tecnologia, indústria, culinária, idiomas e muito mais."},
  {nome:"Rede Empreendedora", icone:"groups", descricao:"Formações gratuitas para fortalecer a mulher que já empreende ou deseja transformar suas habilidades em renda."},
];
const beneficios = [
  {nome:"Cartão Mulher Carioca", icone:"credit_card", descricao:"Auxílio financeiro para mulheres em situação de violência e órfãos do feminicídio, com solicitação via CEAMs e NEAMs."},
  {nome:"Cartão Move Mulher", icone:"directions_bus", descricao:"Auxílio financeiro para mulheres em situação de violência, com solicitação via CEAMs e NEAMs."},
  {nome:"Cartão Órfãos do Feminicídio", icone:"family_restroom", descricao:"Auxílio para crianças e adolescentes que perderam suas mães para a violência."},
];
function Programas({itens}: {itens: typeof oportunidades}) {
  return <div className={styles.programGrid}>{itens.map(item=><article key={item.nome} className={styles.programCard}><div className={styles.programIcon}><Icone nome={item.icone}/></div><div><h5>{item.nome}</h5><p>{item.descricao}</p></div></article>)}</div>;
}

function Icone({nome}: {nome:string}) {
  return <span className="material-symbols-rounded" aria-hidden="true">{nome}</span>;
}

// Símbolos vetoriais baseados nas ilustrações do mapa original e na legenda do Canva.
const simbolos: Record<string,string> = {
  "home": "M20,15.9L11.7,23.4L11.7,33.4L16.7,33.4L16.7,29.3L17.5,28.4L22.5,28.4L23.3,29.3L23.3,33.4L27.5,33.4L27.5,22.6L25.8,21.7ZM14.2,13.4L11.7,13.4L11.7,15.9L12.5,15.9L14.2,14.2ZM30.8,22.6L30.8,21.7L20,11.7L16.7,15L15.8,15L9.2,21.7L8.3,21.7L9.2,22.6L11.7,20.1L12.5,20.1L19.2,13.4L20,13.4L21.7,15L22.5,15L29.2,21.7Z",
  "lock": "M18.4,21.4L20.8,21.4L22.4,23.1L22.4,24.7L20,28L18.4,28L16.8,24.7L16.8,23.1ZM15.2,13.2L17.6,10.7L20,9.9L21.6,10.7L24,13.2L24,15.6L23.2,16.5L16,16.5L15.2,15.6ZM16.8,9.1L14.4,11.5L13.6,13.2L13.6,16.5L11.2,18.1L11.2,31.3L12.8,32.9L26.4,32.9L28,31.3L28,18.9L27.2,17.3L25.6,16.5L25.6,14L24.8,13.2L24.8,11.5L22.4,9.1Z",
  "psychiatry": "M30,25.5L23.3,32.1L23.3,35.4L28.3,30.5ZM10,25.5L10.8,29.6L16.7,35.4L16.7,32.1ZM12.5,12.4L12.5,21.4L13.3,23.1L19.2,28L19.2,36.2L20.8,36.2L20.8,28L26.7,23.1L26.7,21.4L27.5,20.6L27.5,12.4L25.8,12.4L22.5,14L20,16.5L19.2,16.5L17.5,14Z",
  "woman": "M11.2,23.9L11.2,26.4L10.4,27.2L10.4,31.3L9.6,32.1L12,32.1L12,30.5L12.8,29.6L12.8,26.4L13.6,25.5L15.2,26.4L15.2,30.5L14.4,32.1L25.6,32.1L24.8,31.3L24.8,27.2L24,26.4L24.8,25.5L25.6,25.5L27.2,27.2L27.2,30.5L28,32.1L30.4,32.1L29.6,31.3L28.8,23.9L26.4,21.4L12.8,21.4ZM15.2,14.8L16,14L16.8,14.8L16,15.6ZM19.2,14L20,13.2L22.4,13.2L23.2,14L22.4,14.8L20,14.8ZM16.8,13.2L17.6,12.4L18.4,13.2L17.6,14ZM16,11.5L16,14L14.4,15.6L14.4,17.3L16,16.5L18.4,18.9L21.6,18.9L24,16.5L24.8,18.1L25.6,17.3L24,14L24,12.4L23.2,10.7L19.2,10.7L18.4,9.9Z",
  "handshake": "M12.5,20.6L12.5,23.9L15,24.7L16.7,26.4L20.8,26.4L21.7,25.5L24.2,25.5L25.8,24.7L25,24.7L20,19.8L18.3,19.8L15,21.4ZM29.2,16.5L29.2,24.7L34.2,24.7L34.2,16.5ZM5,16.5L5,24.7L10,24.7L10,16.5ZM12.5,18.1L13.3,18.9L15.8,18.9L18.3,17.3L20,17.3L25,22.2L26.7,23.1L26.7,16.5L24.2,16.5L21.7,14.8L17.5,14.8L14.2,16.5Z",
  "volunteer_activism": "M20 21.5C18.4 20 12.8 16.6 12.8 13.1C12.8 8.9 17.8 8.2 20 11.8C22.2 8.2 27.2 8.9 27.2 13.1C27.2 16.6 21.6 20 20 21.5Z M17.8 34H12.8V30.2C12.8 28.9 12.2 27.5 11.3 26.2L7.3 20.5C6.8 19.7 6.6 18.9 6.6 18V12.9C6.6 11.7 7.4 10.9 8.5 10.9C9.5 10.9 10.2 11.7 10.2 12.9V17.9L12 20.6L11.3 18.5C10.9 17.4 11.3 16.5 12.2 16.1C13.1 15.8 13.9 16.2 14.4 17.2L17.1 22.7C17.9 24.3 18.3 26 18.3 27.8V33.5Q18.3 34 17.8 34Z M22.2 34H27.2V30.2C27.2 28.9 27.8 27.5 28.7 26.2L32.7 20.5C33.2 19.7 33.4 18.9 33.4 18V12.9C33.4 11.7 32.6 10.9 31.5 10.9C30.5 10.9 29.8 11.7 29.8 12.9V17.9L28 20.6L28.7 18.5C29.1 17.4 28.7 16.5 27.8 16.1C26.9 15.8 26.1 16.2 25.6 17.2L22.9 22.7C22.1 24.3 21.7 26 21.7 27.8V33.5Q21.7 34 22.2 34Z",
  "favorite": "M20 21.8C18 19.6 13.3 16.5 13.3 13.5C13.3 10.2 17.4 9.5 20 13C22.6 9.5 26.7 10.2 26.7 13.5C26.7 16.5 22 19.6 20 21.8ZM7.5 25H11L15 23H20.5Q23 23 23 25Q23 27 20.5 27H17.5V28.5H22L29 24.8Q31.4 23.7 32 25.5L24.2 32.4Q22.5 34 19 33.5L11 31H7.5Z"
};

function Marcador({cor,icone}: {cor:string;icone:string}) {
  return <span className={styles.pin} aria-hidden="true">
    <svg viewBox="0 0 40 56" width="40" height="56" focusable="false">
      <path d="M20 0C8.95 0 0 8.95 0 20C0 34 20 56 20 56S40 34 40 20C40 8.95 31.05 0 20 0Z" fill={cor}/>
      <path d={simbolos[icone]} fill="#ffffff" fillRule="evenodd"/>
    </svg>
  </span>;
}

export default function SecretariaPage() {
  return <main className={styles.page}>
    <PortalHero />
    <div className="portal-divider portal-divider-top" aria-hidden="true"/>
    <div className={styles.content}>
      <section className={styles.about} aria-labelledby="sobre-secretaria">
        <div className={styles.aboutLayout}>
          <div className={styles.aboutText}>
            <p className={styles.eyebrow}>SOBRE NÓS</p>
            <h2 id="sobre-secretaria">Conheça a<br />Secretaria</h2>
            <p>A <strong>Secretaria de Políticas para Mulheres e Cuidado (SPM-Rio)</strong> formula e coordena as políticas públicas para mulheres no Município do Rio de Janeiro. Atua em três frentes: enfrentamento às violências, promoção da autonomia econômica e política pública de cuidados.</p>
            <p>Criada em 2013, a Secretaria ampliou de forma expressiva sua presença no território desde 2021. Hoje, conta com 23 equipamentos, entre eles Casas da Mulher Carioca, Núcleos Especializados de Atendimento à Mulher, Salas da Mulher Cidadã, Núcleos de Atendimento Psicoterapêutico e Centros Especializados de Atendimento à Mulher. No mesmo período, implementou mais de 30 políticas públicas, como o Cartão Mulher Carioca, o Cartão Move Mulher e o Cartão Órfãos do Feminicídio. Em 2025, incorporou formalmente a agenda do cuidado, o que levou ao seu nome atual.<br/>A atuação da secretaria recebeu reconhecimento nacional e internacional e beneficiou mais de 1 milhão de mulheres nos últimos cinco anos.</p>
            <p>O Mapa da Mulher Carioca Digital faz parte dessa estratégia. Ele reúne dados sobre a vida das mulheres na cidade para dar transparência e orientar políticas públicas baseadas em evidências.</p>
          </div>
          <div className={styles.portraits}>
          <figure className={styles.secretaryPortrait}>
            <svg className={styles.portraitCutout} viewBox="0 0 1160 1408" width="1160" height="1408" role="img" aria-label="Eduardo Cavaliere">
              <defs>
                <filter id="contorno-retrato-prefeito" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
                  <feMorphology in="SourceAlpha" operator="dilate" radius="24" result="silhuetaBruta"/>
                  <feGaussianBlur in="silhuetaBruta" stdDeviation="9" result="silhuetaSuave"/>
                  <feComponentTransfer in="silhuetaSuave" result="silhueta"><feFuncA type="linear" slope="5" intercept="-2"/></feComponentTransfer>
                  <feFlood floodColor="#6d2dad" result="roxo"/>
                  <feComposite in="roxo" in2="silhueta" operator="in" result="contorno"/>
                  <feMerge><feMergeNode in="contorno"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              <defs>
                <clipPath id="recorte-prefeito">
                  <path d="M0 1102 Q48 1094 137 1054 L253 1005 Q300 981 326 936 L366 898 L370 780 L366 757 Q314 733 316 700 C290 622 292 518 342 532 L350 430 Q357 290 408 249 Q470 197 537 180 L659 147 Q767 126 815 198 Q882 221 891 277 Q950 343 935 464 L915 598 Q945 591 927 658 L910 768 Q915 789 892 806 Q884 902 796 993 L773 1033 L777 1067 C901 1116 1044 1111 1199 1229 V1600 H0Z"/>
                </clipPath>
              </defs>
              <g filter="url(#contorno-retrato-prefeito)">
                <g transform="translate(48 -100) scale(.887)" clipPath="url(#recorte-prefeito)">
                  <image href="/eduardo-cavaliere.webp" width="1199" height="1600"/>
                </g>
              </g>
            </svg>
            <figcaption>
              <strong>Eduardo Cavaliere</strong>
              <span>Prefeito do Rio de Janeiro</span>
            </figcaption>
            <button className={styles.letterButton} type="button" disabled>Leia a carta do Prefeito</button>
          </figure>
          <figure className={styles.secretaryPortrait}>
            <svg className={styles.portraitCutout} viewBox="0 0 1160 1408" width="1160" height="1408" role="img" aria-label="Mariana Xavier da Silva">
              <defs>
                <filter id="contorno-retrato-secretaria" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
                  <feMorphology in="SourceAlpha" operator="dilate" radius="24" result="silhuetaBruta"/>
                  <feGaussianBlur in="silhuetaBruta" stdDeviation="9" result="silhuetaSuave"/>
                  <feComponentTransfer in="silhuetaSuave" result="silhueta"><feFuncA type="linear" slope="5" intercept="-2"/></feComponentTransfer>
                  <feFlood floodColor="#6d2dad" result="roxo"/>
                  <feComposite in="roxo" in2="silhueta" operator="in" result="contorno"/>
                  <feMerge><feMergeNode in="contorno"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              <image href="/mariana-xavier-recorte.png" x="12" y="12" width="1136" height="1384" filter="url(#contorno-retrato-secretaria)"/>
            </svg>
            <figcaption>
              <strong>Mariana Xavier da Silva</strong>
              <span>Secretária da Mulher</span>
            </figcaption>
            <Carta/>
          </figure>
          </div>
        </div>
        <div className={styles.pillars}>
          {[["volunteer_activism","Proteção e direitos","Atendimento e acolhimento às mulheres."],["work","Autonomia econômica","Formação, trabalho e oportunidades."],["diversity_3","Igualdade e cuidados","Políticas públicas em diferentes territórios."]].map(([icone,titulo,descricao])=><article key={titulo}><Icone nome={icone}/><h3>{titulo}</h3><p>{descricao}</p></article>)}
        </div>
      </section>
      <section id="equipamentos" className={styles.equipment} aria-labelledby="titulo-equipamentos">
        <p className={styles.eyebrow}>A SECRETARIA NOS TERRITÓRIOS</p>
        <h2 id="titulo-equipamentos">Nossos equipamentos</h2>
        <p className={styles.lead}>Conheça a rede de atendimento, proteção e oportunidades para as mulheres cariocas.</p>
        <figure className={styles.mapCard}>
          <div className={styles.mapHeading}><h3>Rede de equipamentos em 2026</h3></div>
          <div className={styles.mapViewport}><img src="/mapa-equipamentos-2026.png" alt="Mapa do município do Rio de Janeiro com marcadores coloridos que representam os equipamentos da Secretaria. A legenda identifica os sete tipos de equipamento." width={2000} height={1414}/></div>
          <figcaption><h4>Legenda</h4><ul className={styles.legend}>{legenda.map((item,i)=><li key={item.nome}><a href={"#categoria-"+i}><Marcador cor={item.cor} icone={item.icone}/><span>{item.nome}</span></a></li>)}</ul></figcaption>
        </figure>
        <div className={styles.directory}>
          <h3>Equipamentos, endereços e contatos</h3>
          <p className={styles.directoryIntro}>Consulte as sete categorias representadas no mapa. Selecione uma categoria na legenda para ir diretamente aos seus serviços.</p>
          {grupos.map((grupo,i)=><section key={grupo.titulo} id={"categoria-"+i} className={styles.group} style={{borderTopColor:grupo.cor}}>
            <div className={styles.groupTitle}><Marcador cor={grupo.cor} icone={grupo.icone}/><div><h4>{grupo.titulo}</h4>{grupo.descricao&&<p>{grupo.descricao}</p>}</div></div>
            {grupo.itens.length>0&&<div className={styles.grid}>{grupo.itens.map(item=><article key={item.nome} className={styles.addressCard}>
              <h5>{item.nome}</h5>
              <p><Icone nome="location_on"/><span>{item.endereco}</span></p>
              {item.telefones&&<div className={styles.phones}><Icone nome="call"/><div>{item.telefones.map(t=><a key={t} href={"tel:+55"+t.replace(/\D/g,"")}>{t}</a>)}</div></div>}
            </article>)}</div>}
            {grupo.programas&&<><Programas itens={oportunidades}/><p className={styles.programNote}>Consulte os locais de formação, parceiros e informações de inscrição nos canais da Secretaria.</p></>}
          </section>)}
          <section className={styles.benefits} aria-labelledby="outros-beneficios">
            <h3 id="outros-beneficios">Outras políticas e benefícios</h3>
            <Programas itens={beneficios}/>
          </section>
        </div>
        <aside className={styles.help} aria-label="Canais de atendimento"><div><h3>Precisa de ajuda?</h3><p>Conheça os serviços e canais de atendimento da Secretaria.</p></div><div className={styles.helpActions}><a href="https://www.mulher.rio" target="_blank" rel="noopener noreferrer">mulher.rio <Icone nome="open_in_new"/></a><a href="https://wa.me/5521966593810" target="_blank" rel="noopener noreferrer"><Icone nome="chat"/> (21) 96659-3810</a></div></aside>
      </section>
    </div>
    <div className="portal-divider portal-divider-bottom" aria-hidden="true" />
    <footer id="sobre" className="portal-footer">
      <div style={{position:"relative",display:"block",width:"min(100%, 250px)",aspectRatio:"398 / 216",overflow:"hidden"}}>
          <img src="/titulo-mapa.png" alt="Mapa da Mulher Carioca" width={484} height={321} style={{position:"absolute",display:"block",width:"121.608%",height:"auto",maxWidth:"none",left:"-8.543%",top:"-23.611%"}} />
        </div>
      <p>
          <img src="/logo-prefeitura-mulheres.svg" alt="Prefeitura Rio — Políticas para Mulheres e Cuidados" width={240} height={60} style={{display:"block",maxWidth:"100%",height:"auto",marginBottom:10,filter:"brightness(0) invert(1)"}} />
          Uma iniciativa da Secretaria Especial de Políticas para Mulheres e Cuidados da Prefeitura do Rio.</p>
      <div className="footer-links">
        <a href="#inicio">Voltar ao topo ↑</a>
      </div>
    </footer>
  </main>;
}
