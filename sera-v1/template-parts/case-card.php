<?php
/**
 * Featured case card (inside the loop) · v3.63 "Capa colorida".
 *
 * A cover per case on the brand's own colour: the short case name is the masthead, bleeding a little past the
 * card's edges, the screens only touch its foot, and two lines close the card: what it is + "Read case" on the left,
 * the first proof on the right. Fit, grains and the stack: assets/js/capa.js.
 *
 * @package Sera
 */

defined( 'ABSPATH' ) || exit;

$id      = get_the_ID();
$visual  = sera_case_visual( $id );
$is_live = 'publish' === get_post_status( $id );
$metrics = sera_case_metrics( $id );
$colors  = sera_case_colors( $id );

list( $name, $rest ) = sera_case_name_line( $id );
?>
<article class="case-card case-capa reveal" style="--cc:<?php echo esc_attr( $colors[0] ); ?>;--cf:<?php echo esc_attr( $colors[1] ); ?>">
	<a class="case-link" href="<?php the_permalink(); ?>" aria-label="<?php echo esc_attr( sprintf( sera_t( 'Read case: %s', 'Ler o case: %s' ), get_the_title( $id ) ) ); ?>"></a>
	<?php if ( ! $is_live ) : ?>
		<span class="draft-badge">Rascunho · só você vê</span>
	<?php endif; ?>
	<p class="cc-mast" aria-hidden="true"><span class="cc-mast-t"><?php echo esc_html( $name ); ?></span><i class="bl"></i></p>
	<div class="cc-fig case-visual" aria-hidden="true"><?php echo $visual; // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
	<div class="cc-lines">
		<div class="cl c1">
			<h3><span class="screen-reader-text"><?php echo esc_html( $name ); ?>: </span><?php echo esc_html( $rest ? $rest : $name ); ?></h3>
			<span class="cc-cta" aria-hidden="true"><?php sera_e( 'Read case', 'Ler case' ); ?> <i><?php echo sera_icon( 'arrow-right' ); // phpcs:ignore ?></i></span>
		</div>
		<?php if ( $metrics ) : ?>
			<div class="cl c2">
				<b><?php echo esc_html( $metrics[0][0] ); ?></b>
				<?php if ( $metrics[0][1] ) : ?>
					<p><?php echo esc_html( $metrics[0][1] ); ?></p>
				<?php endif; ?>
			</div>
		<?php endif; ?>
	</div>
</article>
