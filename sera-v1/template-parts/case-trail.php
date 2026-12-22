<?php
/**
 * "More cases" · closes every case page: a trail of posters with the other cases, starting at the one after
 * the current case and looping round. The current case is never in it.
 * Styles and arrows: assets/css/trail.css, assets/js/trail.js.
 *
 * @package Sera
 */

defined( 'ABSPATH' ) || exit;

$sera_cur = (int) get_the_ID();
$sera_all = array_map( 'intval', sera_case_query( array( 'fields' => 'ids' ) )->posts );
$sera_pos = array_search( $sera_cur, $sera_all, true );
if ( false !== $sera_pos ) {
	$sera_all = array_merge( array_slice( $sera_all, $sera_pos + 1 ), array_slice( $sera_all, 0, $sera_pos ) );
}
if ( ! $sera_all ) {
	return;
}
?>
<section class="case-trail" aria-labelledby="case-trail-title">
	<div class="ct-top wrap">
		<h2 id="case-trail-title"><?php sera_e( 'More cases', 'Mais cases' ); ?></h2>
		<div class="ct-nav">
			<button type="button" data-ct="-1" aria-label="<?php echo esc_attr( sera_t( 'Previous cases', 'Cases anteriores' ) ); ?>"><?php echo sera_icon( 'arrow-right' ); // phpcs:ignore ?></button>
			<button type="button" data-ct="1" aria-label="<?php echo esc_attr( sera_t( 'Next cases', 'Próximos cases' ) ); ?>"><?php echo sera_icon( 'arrow-right' ); // phpcs:ignore ?></button>
		</div>
	</div>
	<ul class="ct-list">
		<?php
		foreach ( $sera_all as $sera_id ) :
			list( $sera_name, $sera_line ) = sera_case_name_line( $sera_id );
			$sera_colors = sera_case_colors( $sera_id );
			$sera_proof  = sera_case_metrics( $sera_id );
			?>
			<li class="ct-card" style="--cc:<?php echo esc_attr( $sera_colors[0] ); ?>;--cf:<?php echo esc_attr( $sera_colors[1] ); ?>">
				<?php // The link is a sibling of the phone: the recreated screens contain inert <a> tags that would split an outer anchor. ?>
				<a class="ct-link" href="<?php echo esc_url( get_permalink( $sera_id ) ); ?>" aria-label="<?php echo esc_attr( sprintf( sera_t( 'Read case: %s', 'Ler o case: %s' ), get_the_title( $sera_id ) ) ); ?>"></a>
				<h3><span><?php echo esc_html( $sera_name ); ?></span><i></i></h3>
				<p class="ct-line"><?php echo esc_html( $sera_line ); ?></p>
				<div class="ct-phone" aria-hidden="true"><?php echo sera_case_phone( $sera_id ); // phpcs:ignore ?></div>
				<?php if ( $sera_proof ) : ?>
					<div class="ct-foot"><b><?php echo esc_html( $sera_proof[0][0] ); ?></b><span><?php echo esc_html( $sera_proof[0][1] ); ?></span></div>
				<?php endif; ?>
			</li>
		<?php endforeach; ?>
	</ul>
</section>
