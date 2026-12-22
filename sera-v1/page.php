<?php
/**
 * Pages. Portfolio pages get the case layout; any other page is a plain page.
 *
 * @package Sera
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();
	$id = get_the_ID();

	if ( sera_is_case( $id ) ) :
		$visual = sera_case_visual( $id );
		$chips  = sera_case_chips( $id );
		$is_pp  = function_exists( 'sera_is_paperplane' ) && sera_is_paperplane( $id );
		?>
		<?php if ( $is_pp ) : ?>
			<?php // Paperplane Studio: its own layout (the block content is the text version, for SEO and llms.txt). ?>
			<?php get_template_part( 'template-parts/cases/paperplane' ); ?>
			<div <?php post_class( 'case pp-next' ); ?>>
		<?php else : ?>
		<article <?php post_class( 'case' ); ?>>
			<header class="case-hero">
				<div class="wrap">
					<a class="back-link" href="<?php echo esc_url( home_url( '/#work' ) ); ?>"><?php echo sera_icon( 'arrow-right' ); // phpcs:ignore ?><?php sera_e( 'All work', 'Todos os trabalhos' ); ?></a>
					<?php echo sera_case_meta_html( $id ); // phpcs:ignore ?>
					<h1><?php echo esc_html( sera_case_headline( $id ) ); ?></h1>
					<?php if ( has_excerpt() ) : ?>
						<p class="lede"><?php echo esc_html( get_the_excerpt() ); ?></p>
					<?php endif; ?>
					<?php echo sera_metrics_html( sera_case_metrics( $id ) ); // phpcs:ignore ?>
					<?php if ( $chips ) : ?>
						<ul class="chips" style="margin-top:28px">
							<?php foreach ( $chips as $c ) : ?>
								<li class="chip"><?php echo esc_html( $c ); ?></li>
							<?php endforeach; ?>
						</ul>
					<?php endif; ?>
					<?php if ( $visual ) : ?>
						<div class="case-hero-visual"><?php echo $visual; // phpcs:ignore ?></div>
					<?php endif; ?>
				</div>
			</header>

			<div class="case-content">
				<?php the_content(); ?>
			</div>
		<?php endif; ?>

			<?php get_template_part( 'template-parts/case-trail' ); ?>
		<?php if ( $is_pp ) : ?>
			</div>
		<?php else : ?>
		</article>
		<?php endif; ?>
		<?php
	else :
		?>
		<article <?php post_class( 'page-plain' ); ?>>
			<div class="wrap"><h1><?php the_title(); ?></h1></div>
			<div class="case-content"><?php the_content(); ?></div>
		</article>
		<?php
	endif;
endwhile;

get_footer();
