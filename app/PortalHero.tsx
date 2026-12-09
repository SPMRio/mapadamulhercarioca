function HeroButton({href, label, direction}: {href:string;label:string;direction:"down"|"right"|"left"}) {
  return (
    <a className="portal-hero-button" href={href}>
      <span>{label}</span>
      <span className="portal-hero-button-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={direction === "down" ? "m5 9 7 7 7-7" : direction === "left" ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} />
        </svg>
      </span>
    </a>
  );
}

export default function PortalHero({secretaria = false}: {secretaria?:boolean}) {
  return (
    <header className="intro portal-hero" id="inicio">
      <div className="intro-content">
        <a className="portal-brand" href={secretaria ? "/" : "#inicio"} aria-label="Mapa da Mulher Carioca - início">
          <img className="spm-official-logo" src="/logo-prefeitura-mulheres.svg" alt="Prefeitura Rio — Políticas para Mulheres e Cuidados" width={300} height={75} />
        </a>
        {secretaria ? (
          <h1 className="portal-title portal-title-secretaria" aria-label="Conheça a Secretaria">
            <span>CONHEÇA A</span>
            <span>SECRETARIA</span>
          </h1>
        ) : (
          <h1 className="portal-title" aria-label="Mapa da Mulher Carioca">
            <img className="portal-title-art" src="/titulo-mapa.png" alt="Mapa da Mulher Carioca" width={484} height={321} fetchPriority="high" loading="eager" />
          </h1>
        )}
        <p>{secretaria ? "Políticas públicas, cuidado, proteção e oportunidades para as mulheres da cidade do Rio de Janeiro." : "Indicadores e informações sobre as mulheres da cidade do Rio de Janeiro, reunidos para compreender desigualdades e fortalecer as políticas públicas."}</p>
        <div className="portal-hero-actions">
          {secretaria ? (
            <>
              <HeroButton href="#equipamentos" label="Nossos equipamentos" direction="down"/>
              <HeroButton href="/#dados" label="Explorar os dados" direction="left"/>
            </>
          ) : (
            <>
              <HeroButton href="#dados" label="Explorar os dados" direction="down"/>
              <HeroButton href="/conheca-a-secretaria" label="Conheça a Secretaria" direction="right"/>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
