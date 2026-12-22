<?php
/**
 * Home cover · 3.64 "A manchete vira o logo": the headline in heavy type with the 3D bust in front of it. The letters
 * fly as grains around the head and land as the SERAFIM logo, then back; on scroll they build the header's small logo.
 * First paint (layout, still ASCII portrait): assets/js/cover-pre.js. Bust, grains and the loop: assets/js/cover.js.
 *
 * @package Sera
 */

defined( 'ABSPATH' ) || exit;

$sera_logo = sera_brand_logo();
// The big logo is decorative (the header already names the site); drop the svg's own label.
$sera_mast  = preg_replace( '/\s(role|aria-label)="[^"]*"/', '', $sera_logo );
$sera_mast  = preg_replace( '/<svg\b/', '<svg aria-hidden="true" focusable="false"', $sera_mast, 1 );
$sera_words = require get_template_directory() . '/inc/cover-words.php';
$sera_words = $sera_words[ sera_lang() ];
$sera_word  = function ( $w, $class ) {
	printf(
		'<svg class="w%1$s" viewBox="%2$d 0 %3$d 660" data-w="%3$d" data-up="%4$d" aria-hidden="true" focusable="false"><path fill="currentColor" d="%5$s"/></svg>',
		esc_attr( $class ),
		(int) $w['x'],
		(int) $w['w'],
		(int) $w['up'],
		esc_attr( $w['d'] )
	);
};
?>
<section class="cv" id="cover" aria-label="<?php echo esc_attr( sera_t( 'Matheus Serafim, product designer', 'Matheus Serafim, product designer' ) ); ?>"
	data-model="<?php echo esc_url( get_template_directory_uri() . '/assets/models/busto.bin?v=' . sera_asset_ver( 'assets/models/busto.bin' ) ); ?>">
	<h1><?php sera_e( 'I design money products people trust', 'Eu desenho produtos de dinheiro que dão confiança' ); ?></h1>
	<div class="cv-in">
		<div class="cv-floor" aria-hidden="true"><i></i></div>
		<?php
		foreach ( array_slice( $sera_words, 0, 4 ) as $sera_w ) {
			$sera_word( $sera_w, '' );
		}
		?>
		<div class="mast" aria-hidden="true"><?php echo $sera_mast; // phpcs:ignore WordPress.Security.EscapeOutput -- theme file. ?></div>
		<?php
		// The first paint: the ASCII portrait from a 9 KB baked map, so the face is there before the 3D model arrives.
		$sera_ascii = get_template_directory() . '/assets/img/cover-ascii.png';
		if ( is_readable( $sera_ascii ) ) :
			?>
		<canvas class="bust-pre" aria-hidden="true" data-src="data:image/png;base64,<?php echo esc_attr( base64_encode( file_get_contents( $sera_ascii ) ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions ?>"></canvas>
		<?php endif; ?>
		<canvas class="bust" role="img" aria-label="<?php echo esc_attr( sera_t( '3D portrait of Matheus Serafim, turning to follow your pointer', 'Retrato 3D de Matheus Serafim, que vira a cabeça seguindo o cursor' ) ); ?>"></canvas>
		<?php $sera_word( $sera_words[4], ' w-last' ); ?>
		<div class="cv-foot">
			<p class="thin cv-sub" aria-hidden="true"><?php echo wp_kses( sera_t( 'I design money<br>products people trust', 'Eu desenho<br>produtos de dinheiro<br>que dão confiança' ), array( 'br' => array() ) ); ?></p>
			<a class="cv-btn" href="#work"><?php sera_e( 'See selected work', 'Ver trabalhos selecionados' ); ?></a>
			<p class="cv-who"><?php sera_e( 'Matheus Serafim, product designer. Open to lead &amp; design manager roles, and freelance projects.', 'Matheus Serafim, product designer. Aberto a vagas de lead e design manager, e a freelas.' ); ?></p>
		</div>
	</div>
	<script><?php echo file_get_contents( get_template_directory() . '/assets/js/cover-pre.js' ); // phpcs:ignore WordPress.Security.EscapeOutput,WordPress.WP.AlternativeFunctions -- theme file. ?></script>
</section>
