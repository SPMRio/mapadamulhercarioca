import type { Metadata } from "next";
import Link from "next/link";
import styles from "./secretaria.module.css";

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
  {nome:"Casa Mulher Cidadã", cor:"#2cb0a2", icone:"woman"},
  {nome:"Programa Mulheres do Rio e Parceiros", cor:"#3d7492", icone:"handshake"},
];

type Equipamento = { nome: string; endereco: string; telefones?: string[] };
type Grupo = { titulo: string; cor: string; icone: string; descricao?: string; itens: Equipamento[] };

const grupos: Grupo[] = [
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

function Icone({nome}: {nome:string}) {
  return <span className="material-symbols-rounded" aria-hidden="true">{nome}</span>;
}

function Marcador({cor,icone}: {cor:string;icone:string}) {
  return <span className={styles.pin} aria-hidden="true">
    <svg viewBox="0 0 40 52" width="40" height="52" focusable="false"><path d="M20 1C9.5 1 1 9.5 1 20c0 10 19 31 19 31s19-21 19-31C39 9.5 30.5 1 20 1Z" fill={cor}/></svg>
    <Icone nome={icone}/>
  </span>;
}

export default function SecretariaPage() {
  return <main className={styles.page}>
    <header className={styles.hero}>
      <div className={styles.heroInner}>
        <nav className={styles.nav} aria-label="Navegação principal">
          <Link href="/" aria-label="Mapa da Mulher Carioca - início"><img src="/logo-prefeitura-mulheres.svg" width={300} height={75} alt="Prefeitura Rio — Políticas para Mulheres e Cuidados" /></Link>
          <Link className={styles.back} href="/#dados"><Icone nome="arrow_back"/> Explorar os dados</Link>
        </nav>
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>MAPA DA MULHER CARIOCA</p>
          <h1>Conheça a <span>Secretaria</span></h1>
          <p>Políticas públicas, cuidado, proteção e oportunidades para as mulheres da cidade do Rio de Janeiro.</p>
          <a className={styles.primary} href="#equipamentos">Nossos equipamentos <Icone nome="arrow_downward"/></a>
        </div>
      </div>
    </header>
    <div className="portal-divider portal-divider-top" aria-hidden="true"/>
    <div className={styles.content}>
      <section className={styles.about} aria-labelledby="sobre-secretaria">
        <p className={styles.eyebrow}>SOBRE NÓS</p>
        <h2 id="sobre-secretaria">Uma cidade para todas as mulheres</h2>
        {/* Texto institucional provisório, sujeito à aprovação editorial. */}
        <p>A Secretaria de Políticas para Mulheres e Cuidados da Prefeitura do Rio de Janeiro atua para promover a igualdade de gênero, a autonomia das mulheres e o acesso a direitos em todos os territórios da cidade.</p>
        <p>Por meio de uma rede de equipamentos, serviços e programas, a Secretaria busca fortalecer o enfrentamento à violência, ampliar oportunidades de formação e trabalho e valorizar o cuidado como parte fundamental das políticas públicas. O Mapa da Mulher Carioca reúne informações que ajudam a compreender as desigualdades e a orientar ações para uma cidade mais justa, acolhedora e segura para todas.</p>
        <div className={styles.pillars}>
          {[["volunteer_activism","Proteção e direitos","Atendimento e acolhimento às mulheres."],["work","Autonomia econômica","Formação, trabalho e oportunidades."],["diversity_3","Igualdade e cuidados","Políticas públicas em diferentes territórios."]].map(([icone,titulo,descricao])=><article key={titulo}><Icone nome={icone}/><h3>{titulo}</h3><p>{descricao}</p></article>)}
        </div>
      </section>
      <section id="equipamentos" className={styles.equipment} aria-labelledby="titulo-equipamentos">
        <p className={styles.eyebrow}>A SECRETARIA NOS TERRITÓRIOS</p>
        <h2 id="titulo-equipamentos">Nossos equipamentos</h2>
        <p className={styles.lead}>Conheça a rede de atendimento, proteção e oportunidades para as mulheres cariocas.</p>
        <figure className={styles.mapCard}>
          <div className={styles.mapHeading}><h3>Rede de equipamentos em 2026</h3><a href="/mapa-equipamentos-2026.png" target="_blank" rel="noopener noreferrer"><Icone nome="open_in_full"/> Ampliar mapa</a></div>
          <div className={styles.mapViewport}><img src="/mapa-equipamentos-2026.png" alt="Mapa do município do Rio de Janeiro com marcadores coloridos que representam os equipamentos da Secretaria. A legenda identifica os sete tipos de equipamento." width={2000} height={1414}/></div>
          <figcaption><h4>Legenda</h4><ul className={styles.legend}>{legenda.map(item=><li key={item.nome}><Marcador cor={item.cor} icone={item.icone}/><span>{item.nome}</span></li>)}</ul></figcaption>
        </figure>
        <div className={styles.directory}>
          <h3>Endereços e contatos</h3>
          {grupos.map(grupo=><section key={grupo.titulo} className={styles.group}>
            <div className={styles.groupTitle}><Marcador cor={grupo.cor} icone={grupo.icone}/><div><h4>{grupo.titulo}</h4>{grupo.descricao&&<p>{grupo.descricao}</p>}</div></div>
            <div className={styles.grid}>{grupo.itens.map(item=><article key={item.nome} className={styles.addressCard}><h5>{item.nome}</h5><p><Icone nome="location_on"/><span>{item.endereco}</span></p>{item.telefones&&<div className={styles.phones}><Icone nome="call"/><div>{item.telefones.map(t=><a key={t} href={"tel:+55"+t.replace(/\D/g,"")}>{t}</a>)}</div></div>}</article>)}</div>
          </section>)}
          <section className={styles.group}><div className={styles.groupTitle}><Marcador cor="#db8158" icone="lock"/><div><h4>Abrigo Sigiloso para mulheres em risco de morte</h4><p>Local seguro e secreto para as mulheres e seus filhos. O acesso é realizado por meio dos serviços de enfrentamento à violência, com solicitação via CEAMs e NEAMs.</p></div></div></section>
          <p className={styles.source}>Fonte: material institucional Rio+ Seguro para Mulheres e legenda do mapa da Secretaria da Mulher em 2026.</p>
        </div>
        <aside className={styles.help} aria-label="Canais de atendimento"><div><h3>Precisa de ajuda?</h3><p>Conheça os serviços e canais de atendimento da Secretaria.</p></div><div className={styles.helpActions}><a href="https://www.mulher.rio" target="_blank" rel="noopener noreferrer">mulher.rio <Icone nome="open_in_new"/></a><a href="https://wa.me/5521966593810" target="_blank" rel="noopener noreferrer"><Icone nome="chat"/> (21) 96659-3810</a></div></aside>
      </section>
    </div>
    <footer className={styles.footer}><img src="/logo-prefeitura-mulheres.svg" alt="Prefeitura Rio — Políticas para Mulheres e Cuidados" width={300} height={75}/><Link href="/#dados">Voltar ao Mapa da Mulher Carioca <Icone nome="arrow_forward"/></Link></footer>
  </main>;
}
