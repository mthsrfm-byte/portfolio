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
// Questions go to WhatsApp (no form on this proposal).
$sera_wa = 'https://wa.me/5511945688442?text=' . rawurlencode( 'Olá, Matheus! Vi a proposta do ' . $p['client'] . ' e tenho uma dúvida: ' );
$sera_wa_ico = '<svg class="p-wa-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.4 18.5z"/><path d="M9.2 8.6c.2-.5.6-.5.9-.5h.4c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .5-.1.6l-.5.6c.5 1 1.3 1.8 2.3 2.3l.6-.5c.2-.1.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.4c0 .3 0 .7-.5.9-.6.3-1.6.4-3-.3a8 8 0 0 1-3.3-3.3c-.7-1.4-.6-2.4-.3-3z" fill="currentColor" stroke="none"/></svg>';

$sera_faq = array(
	array( 'Por que fazer contrato?', 'Porque deixa tudo claro para os dois lados: o que entra, quanto custa, quando paga e o que acontece se algo mudar. Ninguém precisa lembrar de cabeça o que foi combinado.' ),
	array( 'Como funciona o desconto de indicação?', 'Vocês chegaram por indicação, e boa parte dos meus projetos chega assim. Por isso os preços desta proposta já têm ' . (int) $sera_t['discountPercent'] . '% a menos. O valor cheio aparece riscado em cada pacote.' ),
	array( 'Como funciona o pagamento?', 'Em três parcelas iguais, por Pix ou transferência: a primeira na assinatura do contrato, a segunda até o 5º dia útil de janeiro (8/1/2027) e a terceira até o 5º dia útil de fevereiro (5/2/2027). Nada é cobrado automaticamente.' ),
	array( 'Quando fica pronto?', 'A primeira versão fica pronta até 10 de janeiro de 2027. Até 31 de janeiro fazemos os ajustes e fechamos a entrega. Essas datas valem se o contrato, a primeira parcela e o conteúdo (fotos, textos e, nos pacotes com marca, o nome da clínica) chegarem até 12 de dezembro. Se algo atrasar, as datas andam junto, e eu aviso antes.' ),
	array( 'Precisamos já ter o nome da clínica?', 'Sim. A marca nasce do nome, então ele precisa estar decidido antes da etapa de identidade. Escolher o nome não faz parte desta proposta.' ),
	array( 'Podemos começar menor e crescer depois?', 'Podem. Quem começa no Essencial ou no Presença e quiser subir de pacote paga só a diferença entre os dois.' ),
	array( 'Quanto custa manter o site no ar?', 'Todo site tem duas contas que não entram no preço do projeto e são pagas direto pela clínica: a hospedagem, que é o espaço onde o site fica guardado na internet (cerca de R$ 199 por ano no plano anual, ou de R$ 25 a R$ 50 por mês no plano mensal), e o domínio, que é o endereço do site, como suaclinica.com.br (cerca de R$ 50 por ano). As duas ficam no nome da clínica, então o site é de vocês.' ),
	array( 'E o plano de sustentação, o que é?', 'É opcional e começa depois da entrega, por ' . esc_html( $sera_m( $sera_t['monthlyCents'] ) ) . ' por mês, sem fidelidade. Cuido das atualizações de segurança do site e da hospedagem e do backup, para evitar invasões e perda de dados e manter o site no ar 99% do tempo. Inclui até 1 hora por semana de pequenos ajustes de texto, combinados toda semana; horas não usadas não acumulam, e o que passar disso custa ' . esc_html( $sera_m( $sera_t['additionalHourlyRateCents'] ) ) . ' por hora. O plano não inclui o valor da hospedagem.' ),
	array( 'Como funciona a parte do Google?', 'No Completo, eu ajudo a criar e configurar o perfil da clínica no Google Meu Negócio. Quem aprova o perfil é o Google, e isso costuma levar algumas semanas, sem que eu consiga acelerar. Também entrego um link e um QR code para pedir avaliação depois da consulta, e atualizo a nota do Google no site uma vez por mês, até o 5º dia útil de fevereiro de 2027. As avaliações vêm de pacientes reais: eu não compro nem escrevo avaliações.' ),
	array( 'A revisão dos textos garante que está tudo certo com o conselho?', 'Não. Uso uma ferramenta que confere os textos com base nas regras de publicidade do conselho de Fonoaudiologia e aponta o que pode dar problema. É uma ajuda, não um parecer. A aprovação final é de vocês, e nada vai ao ar sem ela.' ),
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
	'e-expired'   => 'Esta proposta não está mais aberta. Me chame no WhatsApp e eu preparo uma nova.',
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
		'days'  => 'Início de dezembro',
		'title' => 'Escuta e diagnóstico',
		'text'  => 'Entender a clínica antes de desenhar: quem atende, o que trata, como os pacientes chegam e o que procuram antes de marcar.',
		'how'   => 'Começo com uma conversa com vocês. Depois olho o que já existe: o perfil no Instagram, os materiais impressos e a forma como cada profissional se apresenta. Com isso monto o mapa do site, página por página, e a lista do que vou precisar de vocês: fotos, currículos, especialidades e convênios.',
		'gets'  => array( array( 'chat', 'Conversa de início com a equipe', 'all' ), array( 'sitemap', 'Mapa do site e lista de conteúdo', 'all' ), array( 'insta', 'Auditoria do Instagram, com recomendações por escrito', 'c' ) ),
		'check' => 'Vocês aprovam o mapa do site.',
	),
	array(
		'n'     => '02',
		'id'    => 'found',
		'days'  => 'Dezembro',
		'title' => 'Identidade visual',
		'text'  => 'Dar um rosto à clínica: logo, cores e letras que funcionam no site, nas redes sociais e no cartão de visita.',
		'how'   => 'Vocês chegam com o nome decidido. Apresento duas direções de marca e refinamos a escolhida. A identidade sai pronta para usar, com um brand book: um guia com as regras principais e exemplos de aplicação, para que qualquer outro designer consiga usar a marca do jeito certo.',
		'gets'  => array( array( 'swatch', 'Logo, paleta e tipografia', 'pc' ), array( 'name', 'Avatar para as redes sociais', 'pc' ), array( 'cards', 'Cartão de visita para até 5 pessoas', 'pc' ), array( 'book', 'Brand book: guia de uso da marca', 'pc' ), array( 'insta', '8 modelos de post no Canva com a nova marca', 'c' ) ),
		'check' => 'Vocês escolhem a direção da marca.',
	),
	array(
		'n'     => '03',
		'id'    => 'refine',
		'days'  => '1ª versão até 10/jan · ajustes até 31/jan',
		'title' => 'Site e Google',
		'text'  => 'Colocar tudo no ar: o site no modelo da Sadalla, o perfil no Google e as estrelas aparecendo onde o paciente decide.',
		'how'   => 'O site é feito em WordPress, rápido no celular e fácil de atualizar: início, quem somos, especialidades, equipe e contato com mapa e WhatsApp. Os textos passam por uma revisão feita por ferramenta, com base nas regras de publicidade do conselho de Fonoaudiologia; ela ajuda, mas não substitui a aprovação de vocês. No Completo, ajudo a configurar o Google Meu Negócio, mostro a nota do Google no site e entrego link e QR code para pedir avaliação.',
		'gets'  => array( array( 'browser', 'Site completo e responsivo', 'all' ), array( 'pin', 'Contato com mapa, WhatsApp e horários', 'all' ), array( 'chat', 'Textos revisados por ferramenta, aprovados por vocês', 'all' ), array( 'search', 'Ajuda na configuração do Google Meu Negócio', 'c' ), array( 'star', 'Nota do Google no site, atualizada todo mês até fevereiro', 'c' ), array( 'sitemap', 'Link e QR code para pedir avaliação', 'c' ), array( 'handoff', 'Publicação e conversa de treinamento', 'all' ) ),
		'check' => 'Primeira versão até 10 de janeiro. Entrega final até 31 de janeiro.',
	),
);
$sera_pkg_items = array(
	'essencial' => array( 'Site completo no modelo da Sadalla', 'Quem somos, especialidades, equipe e contato', 'Mapa, WhatsApp e horários', 'Textos revisados por ferramenta, aprovados por vocês', 'Publicação e treinamento' ),
	'presenca'  => array( 'Tudo do Essencial', 'Logo, paleta e tipografia', 'Avatar para as redes sociais', 'Cartão de visita para até 5 pessoas', 'Brand book: guia de uso da marca' ),
	'completo'  => array( 'Tudo do Presença', 'Auditoria do Instagram', '8 modelos de post no Canva', 'Ajuda no Google Meu Negócio', 'Nota do Google no site, atualizada todo mês até fevereiro', 'Link e QR code para pedir avaliação' ),
);
$sera_pkg_for = array(
	'essencial' => 'Para quem já tem nome e logo.',
	'presenca'  => 'Para quem tem o nome, mas ainda não tem marca.',
	'completo'  => 'Para ser encontrada no Google e no Instagram.',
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
				<div><dt>Primeira versão</dt><dd>Até 10 de janeiro</dd></div>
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
				<p class="p-head-text">Este é o caminho do Completo. O Presença não tem a parte de Google e Instagram, e o Essencial não tem a identidade. As datas valem para os três pacotes, e cada etapa termina com a aprovação de vocês.</p>
			</header>

			<figure class="p-ruler p-ruler-weeks" aria-labelledby="ruler-cap">
				<figcaption class="screen-reader-text" id="ruler-cap">Cronograma: etapa 1 no início de dezembro, etapa 2 em dezembro, primeira versão do site até 10 de janeiro e ajustes até 31 de janeiro.</figcaption>
				<ol class="p-ruler-days" aria-hidden="true">
					<?php foreach ( array( 'Início dez', 'Dezembro', 'Até 10 jan', 'Até 31 jan' ) as $sera_d ) : ?>
						<li><?php echo esc_html( $sera_d ); ?></li>
					<?php endforeach; ?>
				</ol>
				<div class="p-ruler-track" aria-hidden="true">
					<?php foreach ( $sera_stages as $sera_s ) : ?>
						<a class="p-ruler-stage p-ruler-<?php echo esc_attr( $sera_s['id'] ); ?>" href="#stage-<?php echo esc_attr( $sera_s['id'] ); ?>" tabindex="-1"><b><?php echo esc_html( $sera_s['n'] ); ?></b><span><?php echo esc_html( $sera_s['title'] ); ?></span></a>
					<?php endforeach; ?>
				</div>
				<div class="p-ruler-ticks" aria-hidden="true">
					<?php for ( $sera_d = 1; $sera_d <= 4; $sera_d++ ) : ?>
						<i class="is-gate"></i>
					<?php endfor; ?>
				</div>
				<p class="p-ruler-key" aria-hidden="true"><span class="p-key-dot is-gate"></span>Aprovação de vocês: mapa do site, marca, primeira versão e entrega final</p>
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
				<h2 class="p-h2" id="collab-title">Até o fim de janeiro, tudo combinado por escrito.</h2>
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
						<p class="p-pkg-for"><?php echo esc_html( $sera_pkg_for[ $sera_k['id'] ] ); ?></p>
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
					<h3 class="p-label p-label-lt">Plano de sustentação, opcional</h3>
					<p class="p-monthly-price"><?php echo esc_html( $sera_m( $sera_t['monthlyCents'] ) ); ?><span>/mês, depois da entrega</span></p>
					<p class="p-monthly-text">Atualizações de segurança do site e da hospedagem, e backup, para evitar riscos e manter o site no ar 99% do tempo. Inclui até 1 hora por semana de pequenos ajustes de texto, combinados toda semana. O que passar disso custa <?php echo esc_html( $sera_m( $sera_t['additionalHourlyRateCents'] ) ); ?>/hora. Sem fidelidade. Não inclui o valor da hospedagem.</p>
				</div>
			</div>
			<div class="p-costs">
				<h3 class="p-label p-label-lt">Custos que não estão no preço, pagos direto pela clínica</h3>
				<ul class="p-costs-list">
					<li><strong>Hospedagem</strong><span>O espaço onde o site fica guardado na internet. Cerca de R$ 199 por ano no plano anual, ou de R$ 25 a R$ 50 por mês no plano mensal.</span></li>
					<li><strong>Domínio</strong><span>O endereço do site, como suaclinica.com.br. Cerca de R$ 50 por ano.</span></li>
				</ul>
				<p class="p-costs-note">Os dois ficam no nome da clínica: o site é de vocês, com ou sem plano de sustentação. Valores de mercado hoje, que podem mudar.</p>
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
						<li>Textos revisados por ferramenta com base nas regras do conselho de Fonoaudiologia, com aprovação final de vocês</li>
						<li>Publicação, domínio configurado e uma conversa de treinamento</li>
					</ul>
				</div>
				<div class="p-scope-col">
					<h3 class="p-h4">Fora deste projeto</h3>
					<ul class="p-list p-list-no">
						<li>Escolha do nome e registro da marca no INPI</li>
						<li>Placa de fachada, receituário e outros impressos além do cartão</li>
						<li>Sessão de fotos da equipe e do espaço</li>
						<li>Anúncios pagos e postagens do dia a dia no Instagram</li>
						<li>Hospedagem e domínio, pagos direto pela clínica</li>
						<li>Sistema próprio de agendamento (o site leva ao WhatsApp ou à agenda que vocês já usam)</li>
					</ul>
				</div>
				<div class="p-scope-col">
					<h3 class="p-h4">Bom saber</h3>
					<ul class="p-list">
						<li>Avaliações no Google vêm de pacientes reais. Eu não compro nem escrevo avaliações.</li>
						<li>As datas valem com contrato, primeira parcela e conteúdo em mãos até 12 de dezembro. Se algo atrasar, as datas andam junto.</li>
						<li>A aprovação do perfil no Google é feita pelo Google e costuma levar algumas semanas.</li>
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
					<p class="p-valid<?php echo $expired ? ' is-over' : ''; ?>"><?php echo $expired ? 'Esta proposta valia até ' . esc_html( $sera_until ) . '. Me chame no WhatsApp e eu preparo uma nova.' : 'Esta proposta vale por ' . (int) $p['validDays'] . ' dias, até ' . esc_html( $sera_until ) . '. Depois disso, preço e agenda podem mudar.'; ?></p>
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
								<span>Quero também o plano de sustentação (<?php echo esc_html( $sera_m( $sera_t['monthlyCents'] ) ); ?>/mês, começa depois da entrega)</span>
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
								<a class="p-btn p-btn-line p-btn-lg p-btn-wa" href="<?php echo esc_url( $sera_wa ); ?>" target="_blank" rel="noopener noreferrer"><?php echo $sera_wa_ico; // phpcs:ignore WordPress.Security.EscapeOutput -- fixed SVG. ?>Tenho dúvidas<span class="screen-reader-text"> (abre o WhatsApp do Matheus)</span></a>
							</div>
						</form>
						<?php endif; ?>
<?php if ( $expired && ! $accepted ) : ?>
						<p class="p-valid is-over">Esta proposta não está mais aberta. <a href="<?php echo esc_url( $sera_wa ); ?>" target="_blank" rel="noopener noreferrer">Me chame no WhatsApp</a> e eu preparo uma nova.</p>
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

			</div>
		</div>
	</section>

	<section class="p-sec p-faq" id="faq" aria-labelledby="faq-title">
		<div class="p-wrap p-faq-grid">
			<header class="p-faq-head">
				<h2 class="p-h2" id="faq-title">Dúvidas, respondidas.</h2>
				<p>Os detalhes práticos, num lugar só. Qualquer outra coisa, <a href="<?php echo esc_url( $sera_wa ); ?>" target="_blank" rel="noopener noreferrer">me chame no WhatsApp</a>.</p>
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
