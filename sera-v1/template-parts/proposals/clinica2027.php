<?php
/**
 * Proposal page: Projeto Clínica 2027 · identidade, site e Google (pt-BR). Rendered only with a valid session.
 *
 * Variables: $p, $url, $csrf, $accepted (WP_Post|null), $expired, $until, $flag, $asset, $logo, $photo.
 * The static preview (tools/proposal-preview/build.php clinica2027) renders this same file with stubs.
 *
 * @package Sera
 */

defined( 'ABSPATH' ) || exit;

$sera_t    = $p['terms'];
$sera_cur  = $sera_t['currency'];
$sera_m    = function ( $cents ) use ( $sera_cur ) {
	return sera_prop_money( $cents, $sera_cur );
};
$sera_pkgs = $sera_t['packages'];
$sera_due  = $sera_t['installmentDue'];
$sera_from = $sera_m( $sera_pkgs[0]['amountCents'] );
$sera_until = $until ? sera_prop_date_pt( $until ) : '';
$sera_done_pkg = $accepted ? sera_prop_package( $p, (string) get_post_meta( $accepted->ID, 'package', true ) ) : null;
$sera_recommended = 'completo';

$sera_faq = array(
	array( 'Por que fazer contrato?', 'Porque deixa tudo claro para os dois lados: o que entra, quanto custa, quando paga e o que acontece se algo mudar. Ninguém precisa lembrar de cabeça o que foi combinado.' ),
	array( 'Como funciona o desconto de indicação?', 'Vocês chegaram por indicação, e boa parte dos meus projetos chega assim. Por isso os preços desta proposta já têm ' . (int) $sera_t['discountPercent'] . '% a menos. O valor cheio aparece riscado em cada pacote.' ),
	array( 'Como funciona o pagamento?', 'Em três parcelas iguais, por Pix ou transferência: a primeira na assinatura do contrato, a segunda até o 5º dia útil de janeiro (8/1/2027) e a terceira até o 5º dia útil de fevereiro (5/2/2027). Nada é cobrado automaticamente.' ),
	array( 'Ainda não temos nome. Tudo bem?', 'Tudo bem. Nos pacotes Presença e Completo, a etapa de identidade começa por aí: uma conversa e uma lista curta de opções para vocês decidirem. A pesquisa e o registro da marca no INPI ficam com vocês, se quiserem fazer.' ),
	array( 'Podemos começar menor e crescer depois?', 'Podem. Quem começa no Essencial ou no Presença e quiser subir de pacote paga só a diferença entre os dois.' ),
	array( 'Quanto custa manter o site no ar?', 'O domínio .com.br custa cerca de R$ 40 por ano e fica no nome da clínica. Para hospedagem e cuidado depois da entrega, existe o plano mensal opcional de ' . esc_html( $sera_m( $sera_t['monthlyCents'] ) ) . ', sem fidelidade. Se preferirem, ajudo a contratar uma hospedagem direto.' ),
	array( 'Quem cuida das avaliações no Google?', 'As avaliações vêm de pacientes reais. No Completo, eu configuro o perfil, coloco as estrelas no site e deixo pronto um jeito simples de pedir a avaliação depois da consulta. Responder fica com a clínica; no plano mensal, eu acompanho e aviso.' ),
	array( 'Quantos ajustes estão incluídos?', 'Duas rodadas de ajustes em cada etapa, reunidas numa lista só. Uma rodada extra custa a partir de ' . esc_html( $sera_m( $sera_t['extraRoundFromCents'] ) ) . ', e eu confirmo o valor antes de começar.' ),
	array( 'E se a gente desistir no meio?', 'Se o projeto for cancelado depois da primeira parcela, devolvo metade dela. As parcelas seguintes não são cobradas.' ),
);
if ( $sera_until ) {
	$sera_faq[] = array( 'Até quando vale a proposta?', 'Por ' . (int) $p['validDays'] . ' dias, até ' . esc_html( $sera_until ) . '. Depois disso, preço e agenda podem mudar.' );
}

$sera_errors = array(
	'e-email'     => 'Digite um e-mail válido, como nome@clinica.com.br.',
	'e-name'      => 'Digite o nome completo de quem vai assinar.',
	'e-package'   => 'Escolha um dos três pacotes.',
	'e-confirm'   => 'Marque a confirmação para seguir.',
	'e-version'   => 'Esta proposta mudou. Recarregue a página para ver a versão atual.',
	'e-save'      => 'Sua escolha não foi salva. Tente de novo.',
	'e-busy'      => 'Muitas tentativas seguidas. Espere um pouco e tente de novo.',
	'e-expired'   => 'Esta proposta não está mais aberta. Me mande uma mensagem abaixo e eu preparo uma nova.',
	'e-q-email'   => 'Digite um e-mail válido para eu responder.',
	'e-q-message' => 'Escreva a mensagem antes de enviar.',
	'e-q-long'    => 'A mensagem pode ter até 4.000 caracteres.',
	'e-q-save'    => 'Sua mensagem não foi enviada. Tente de novo.',
);
$sera_err_a = ( isset( $sera_errors[ $flag ] ) && 0 !== strpos( $flag, 'e-q-' ) ) ? $sera_errors[ $flag ] : '';
$sera_err_q = ( isset( $sera_errors[ $flag ] ) && 0 === strpos( $flag, 'e-q-' ) ) ? $sera_errors[ $flag ] : '';

// Contract start estimate: the first Monday at least five business days after acceptance (or today).
$sera_kick_ts = $accepted ? strtotime( (string) get_post_meta( $accepted->ID, 'createdAtUtc', true ) ) : time();
for ( $sera_n = 0; $sera_n < 5; ) {
	$sera_kick_ts += DAY_IN_SECONDS;
	if ( (int) gmdate( 'N', $sera_kick_ts ) < 6 ) {
		++$sera_n;
	}
}
while ( 1 !== (int) gmdate( 'N', $sera_kick_ts ) ) {
	$sera_kick_ts += DAY_IN_SECONDS;
}
$sera_kick = sera_prop_date_pt( $sera_kick_ts, true );

// Deliverable icons (24px grid, 1.5 stroke). No lightning icon anywhere.
$sera_icons = array(
	'chat'    => '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
	'sitemap' => '<rect x="9" y="3" width="6" height="4" rx="1"/><rect x="3" y="16" width="5" height="4" rx="1"/><rect x="9.5" y="16" width="5" height="4" rx="1"/><rect x="16" y="16" width="5" height="4" rx="1"/><path d="M12 7v5M5.5 16v-4h13v4M12 12v4"/>',
	'insta'   => '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/>',
	'search'  => '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
	'name'    => '<path d="M4 18V6l8 12V6"/><path d="M15 18h5M17.5 6v12"/>',
	'swatch'  => '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M15.5 6.5a7 7 0 0 1 2.8 4"/>',
	'cards'   => '<rect x="3" y="6" width="13" height="9" rx="1.5"/><path d="M6 10h5M6 12.5h3"/><path d="M8 18h11a2 2 0 0 0 2-2V8"/>',
	'book'    => '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5v13"/>',
	'browser' => '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8h18"/><circle cx="6" cy="6" r=".5"/><path d="M7 12h6M7 15h10"/>',
	'pin'     => '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
	'star'    => '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
	'handoff' => '<path d="M3 8l7-4 7 4v8l-7 4-7-4z"/><path d="M3 8l7 4 7-4M10 12v8"/><path d="M17 15h4M19 13l2 2-2 2"/>',
);
$sera_tier = array(
	'all' => '',
	'pc'  => 'Presença e Completo',
	'c'   => 'Só no Completo',
);

$sera_stages = array(
	array(
		'n'     => '01',
		'id'    => 'assess',
		'days'  => 'Semana 1',
		'title' => 'Escuta e diagnóstico',
		'text'  => 'Entender a clínica antes de desenhar: quem atende, o que trata, como os pacientes chegam e o que procuram antes de marcar.',
		'how'   => 'Começo com uma conversa com vocês. Depois olho o que já existe: a busca no Google, o perfil no Instagram, os materiais impressos e a forma como cada profissional se apresenta. Com isso monto o mapa do site, página por página, e a lista do que vou precisar de vocês: fotos, currículos, especialidades e convênios.',
		'gets'  => array( array( 'chat', 'Conversa de início com a equipe', 'all' ), array( 'sitemap', 'Mapa do site e lista de conteúdo', 'all' ), array( 'insta', 'Auditoria do Instagram, com plano de ajustes', 'c' ), array( 'search', 'Raio-x da clínica na busca do Google', 'c' ) ),
		'check' => 'Vocês aprovam o mapa do site.',
	),
	array(
		'n'     => '02',
		'id'    => 'found',
		'days'  => 'Semanas 2 e 3',
		'title' => 'Identidade visual',
		'text'  => 'Dar um rosto à clínica: nome, logo, cores e letras que funcionam na fachada, no receituário e na tela do celular.',
		'how'   => 'Se o nome ainda não existir, começamos por ele, com uma lista curta de opções. Depois apresento duas direções de marca e refinamos a escolhida. A identidade sai pronta para usar: versões do logo, paleta, tipografia e as peças do dia a dia da clínica.',
		'gets'  => array( array( 'name', 'Apoio na escolha do nome', 'pc' ), array( 'swatch', 'Logo, paleta e tipografia', 'pc' ), array( 'cards', 'Placa, cartão, receituário e avatar', 'pc' ), array( 'book', 'Guia rápido de uso da marca', 'pc' ) ),
		'check' => 'Vocês escolhem a direção da marca.',
	),
	array(
		'n'     => '03',
		'id'    => 'refine',
		'days'  => 'Semanas 4 a 6',
		'title' => 'Site e Google',
		'text'  => 'Colocar tudo no ar: o site no modelo da Sadalla, o perfil no Google e as estrelas aparecendo onde o paciente decide.',
		'how'   => 'O site é feito em WordPress, rápido no celular e fácil de atualizar: início, quem somos, especialidades, equipe e contato com mapa e WhatsApp. Os textos seguem as regras de publicidade médica do CFM. No Completo, configuro o Google Meu Negócio, levo as avaliações para o site e deixo pronto o pedido de avaliação para depois da consulta.',
		'gets'  => array( array( 'browser', 'Site completo e responsivo', 'all' ), array( 'pin', 'Contato com mapa, WhatsApp e horários', 'all' ), array( 'star', 'Perfil no Google e estrelas no site', 'c' ), array( 'handoff', 'Publicação e conversa de treinamento', 'all' ) ),
		'check' => 'Site no ar, com uma conversa de entrega.',
	),
);
$sera_pkg_items = array(
	'essencial' => array( 'Site completo no modelo da Sadalla', 'Quem somos, especialidades, equipe e contato', 'Mapa, WhatsApp e horários', 'Publicação e treinamento' ),
	'presenca'  => array( 'Tudo do Essencial', 'Apoio na escolha do nome', 'Logo, paleta e tipografia', 'Placa, cartão, receituário e avatar' ),
	'completo'  => array( 'Tudo do Presença', 'Perfil no Google Meu Negócio', 'Estrelas do Google no site', 'Auditoria do Instagram' ),
);
$sera_pkg_for = array(
	'essencial' => 'Para quem já tem nome e logo.',
	'presenca'  => 'Para quem precisa de marca e site.',
	'completo'  => 'Para ser encontrada e escolhida.',
);
$sera_styles = array( 'assets/css/mockups.css', 'assets/css/cases/ac.css', 'assets/css/proposal.css', 'assets/css/proposal-clinica.css' );
?><!doctype html>
<html lang="pt-BR" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
<meta name="referrer" content="no-referrer">
<title>Identidade, site e Google · Proposta para o <?php echo esc_html( $p['client'] ); ?></title>
<link rel="icon" href="<?php echo esc_url( get_template_directory_uri() . '/assets/img/favicon.svg' ); ?>" type="image/svg+xml">
<?php foreach ( $sera_styles as $sera_css ) : ?>
<link rel="stylesheet" href="<?php echo esc_url( $asset( $sera_css ) ); ?>">
<?php endforeach; ?>
<script src="<?php echo esc_url( $asset( 'assets/js/proposal.js' ) ); ?>" defer></script>
<script src="<?php echo esc_url( $asset( 'assets/js/lib/three.min.js' ) ); ?>" defer></script>
<script src="<?php echo esc_url( $asset( 'assets/js/proposal-clinic.js' ) ); ?>" defer></script>
</head>
<body class="prop prop-clinica">
<a class="p-skip" href="#content">Pular para o conteúdo</a>

<header class="p-bar" data-prop-bar>
	<div class="p-wrap p-bar-row">
		<span class="p-bar-brand"><span class="p-bar-logo" aria-hidden="true"><?php echo $logo; // phpcs:ignore WordPress.Security.EscapeOutput ?></span><span class="p-bar-for">Proposta para o <?php echo esc_html( $p['client'] ); ?></span></span>
		<nav class="p-bar-nav" aria-label="Seções da proposta">
			<a href="#approach">Etapas</a>
			<a href="#marca">Marca</a>
			<a href="#rotina">Rotina</a>
			<a href="#pacotes">Pacotes</a>
			<a href="#escopo">Escopo</a>
			<a href="#trabalho">Trabalho</a>
			<a href="#faq">Dúvidas</a>
		</nav>
		<a class="p-btn p-btn-ink p-btn-sm p-bar-cta" href="#accept"><?php echo $accepted ? 'Escolha registrada' : 'Escolher pacote'; ?></a>
	</div>
</header>

<main id="content">

	<section class="p-hero" aria-labelledby="hero-title">
		<div class="p-wrap">
			<p class="p-kicker">Proposta privada, preparada para o <?php echo esc_html( $p['client'] ); ?></p>
			<h1 class="p-hero-title" id="hero-title">Uma clínica fácil de achar e de confiar.</h1>
			<div class="p-hero-cols">
				<p class="p-lede">Identidade visual, site e Google num projeto só. Preço fechado, contrato assinado e três tamanhos para escolher.</p>
				<p class="p-hero-body">Para clínicas que cresceram pela indicação dos pacientes e querem ser encontradas também por quem ainda não as conhece.</p>
			</div>
			<dl class="p-facts">
				<div><dt>Formato</dt><dd>Três pacotes</dd></div>
				<div><dt>Prazo</dt><dd>3 a 6 semanas</dd></div>
				<div><dt>A partir de</dt><dd><?php echo esc_html( $sera_from ); ?></dd></div>
			</dl>
		</div>
	</section>

	<section class="p-note" aria-label="Um recado para vocês">
		<div class="p-wrap p-note-grid">
			<figure class="p-note-who">
				<img src="<?php echo esc_url( $photo ); ?>" alt="" width="96" height="96" loading="lazy" decoding="async">
				<figcaption><strong>Matheus Serafim</strong><span>Staff Product Designer</span></figcaption>
			</figure>
			<div class="p-note-body" data-focus>
				<p class="p-note-hi">Olá,</p>
				<p>Vocês cuidam de pacientes há anos, e muita gente chega à clínica por indicação. Isso diz muito sobre o trabalho de vocês. Hoje, quem ouve essa indicação procura a clínica no Google e no Instagram antes de marcar, e encontra pouco.</p>
				<p>A proposta é resolver isso de uma vez, sem complicar: uma marca com cara de clínica séria, um site no mesmo modelo do que fiz para a Clínica Andrade &amp; Sadalla e um perfil no Google com as avaliações aparecendo no site.</p>
				<p>Sei que preço assusta. Por isso dividi o projeto em três pacotes, com preço fechado, três parcelas, contrato e o desconto de indicação já aplicado. Vocês escolhem até onde ir agora e podem subir depois.</p>
				<p class="p-note-sign">Matheus</p>
			</div>
		</div>
	</section>

	<section class="p-sec p-approach" id="approach" aria-labelledby="approach-title">
		<div class="p-wrap">
			<header class="p-head">
				<h2 class="p-h2" id="approach-title">Três etapas. Uma clínica pronta para ser encontrada.</h2>
				<p class="p-head-text">Este é o caminho do pacote Completo, em seis semanas. O Presença pula o Google e o Instagram e fica em cinco. O Essencial pula a identidade e fica em três. Cada etapa termina com a aprovação de vocês.</p>
			</header>

			<figure class="p-ruler p-ruler-weeks" aria-labelledby="ruler-cap">
				<figcaption class="screen-reader-text" id="ruler-cap">Cronograma do pacote Completo em seis semanas: etapa 1 na semana 1, etapa 2 nas semanas 2 e 3, etapa 3 nas semanas 4 a 6, com uma atualização por semana.</figcaption>
				<ol class="p-ruler-days" aria-hidden="true">
					<?php for ( $sera_d = 1; $sera_d <= 6; $sera_d++ ) : ?>
						<li><span class="p-day-word">Semana </span><?php echo (int) $sera_d; ?></li>
					<?php endfor; ?>
				</ol>
				<div class="p-ruler-track" aria-hidden="true">
					<?php foreach ( $sera_stages as $sera_s ) : ?>
						<a class="p-ruler-stage p-ruler-<?php echo esc_attr( $sera_s['id'] ); ?>" href="#stage-<?php echo esc_attr( $sera_s['id'] ); ?>" tabindex="-1"><b><?php echo esc_html( $sera_s['n'] ); ?></b><span><?php echo esc_html( $sera_s['title'] ); ?></span></a>
					<?php endforeach; ?>
				</div>
				<div class="p-ruler-ticks" aria-hidden="true">
					<?php for ( $sera_d = 1; $sera_d <= 6; $sera_d++ ) : ?>
						<i<?php echo in_array( $sera_d, array( 1, 3, 6 ), true ) ? ' class="is-gate"' : ''; ?>></i>
					<?php endfor; ?>
				</div>
				<p class="p-ruler-key" aria-hidden="true"><span class="p-key-dot"></span>Atualização da semana <span class="p-key-dot is-gate"></span>Aprovação de etapa</p>
			</figure>

			<div class="p-build" data-build-scroll>
				<figure class="p-bld" data-building aria-label="Ilustração: a fachada de uma clínica sem placa é medida, ganha logo, cores e toldo, e termina aberta, com um pino de mapa e cinco estrelas, conforme você rola pelas três etapas.">
					<div class="p-bld-stage">
						<svg class="p-bld-lines" aria-hidden="true" focusable="false">
							<line data-line="assess"></line><line data-line="found"></line><line data-line="refine"></line>
							<circle data-dot="assess" r="3"></circle><circle data-dot="found" r="3"></circle><circle data-dot="refine" r="3"></circle>
						</svg>
						<span class="p-bld-tag" data-tag="assess"><i aria-hidden="true">01</i>Diagnóstico</span>
						<span class="p-bld-tag is-found" data-tag="found"><i aria-hidden="true">02</i>Identidade</span>
						<span class="p-bld-tag is-right" data-tag="refine"><i aria-hidden="true">03</i>Site e Google</span>
					</div>
				</figure>
			<ol class="p-stages">
				<?php foreach ( $sera_stages as $sera_s ) : ?>
					<li class="p-stage p-stage-<?php echo esc_attr( $sera_s['id'] ); ?>" id="stage-<?php echo esc_attr( $sera_s['id'] ); ?>" data-stage="<?php echo esc_attr( $sera_s['id'] ); ?>">
						<div class="p-stage-side">
							<span class="p-stage-n" aria-hidden="true"><?php echo esc_html( $sera_s['n'] ); ?></span>
							<span class="p-stage-days"><?php echo esc_html( $sera_s['days'] ); ?></span>
						</div>
						<div class="p-stage-main">
							<h3 class="p-h3"><span class="screen-reader-text">Etapa <?php echo esc_html( ltrim( $sera_s['n'], '0' ) ); ?>: </span><?php echo esc_html( $sera_s['title'] ); ?></h3>
							<p class="p-stage-text"><?php echo esc_html( $sera_s['text'] ); ?></p>
							<p class="p-stage-how"><?php echo esc_html( $sera_s['how'] ); ?></p>
						</div>
						<div class="p-stage-gets">
							<h4 class="p-label">Entregas</h4>
							<ul>
								<?php foreach ( $sera_s['gets'] as $sera_g ) : ?>
									<li><span class="p-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><?php echo $sera_icons[ $sera_g[0] ]; // phpcs:ignore WordPress.Security.EscapeOutput -- fixed SVG paths. ?></svg></span><span><?php echo esc_html( $sera_g[1] ); ?><?php if ( $sera_tier[ $sera_g[2] ] ) : ?> <em class="p-tier"><?php echo esc_html( $sera_tier[ $sera_g[2] ] ); ?></em><?php endif; ?></span></li>
								<?php endforeach; ?>
							</ul>
							<p class="p-stage-check"><span class="p-label">Aprovação</span> <?php echo esc_html( $sera_s['check'] ); ?></p>
						</div>
					</li>
				<?php endforeach; ?>
			</ol>
			</div>
		</div>
	</section>

	<section class="p-sec p-found" id="marca" aria-labelledby="found-title">
		<div class="p-wrap p-found-grid">
			<div class="p-found-copy">
				<h2 class="p-h2" id="found-title">Uma marca só, em todo lugar onde o paciente procura.</h2>
				<p>O paciente conhece a clínica em pedaços: o perfil no Google, uma foto no Instagram, o site, a placa na porta, o receituário. Quando tudo tem o mesmo nome, as mesmas cores e o mesmo jeito de falar, a clínica parece o que é: um lugar cuidadoso.</p>
				<p>Por isso a identidade sai com regras simples de uso, e o site, o Google e o Instagram leem dessas regras.</p>
				<p class="p-fine">Experimente trocar a direção ao lado. Na proposta de marca, vocês recebem duas direções de verdade, com o nome da clínica.</p>
			</div>
			<figure class="p-demo p-demo-clin" data-prop-demo>
				<div class="p-demo-controls" role="group" aria-label="Trocar a direção de marca">
					<span class="p-label" id="demo-label">Trocar a direção</span>
					<div class="p-demo-swatches">
						<button type="button" class="p-sw is-on" data-theme="a" aria-pressed="true"><i></i><span>Direção A</span></button>
						<button type="button" class="p-sw" data-theme="b" aria-pressed="false"><i></i><span>Direção B</span></button>
						<button type="button" class="p-sw" data-theme="c" aria-pressed="false"><i></i><span>Direção C</span></button>
					</div>
				</div>
				<div class="p-demo-screens" data-demo-theme="a" aria-hidden="true">
					<div class="p-demo-screen c-site">
						<span class="c-bar"><span class="c-mark"></span><span class="c-nav"></span></span>
						<span class="c-h"></span><span class="c-h c-short"></span>
						<span class="d-l"></span><span class="d-l d-short"></span>
						<span class="c-btn"></span>
						<span class="c-photo"></span>
					</div>
					<div class="p-demo-screen c-google">
						<span class="c-map"><span class="c-pin"></span></span>
						<span class="c-row"><span class="c-mark"></span><span class="c-name"></span></span>
						<span class="c-stars"><i></i><i></i><i></i><i></i><i></i></span>
						<span class="d-l"></span><span class="d-l d-short"></span>
						<span class="c-acts"><span></span><span></span><span></span></span>
					</div>
					<div class="p-demo-screen c-insta">
						<span class="c-row"><span class="c-mark c-mark-lg"></span><span class="c-name"></span></span>
						<span class="d-l d-short"></span>
						<span class="c-grid"><i></i><i></i><i></i><i></i><i></i><i></i></span>
					</div>
				</div>
				<figcaption class="p-demo-cap">Ilustração, não é a marca da clínica. Site, Google e Instagram mudam juntos quando a direção muda.</figcaption>
			</figure>
		</div>
	</section>

	<section class="p-sec p-collab" id="rotina" aria-labelledby="collab-title">
		<div class="p-wrap p-collab-grid">
			<div>
				<h2 class="p-h2" id="collab-title">Seis semanas, tudo combinado por escrito.</h2>
				<p>Uma mensagem por semana, no WhatsApp ou por e-mail, com o que avançou e o que preciso de vocês. Conversas por vídeo quando ajudam a decidir. O contrato diz o que entra, quanto custa e quando paga, e a gente segue o que está nele.</p>
			</div>
			<div class="p-daily">
				<h3 class="p-label">Toda semana, uma mensagem curta com</h3>
				<ul class="p-daily-list">
					<li><strong>Avanço</strong><span>O que andou, com prévia quando houver algo para ver.</span></li>
					<li><strong>Decisões</strong><span>O que preciso que vocês escolham, e até quando.</span></li>
					<li><strong>Próximo passo</strong><span>O que vem na semana seguinte.</span></li>
					<li><strong>Pendências</strong><span>Fotos, textos ou acessos que estão segurando algo.</span></li>
				</ul>
				<p class="p-fine">Se um conteúdo atrasar, o prazo anda junto. Eu aviso antes de mudar qualquer data.</p>
			</div>
		</div>
	</section>

	<section class="p-sec p-invest p-pkgs" id="pacotes" aria-labelledby="invest-title" data-dark>
		<div class="p-wrap">
			<div class="p-pkgs-head">
				<div>
					<h2 class="p-label p-label-lt" id="invest-title">Investimento</h2>
					<p class="p-invest-offer">Três pacotes, preço fechado.</p>
				</div>
				<ul class="p-invest-meta">
					<li><?php echo (int) $sera_t['discountPercent']; ?>% de indicação já aplicado</li>
					<li>Três parcelas sem juros</li>
					<li>Contrato assinado</li>
				</ul>
			</div>
			<ul class="p-pkg-list">
				<?php foreach ( $sera_pkgs as $sera_k ) : ?>
					<?php $sera_rec = $sera_recommended === $sera_k['id']; ?>
					<li class="p-pkg<?php echo $sera_rec ? ' is-rec' : ''; ?>">
						<div class="p-pkg-top">
							<h3 class="p-pkg-name"><?php echo esc_html( $sera_k['name'] ); ?></h3>
							<?php if ( $sera_rec ) : ?><span class="p-pkg-badge">O que eu recomendo</span><?php endif; ?>
						</div>
						<p class="p-pkg-for"><span class="p-pkg-weeks"><?php echo (int) $sera_k['weeks']; ?> semanas</span><?php echo esc_html( $sera_pkg_for[ $sera_k['id'] ] ); ?></p>
						<p class="p-pkg-list-price"><span class="screen-reader-text">Valor cheio: </span><s><?php echo esc_html( $sera_m( $sera_k['listCents'] ) ); ?></s></p>
						<p class="p-price p-pkg-price" data-price><span class="p-price-num" role="img" aria-label="<?php echo esc_attr( $sera_m( $sera_k['amountCents'] ) ); ?> com desconto de indicação"><?php
						foreach ( preg_split( '//u', $sera_m( $sera_k['amountCents'] ), -1, PREG_SPLIT_NO_EMPTY ) as $sera_ci => $sera_ch ) {
							printf( '<span class="p-dig" aria-hidden="true" style="--i:%d">%s</span>', (int) $sera_ci, ' ' === $sera_ch ? '&nbsp;' : esc_html( $sera_ch ) );
						}
						?></span></p>
						<p class="p-pkg-inst">ou 3x de <strong><?php echo esc_html( $sera_m( $sera_k['installments'][0] ) ); ?></strong></p>
						<ul class="p-pkg-items">
							<?php foreach ( $sera_pkg_items[ $sera_k['id'] ] as $sera_it ) : ?>
								<li><?php echo esc_html( $sera_it ); ?></li>
							<?php endforeach; ?>
						</ul>
						<a class="p-btn <?php echo $sera_rec ? 'p-btn-light' : 'p-btn-ghost'; ?> p-pkg-cta" href="#accept" data-pick="<?php echo esc_attr( $sera_k['id'] ); ?>">Escolher o <?php echo esc_html( $sera_k['name'] ); ?></a>
					</li>
				<?php endforeach; ?>
			</ul>
			<div class="p-pkg-foot">
				<div class="p-plan">
					<h3 class="p-label p-label-lt">Como as parcelas caem</h3>
					<ol class="p-plan-steps">
						<?php foreach ( $sera_due as $sera_i => $sera_when ) : ?>
							<li><span class="p-plan-n"><?php echo (int) $sera_i + 1; ?>ª</span><span><?php echo esc_html( $sera_when ); ?></span></li>
						<?php endforeach; ?>
					</ol>
				</div>
				<div class="p-monthly">
					<h3 class="p-label p-label-lt">Opcional, depois da entrega</h3>
					<p class="p-monthly-price"><?php echo esc_html( $sera_m( $sera_t['monthlyCents'] ) ); ?><span>/mês</span></p>
					<p class="p-monthly-text">Hospedagem, atualizações e backup, pequenos ajustes de texto e foto e acompanhamento das avaliações do Google. Sem fidelidade.</p>
				</div>
			</div>
			<?php if ( $sera_until ) : ?>
				<p class="p-invest-valid">Válida por <?php echo (int) $p['validDays']; ?> dias, até <?php echo esc_html( $sera_until ); ?>.</p>
			<?php endif; ?>
			<p class="p-invest-note">Pedidos fora do pacote escolhido são opcionais e custam <?php echo esc_html( $sera_m( $sera_t['additionalHourlyRateCents'] ) ); ?>/hora, sempre com aprovação antes.</p>
		</div>
	</section>

	<section class="p-sec p-scope" id="escopo" aria-labelledby="scope-title">
		<div class="p-wrap">
			<header class="p-head">
				<h2 class="p-h2" id="scope-title">O que entra, e o que fica fora</h2>
				<p class="p-head-text">O escopo de cada pacote vai para o contrato com estas mesmas palavras.</p>
			</header>
			<div class="p-scope-grid">
				<div class="p-scope-col">
					<h3 class="p-h4">Em todos os pacotes</h3>
					<ul class="p-list p-list-yes">
						<li>Site responsivo em WordPress, no modelo da Sadalla: início, quem somos, especialidades, equipe e contato</li>
						<li>Contato com mapa, WhatsApp, telefone e horários</li>
						<li>Textos organizados com vocês, dentro das regras de publicidade médica do CFM</li>
						<li>Publicação, domínio configurado e uma conversa de treinamento</li>
					</ul>
				</div>
				<div class="p-scope-col">
					<h3 class="p-h4">Fora deste projeto</h3>
					<ul class="p-list p-list-no">
						<li>Pesquisa e registro da marca no INPI</li>
						<li>Sessão de fotos da equipe e do espaço</li>
						<li>Anúncios pagos e gestão diária do Instagram</li>
						<li>Sistema próprio de agendamento (o site leva ao WhatsApp ou à agenda que vocês já usam)</li>
					</ul>
				</div>
				<div class="p-scope-col">
					<h3 class="p-h4">Bom saber</h3>
					<ul class="p-list">
						<li>Avaliações no Google vêm de pacientes reais. Eu não compro nem escrevo avaliações.</li>
						<li>O prazo começa com o contrato assinado, a primeira parcela paga e o conteúdo em mãos.</li>
						<li>Domínio e hospedagem ficam no nome da clínica.</li>
					</ul>
				</div>
			</div>
		</div>
	</section>

	<section class="p-sec p-proof" id="trabalho" aria-labelledby="proof-title" data-dark>
		<div class="p-wrap p-proof-in">
			<header class="p-proof-head">
				<h2 class="p-h2 p-proof-title" id="proof-title">Um projeto igual, já no ar.</h2>
				<p class="p-proof-lede">Fiz o site da Clínica Andrade &amp; Sadalla, que serve de modelo para este. A estrutura é a mesma. A marca e a história vão ser as de vocês.</p>
			</header>
			<ul class="p-deck p-deck-clin" data-deck>
				<li class="p-card p-card-feature">
					<div class="p-card-cover sad-cover" aria-hidden="true" inert>
						<div class="sad-browser">
							<div class="sad-chrome"><i></i><i></i><i></i><span>clinicaandradeesadalla.com.br</span></div>
							<div class="sad-page">
								<div class="sad-head">
									<span class="sad-logo">Andrade <em>&amp;</em> Sadalla</span>
									<span class="sad-nav"><span>A Clínica</span><span>Especialidades</span><span>Equipe</span><span>Aconchego</span><span>Blog</span></span>
									<span class="sad-cta">Agendar consulta</span>
								</div>
								<div class="sad-hero">
									<p class="sad-h1">Medicina da mulher,<br>feita por inteiro<span>.</span></p>
									<p class="sad-desc">Da adolescência ao climatério, da prevenção ao tratamento oncológico, sempre com escuta, técnica e decisão tomada em conjunto.</p>
									<p class="sad-acts"><span class="sad-btn">Agendar consulta</span><span class="sad-link">Conheça a clínica</span></p>
								</div>
							</div>
						</div>
					</div>
					<div class="p-card-body">
						<p class="p-card-co">Clínica Andrade &amp; Sadalla</p>
						<h3 class="p-card-title"><a class="p-card-link" href="https://clinicaandradeesadalla.com.br/" target="_blank" rel="noopener noreferrer">Uma clínica médica contada com calma.<span class="screen-reader-text"> Abrir o site da Clínica Andrade &amp; Sadalla (nova aba)</span></a></h3>
						<p class="p-card-text">Especialidades, equipe, projeto social e presença na imprensa, num site em WordPress que a própria clínica atualiza.</p>
						<p class="p-card-read" aria-hidden="true">Ver o site no ar <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11L11 5M6 5h5v5"/></svg></p>
					</div>
				</li>
				<li class="p-card">
					<div class="p-card-cover" aria-hidden="true" inert><?php echo function_exists( 'sera_render_mockup' ) ? sera_render_mockup( 'acordo-certo' ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
					<div class="p-card-body">
						<p class="p-card-co">Acordo Certo</p>
						<h3 class="p-card-title"><a class="p-card-link" href="<?php echo esc_url( home_url( '/pt/acordo-certo-homepage/' ) ); ?>" target="_blank" rel="noopener noreferrer">Uma página inicial que passa confiança.<span class="screen-reader-text"> Ler o case da Acordo Certo (nova aba)</span></a></h3>
						<p class="p-card-text">O serviço é gratuito para quem tem dívidas, mas a página antiga não passava confiança. Liderei estratégia, pesquisa e direção.</p>
						<p class="p-card-read" aria-hidden="true">Ler o case <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11L11 5M6 5h5v5"/></svg></p>
					</div>
				</li>
			</ul>
		</div>
	</section>

	<section class="p-sec p-accept" id="accept" aria-labelledby="accept-title">
		<div class="p-wrap p-accept-grid">
			<div class="p-accept-copy">
				<h2 class="p-h2" id="accept-title">Vamos para o contrato?</h2>
				<p>Escolha o pacote e me diga quem assina. Eu preparo o contrato e mando em até dois dias úteis. Se preferirem conversar antes sobre escopo ou valores, também dá.</p>
				<h3 class="p-label">Depois da escolha</h3>
				<ol class="p-next">
					<li>Mando o contrato para vocês lerem e assinarem.</li>
					<li>Vocês pagam a primeira parcela.</li>
					<li>Marcamos a conversa de início e começamos.</li>
				</ol>
				<?php if ( $sera_until ) : ?>
					<p class="p-valid<?php echo $expired ? ' is-over' : ''; ?>"><?php echo $expired ? 'Esta proposta valia até ' . esc_html( $sera_until ) . '. Me mande uma mensagem e eu preparo uma nova.' : 'Esta proposta vale por ' . (int) $p['validDays'] . ' dias, até ' . esc_html( $sera_until ) . '. Depois disso, preço e agenda podem mudar.'; ?></p>
				<?php endif; ?>
				<p class="p-fine">Escolher aqui não cobra nada e não substitui o contrato. Só registra o pacote que vocês querem (versão <?php echo esc_html( $p['version'] ); ?> desta proposta).</p>
			</div>

			<div class="p-accept-side">
				<div class="p-flip<?php echo $accepted ? ' is-flipped is-static' : ''; ?>" data-flip>
					<div class="p-flip-inner" data-flip-inner>
					<div class="p-flip-front p-accept-box"<?php echo $accepted ? ' aria-hidden="true" inert' : ''; ?>>
				<?php if ( ! $accepted && ! $expired ) : ?>
						<form class="p-form" method="post" action="<?php echo esc_url( $url ); ?>#accept" data-prop-form="accept" novalidate>
							<input type="hidden" name="sera_action" value="accept">
							<input type="hidden" name="token" value="<?php echo esc_attr( $csrf ); ?>">
							<input type="hidden" name="version" value="<?php echo esc_attr( $p['version'] ); ?>">
							<p class="p-form-err" role="alert" data-err><?php echo esc_html( $sera_err_a ); ?></p>
							<fieldset class="p-pick"<?php echo 'e-package' === $flag ? ' aria-invalid="true"' : ''; ?>>
								<legend>Pacote</legend>
								<?php foreach ( $sera_pkgs as $sera_k ) : ?>
									<label class="p-pick-opt">
										<input type="radio" name="package" value="<?php echo esc_attr( $sera_k['id'] ); ?>" data-name="<?php echo esc_attr( $sera_k['name'] ); ?>" data-amount="<?php echo esc_attr( $sera_m( $sera_k['amountCents'] ) ); ?>" required>
										<span class="p-pick-name"><?php echo esc_html( $sera_k['name'] ); ?></span>
										<span class="p-pick-price"><?php echo esc_html( $sera_m( $sera_k['amountCents'] ) ); ?> <small>ou 3x de <?php echo esc_html( $sera_m( $sera_k['installments'][0] ) ); ?></small></span>
									</label>
								<?php endforeach; ?>
							</fieldset>
							<label class="p-check p-check-soft">
								<input name="monthly" type="checkbox" value="1">
								<span>Quero também o plano mensal (<?php echo esc_html( $sera_m( $sera_t['monthlyCents'] ) ); ?>/mês, começa depois da entrega)</span>
							</label>
							<div class="p-field">
								<label for="acc-name">Nome completo de quem assina</label>
								<input id="acc-name" name="name" type="text" autocomplete="name" maxlength="120" required value="<?php echo esc_attr( $p['contact']['name'] ); ?>"<?php echo 'e-name' === $flag ? ' aria-invalid="true"' : ''; ?>>
							</div>
							<div class="p-field">
								<label for="acc-email">E-mail para receber o contrato</label>
								<input id="acc-email" name="email" type="email" autocomplete="email" maxlength="190" required value="<?php echo esc_attr( $p['contact']['email'] ); ?>"<?php echo 'e-email' === $flag ? ' aria-invalid="true"' : ''; ?>>
							</div>
							<div class="p-check">
								<input id="acc-confirm" name="confirm" type="checkbox" value="1" required<?php echo 'e-confirm' === $flag ? ' aria-invalid="true"' : ''; ?>>
								<label for="acc-confirm">Quero seguir com o pacote escolhido, pelo valor e pelas parcelas desta proposta, e receber o contrato para assinar. Sei que nada é cobrado agora.</label>
							</div>
							<div class="p-actions">
								<button class="p-btn p-btn-ink p-btn-lg" type="submit"><span class="p-btn-label">Quero seguir com o contrato</span></button>
								<a class="p-btn p-btn-line p-btn-lg" href="#questions" data-open-questions aria-controls="questions">Tenho dúvidas</a>
							</div>
						</form>
						<?php endif; ?>
<?php if ( $expired && ! $accepted ) : ?>
						<p class="p-valid is-over">Esta proposta não está mais aberta. Me mande uma mensagem abaixo e eu preparo uma nova.</p>
<?php endif; ?>
					</div>
					<div class="p-flip-back" data-done tabindex="-1"<?php echo $accepted ? '' : ' aria-hidden="true"'; ?>>
						<div class="vip" data-vip>
							<span class="vip-shine" aria-hidden="true"></span><span class="vip-glare" aria-hidden="true"></span>
							<div class="vip-in">
								<div class="vip-row vip-top"><span class="vip-k">Clínica 2027 &times; Serafim</span>
									<svg class="vip-mark" viewBox="0 0 46 46" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M6 40h34M10 40V20l13-9 13 9v20"/><path d="M20 40v-9h6v9"/><path d="M23 17v8M19 21h8"/></svg></div>
								<div><span class="vip-line" aria-hidden="true"></span><p class="vip-nm" data-vip-name><?php echo esc_html( $accepted ? (string) get_post_meta( $accepted->ID, 'name', true ) : '' ); ?></p><p class="vip-k vip-sub">Pacote <span data-vip-pkg><?php echo esc_html( $sera_done_pkg ? $sera_done_pkg['name'] : '' ); ?></span> &middot; Contrato a caminho</p></div>
								<div class="vip-row"><span class="vip-k">Passe nº 001</span><span class="vip-kick"><span class="vip-k">Início previsto</span><span class="vip-k vip-date" data-vip-kick data-kick-days="5"><?php echo esc_html( $sera_kick ); ?></span></span></div>
							</div>
						</div>
						<div class="p-done-text">
							<p class="p-done-title" role="status"><span class="p-done-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span data-done-title><?php echo $accepted ? 'Obrigado. Sua escolha foi registrada.' : ''; ?></span></p>
							<p class="p-done-lede">Mando o contrato por e-mail em até dois dias úteis.</p>
							<dl class="p-done-meta">
								<div><dt>Registrado</dt><dd data-done-when><?php echo $accepted ? esc_html( sera_prop_date_pt( strtotime( (string) get_post_meta( $accepted->ID, 'createdAtUtc', true ) ), true ) ) : ''; ?></dd></div>
								<div><dt>Pacote</dt><dd data-done-pkg><?php echo esc_html( $sera_done_pkg ? $sera_done_pkg['name'] : '' ); ?></dd></div>
								<div><dt>Valor</dt><dd data-done-amount><?php echo esc_html( $sera_done_pkg ? $sera_m( $sera_done_pkg['amountCents'] ) : '' ); ?></dd></div>
							</dl>
						</div>
					</div>
				</div>
				</div>

				<?php if ( ! $accepted ) : ?>
				<div class="p-questions" id="questions" data-questions tabindex="-1">
					<h3 class="p-h4">O que vocês querem conversar?</h3>
					<p class="p-q-ok<?php echo 'asked' === $flag ? ' is-on' : ''; ?>" role="status" data-q-ok><?php echo 'asked' === $flag ? 'Recebi sua mensagem. Respondo em breve.' : ''; ?></p>
					<form class="p-form" method="post" action="<?php echo esc_url( $url ); ?>#questions" data-prop-form="question" novalidate>
						<input type="hidden" name="sera_action" value="question">
						<input type="hidden" name="token" value="<?php echo esc_attr( $csrf ); ?>">
						<p class="p-form-err" role="alert" data-err><?php echo esc_html( $sera_err_q ); ?></p>
						<div class="p-field">
							<label for="q-email">Seu e-mail</label>
							<input id="q-email" name="email" type="email" autocomplete="email" maxlength="190" required value="<?php echo esc_attr( $p['contact']['email'] ); ?>"<?php echo 'e-q-email' === $flag ? ' aria-invalid="true"' : ''; ?>>
						</div>
						<div class="p-field">
							<label for="q-msg">Sua mensagem</label>
							<textarea id="q-msg" name="message" rows="5" maxlength="4000" required<?php echo in_array( $flag, array( 'e-q-message', 'e-q-long' ), true ) ? ' aria-invalid="true"' : ''; ?>></textarea>
						</div>
						<div class="p-actions">
							<button class="p-btn p-btn-ink" type="submit"><span class="p-btn-label">Enviar mensagem</span></button>
						</div>
					</form>
				</div>
				<?php endif; ?>
			</div>
		</div>
	</section>

	<section class="p-sec p-faq" id="faq" aria-labelledby="faq-title">
		<div class="p-wrap p-faq-grid">
			<header class="p-faq-head">
				<h2 class="p-h2" id="faq-title">Dúvidas, respondidas.</h2>
				<p>Os detalhes práticos, num lugar só.<?php echo $accepted ? ' Qualquer outra coisa, é só responder meu e-mail.' : ' Qualquer outra coisa, mande pelo formulário acima.'; ?></p>
			</header>
			<div class="p-faq-list">
				<?php foreach ( $sera_faq as $sera_i => $sera_q ) : ?>
					<details class="p-faq-item" name="faq"<?php echo 0 === $sera_i ? ' open' : ''; ?>>
						<summary><span class="p-faq-q"><?php echo esc_html( $sera_q[0] ); ?></span><span class="p-faq-ico" aria-hidden="true"></span></summary>
						<div class="p-faq-a"><p><?php echo $sera_q[1]; // phpcs:ignore WordPress.Security.EscapeOutput -- fixed copy built above. ?></p></div>
					</details>
				<?php endforeach; ?>
			</div>
		</div>
	</section>

</main>

<footer class="p-foot">
	<div class="p-wrap p-foot-row">
		<p>Preparada por Matheus Serafim para o <?php echo esc_html( $p['client'] ); ?>. Proposta <?php echo esc_html( $p['id'] ); ?>, versão <?php echo esc_html( $p['version'] ); ?>. Uma proposta comercial; as condições finais ficam no contrato.</p>
		<form method="post" action="<?php echo esc_url( $url ); ?>">
			<input type="hidden" name="sera_action" value="leave">
			<input type="hidden" name="token" value="<?php echo esc_attr( $csrf ); ?>">
			<button class="p-link" type="submit">Fechar a proposta neste aparelho</button>
		</form>
	</div>
</footer>
</body>
</html>
