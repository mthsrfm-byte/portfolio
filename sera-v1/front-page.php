<?php
/**
 * Home.
 *
 * Cases = Pages with the category (or tag) "portfolio", ordered by "Order".
 * Nothing is listed without its own page/URL.
 *
 * @package Sera
 */

defined( 'ABSPATH' ) || exit;

get_header();

$cases    = sera_case_query();
$featured = sera_mod( 'work_all' ) ? PHP_INT_MAX : max( 0, (int) sera_mod( 'work_featured' ) );
$logos    = sera_logos();
$hidden   = array_filter( array_map( 'trim', explode( ',', (string) sera_mod( 'logos_hidden' ) ) ) );
$logos    = array_diff_key( $logos, array_flip( $hidden ) );
$now_logo = sera_mod( 'hero_now_logo' );
?>

<?php // Hero + Selected work wrapper (the v3.4.1 "sheet" transition was removed in 3.5.3: normal scroll until the first case). ?>
<?php // v3.42 · Cover: SERAFIM masthead + 3D bust (template-parts/cover.php). The old headline block is gone; the logo strip stays. ?>
<?php get_template_part( 'template-parts/cover' ); ?>
<div class="hero-scope">
<section class="hero hero-logos-only">
	<?php if ( $logos ) : ?>
		<div class="logos" role="region" aria-label="<?php echo esc_attr( sera_mod( 'logos_title' ) ); ?>">
			<div class="wrap">
				<div class="logos-head"><span class="eyebrow"><?php echo esc_html( sera_mod( 'logos_title' ) ); ?></span></div>
				<div class="marquee" style="--dur:<?php echo (int) max( 30, count( $logos ) * 4 ); ?>s">
					<div class="marquee-track">
						<?php for ( $copy = 0; $copy < 2; $copy++ ) : ?>
							<ul class="marquee-list"<?php echo $copy ? ' aria-hidden="true"' : ''; ?>>
								<?php foreach ( $logos as $slug => $l ) : ?>
									<?php
									// Optical sizing: wide wordmarks shorter, square marks taller.
									$h = $l['ratio'] > 3.2 ? 26 : ( $l['ratio'] > 1.8 ? 34 : 44 );
									?>
									<li><?php echo sera_logo_mask( $slug, $h, ! $copy ); // phpcs:ignore ?></li>
								<?php endforeach; ?>
							</ul>
						<?php endfor; ?>
					</div>
				</div>
			</div>
		</div>
	<?php endif; ?>
</section>

<section class="block" id="work">
	<div class="wrap">
		<?php
		// 3.44.1 · no pinned "Selected work" line: the cards stack on plain, native scrolling (no snap, no stepping).
		// The heading stays for screen readers and the outline.
		?>
		<h2 class="screen-reader-text"><?php echo esc_html( sera_mod( 'work_title' ) ); ?></h2>

		<?php if ( $cases->have_posts() ) : ?>
			<div class="cases">
				<?php
				$i    = 0;
				$rest = array();
				while ( $cases->have_posts() ) :
					$cases->the_post();
					if ( $i < $featured ) {
						get_template_part( 'template-parts/case-card' );
					} else {
						$rest[] = get_the_ID();
					}
					$i++;
				endwhile;
				?>
			</div>

			<?php if ( $rest ) : ?>
				<section class="more-work reveal" aria-labelledby="more-work-title">
					<h3 id="more-work-title" class="screen-reader-text"><?php echo esc_html( sera_mod( 'more_title' ) ); ?></h3>
					<?php
					foreach ( $rest as $id ) {
						get_template_part( 'template-parts/case-row', null, array( 'id' => $id ) );
					}
					?>
				</section>
			<?php endif; ?>
			<?php wp_reset_postdata(); ?>
		<?php elseif ( current_user_can( 'edit_pages' ) ) : ?>
			<div class="empty-state">Nenhuma página com a categoria <strong>portfolio</strong> ainda. <a href="<?php echo esc_url( admin_url( 'post-new.php?post_type=page' ) ); ?>">Criar um case</a>. (Só você, logado, vê esta mensagem.)</div>
		<?php endif; ?>
	</div>
</section>
</div>

<?php
// 3.63 · Approach "Quatro desenhos": each principle has its own drawing in square dots that moves
// (assets/js/approach.js). Texts come from the Customizer; the canvases are decoration.
$sera_ap = array();
for ( $i = 1; $i <= 4; $i++ ) {
	if ( sera_mod( "p{$i}_title" ) ) {
		$sera_ap_proof = (string) sera_mod( "p{$i}_proof" );
		$sera_ap_co    = '';
		if ( preg_match( '/^([^:]{1,40}):\s*(.+)$/u', $sera_ap_proof, $m ) ) {
			$sera_ap_co    = $m[1];
			$sera_ap_proof = $m[2];
		}
		$sera_ap[] = array(
			'i'     => $i,
			'title' => sera_mod( "p{$i}_title" ),
			'text'  => sera_mod( "p{$i}_text" ),
			'co'    => $sera_ap_co,
			'proof' => $sera_ap_proof,
		);
	}
}
?>
<div class="ap-fade" data-header-ramp aria-hidden="true"></div>
<section class="block" id="approach">
	<div class="wrap ap-top">
		<h2><?php echo esc_html( sera_mod( 'approach_title' ) ); ?></h2>
		<p class="ap-intro"><?php echo esc_html( sera_mod( 'approach_intro' ) ); ?></p>
	</div>
	<div class="ap-rule">
		<ol class="wrap ap-list">
			<?php foreach ( $sera_ap as $p ) : ?>
				<li class="ap-p">
					<canvas data-ap="<?php echo (int) $p['i']; ?>" aria-hidden="true"></canvas>
					<h3><?php echo esc_html( $p['title'] ); ?></h3>
					<p class="ap-tx"><?php echo esc_html( $p['text'] ); ?></p>
					<?php if ( '' !== $p['proof'] ) : ?>
						<p class="ap-proof"><?php echo $p['co'] ? '<b>' . esc_html( $p['co'] ) . ':</b> ' : ''; // phpcs:ignore ?><?php echo esc_html( $p['proof'] ); ?></p>
					<?php endif; ?>
				</li>
			<?php endforeach; ?>
		</ol>
	</div>
</section>

<section class="block" id="experience">
	<div class="wrap">
		<?php
		$sera_xp     = sera_lines( sera_mod( 'xp_items' ), 4 );
		$sera_xp_now = '/\b(now|present|hoje|atual|o momento)\b/iu';
		?>
		<?php // 3.x · Experience "Masthead": each company is a thin condensed cover name; role and area sit on the name's baseline, tied to it by a dashed leader (assets/css/experience.css). ?>
		<div class="xpm">
			<div class="xpm-head reveal">
				<h2><?php echo esc_html( sera_mod( 'xp_title' ) ); ?></h2>
			</div>
			<div class="xpm-list reveal">
				<?php foreach ( $sera_xp as $i => $row ) : ?>
					<?php
					$sera_is_now = (bool) preg_match( $sera_xp_now, $row[0] );
					// "Title, area" → title on top, area in mono below (only splits the existing text at its first comma).
					$sera_role = array_map( 'trim', explode( ',', (string) $row[2], 2 ) );
					?>
					<article class="xpm-row<?php echo $sera_is_now ? ' is-now' : ''; ?>">
						<div class="xpm-meta">
							<span class="xpm-when"><?php echo esc_html( sprintf( '%02d', $i + 1 ) . ' · ' . $row[0] ); ?></span>
							<?php if ( $sera_is_now ) : ?>
								<span class="xpm-now"><i></i><?php echo esc_html( sera_t( 'Now', 'Atual' ) ); ?></span>
							<?php endif; ?>
						</div>
						<div class="xpm-line">
							<h3 class="xpm-name"><?php echo esc_html( $row[1] ); ?></h3>
							<span class="xpm-lead" aria-hidden="true"></span>
							<p class="xpm-role">
								<span class="xpm-title"><?php echo esc_html( $sera_role[0] ); ?></span>
								<?php if ( ! empty( $sera_role[1] ) ) : ?>
									<span class="xpm-area"><?php echo esc_html( $sera_role[1] ); ?></span>
								<?php endif; ?>
							</p>
						</div>
						<?php if ( ! empty( $row[3] ) ) : ?>
							<p class="xpm-what"><?php echo esc_html( $row[3] ); ?></p>
						<?php endif; ?>
					</article>
				<?php endforeach; ?>
			</div>
			<?php if ( sera_mod( 'xp_more' ) ) : ?>
				<p class="xpm-more"><?php echo esc_html( sera_mod( 'xp_more' ) ); ?></p>
			<?php endif; ?>
		</div>
	</div>
</section>

<?php
// 3.64 · About "Frase com fotos": the story in one sentence. A passage between braces, {2|like this}, belongs to curiosity 2:
// its photo sits right after it, and hovering (or tapping) either one opens the photo and lights up the note below.
$ab_items = sera_lines( sera_mod( 'about_items' ) );
$ab_words = function ( $t ) {
	$out = '';
	foreach ( preg_split( '/(?<= )/u', $t, -1, PREG_SPLIT_NO_EMPTY ) as $w ) {
		$out .= '<span class="aw">' . esc_html( $w ) . '</span>';
	}
	return $out;
};
$ab_parts = preg_split( '/(\{\d\|[^}]+\}[.,;:!?]*)/u', (string) sera_mod( 'about_story' ), -1, PREG_SPLIT_DELIM_CAPTURE | PREG_SPLIT_NO_EMPTY );
?>
<section class="block" id="about">
	<div class="wrap">
		<h2 class="screen-reader-text"><?php sera_e( 'About', 'Sobre' ); ?></h2>
		<p class="ab-story" data-ab-story>
			<?php
			ob_start();
			foreach ( $ab_parts as $ab_part ) {
				if ( ! preg_match( '/^\{(\d)\|([^}]+)\}(.*)$/u', $ab_part, $m ) || ! isset( $ab_items[ $m[1] - 1 ] ) ) {
					echo $ab_words( preg_replace( '/\{\d\||\}/', '', $ab_part ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside.
					continue;
				}
				$ab_n    = (int) $m[1];
				$ab_imgs = sera_about_imgs( $ab_n, true );
				// The last word, the photo and the punctuation never split across lines.
				$ab_cut  = mb_strrpos( $m[2], ' ' );
				$ab_head = false === $ab_cut ? '' : mb_substr( $m[2], 0, $ab_cut + 1 );
				$ab_tail = false === $ab_cut ? $m[2] : mb_substr( $m[2], $ab_cut + 1 );
				printf( '<span class="ab-k" role="button" tabindex="0" aria-describedby="ab-note-%1$d" data-ab="%1$d">%2$s<span class="ab-nb"><span class="aw">%3$s</span>', $ab_n, $ab_words( $ab_head ), esc_html( $ab_tail ) ); // phpcs:ignore WordPress.Security.EscapeOutput
				if ( $ab_imgs ) {
					echo '<span class="ab-ph ab-ph-' . $ab_n . ( count( $ab_imgs ) > 1 ? ' is-two' : '' ) . '">'; // phpcs:ignore
					foreach ( $ab_imgs as $ab_src ) {
						echo '<img src="' . esc_url( $ab_src ) . '" alt="" loading="lazy" decoding="async">';
					}
					echo '</span>';
				}
				echo ( '' !== $m[3] ? '<span class="aw ab-pt">' . esc_html( $m[3] ) . '</span>' : '' ) . '</span></span>';
			}
			echo trim( ob_get_clean() ); // phpcs:ignore WordPress.Security.EscapeOutput
			?>
		</p>
		<ul class="ab-notes">
			<?php
			foreach ( $ab_items as $n => $item ) :
				$i     = $n + 1;
				$parts = array_map( 'trim', explode( '|', $item, 2 ) );
				?>
				<li id="ab-note-<?php echo (int) $i; ?>" data-ab="<?php echo (int) $i; ?>">
					<?php if ( count( $parts ) > 1 ) : ?><h3><?php echo esc_html( rtrim( $parts[0], '.' ) ); ?></h3><?php endif; ?>
					<p><?php echo esc_html( end( $parts ) ); ?></p>
				</li>
			<?php endforeach; ?>
		</ul>
		<?php $chips = array_filter( array_map( 'trim', explode( ';', (string) sera_mod( 'about_chips' ) ) ) ); ?>
		<?php if ( $chips ) : ?>
			<p class="ab-edu"><?php echo esc_html( implode( '. ', $chips ) ); ?>.</p>
		<?php endif; ?>
	</div>
	<div class="ab-pop" aria-hidden="true">
		<?php foreach ( array_keys( $ab_items ) as $n ) : ?>
			<?php $ab_imgs = sera_about_imgs( $n + 1 ); ?>
			<?php if ( $ab_imgs ) : ?>
				<div class="ab-big<?php echo count( $ab_imgs ) > 1 ? ' is-two' : ''; ?>" data-ab-big="<?php echo (int) $n + 1; ?>">
					<?php foreach ( $ab_imgs as $ab_src ) : ?>
						<img src="<?php echo esc_url( $ab_src ); ?>" alt="" loading="lazy" decoding="async">
					<?php endforeach; ?>
				</div>
			<?php endif; ?>
		<?php endforeach; ?>
	</div>
</section>

<?php
get_footer();
