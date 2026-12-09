<?php
/**
 * Capitolo Climb: la storia in parete, le proposte (menu «Proposte Climb») e la palestra.
 *
 * @package Mey
 */

defined( 'ABSPATH' ) || exit;

$proposals = mey_items( 'mey_proposta' );
?>
<div id="climb" class="chapter-climb">
	<section class="wrap chapter__head" aria-labelledby="climb-title">
		<h2 id="climb-title" class="title-xl" data-rs="b"><?php echo esc_html( mey_get( 'door_climb_title' ) ); ?></h2>
		<p class="chapter__intro" data-rs="b"><?php echo esc_html( mey_get( 'climb_intro' ) ); ?></p>
	</section>

	<section class="wrap climb-story" aria-labelledby="climb-storia">
		<div class="climb-story__photo" data-rs="b">
			<?php mey_image( 'climb_photo', 'mey-parete.jpg', 'Mey arrampica su un masso di roccia chiara, appesa con un braccio e una gamba tesa', array( 'loading' => 'lazy' ), 'mey-tall' ); ?>
		</div>
		<div class="climb-story__text" data-rs="b">
			<h3 id="climb-storia" class="title-l"><?php echo esc_html( mey_get( 'climb_title' ) ); ?></h3>
			<?php echo mey_kses( wpautop( mey_get( 'climb_story' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
		</div>
	</section>

	<?php if ( $proposals ) : ?>
		<section class="wrap proposals" aria-labelledby="climb-proposte">
			<div class="wall" data-rs-wall>
				<h3 id="climb-proposte" class="eyebrow" data-rs="b"><?php echo esc_html( mey_get( 'proposals_title' ) ); ?></h3>
				<div class="proposals__grid">
					<?php
					// Le prese: forme e colori si alternano da sole, una per proposta.
					$holds = array(
						array( 'M6 22C4 12 12 4 23 5c10 1 17 7 16 16-1 8-9 12-18 12C12 33 7 30 6 22z', '#D9A04A' ),
						array( 'M4 18C5 9 14 3 24 4c9 1 15 8 14 17-2 9-11 13-20 11C9 30 3 26 4 18z', '#9DB8A8' ),
						array( 'M8 24C3 16 9 5 20 4c12-1 19 8 17 18-2 8-10 11-17 11C14 33 11 30 8 24z', '#C98B6B' ),
					);
					foreach ( $proposals as $i => $p ) :
						$desc = function_exists( 'get_field' ) ? get_field( 'proposta_descrizione', $p->ID ) : get_post_meta( $p->ID, 'proposta_descrizione', true );
						$hold = $holds[ $i % count( $holds ) ];
						?>
						<article class="proposal" data-rs="b">
							<svg class="hold" viewBox="0 0 44 36" aria-hidden="true"><path d="<?php echo esc_attr( $hold[0] ); ?>" fill="<?php echo esc_attr( $hold[1] ); ?>"/><circle cx="22" cy="18" r="3" fill="rgba(46,42,36,.45)"/></svg>
							<h4 class="proposal__title"><?php echo esc_html( get_the_title( $p ) ); ?></h4>
							<?php if ( $desc ) : ?>
								<p class="proposal__desc"><?php echo esc_html( $desc ); ?></p>
							<?php endif; ?>
						</article>
					<?php endforeach; ?>
				</div>
			</div>
		</section>
	<?php endif; ?>

	<section class="dolmen" aria-labelledby="dolmen">
		<div class="wrap dolmen__in">
			<div class="dolmen__text">
				<p class="eyebrow">La palestra</p>
				<h3 id="dolmen" class="dolmen__title"><?php echo esc_html( mey_get( 'dolmen_title' ) ); ?></h3>
				<p class="dolmen__desc"><?php echo esc_html( mey_get( 'dolmen_desc' ) ); ?></p>
			</div>
			<div class="dolmen__cta">
				<a class="btn btn--accent" href="<?php echo esc_url( mey_get( 'dolmen_url' ) ); ?>" target="_blank" rel="noopener">Vai a <?php echo esc_html( mey_get( 'dolmen_title' ) ); ?><?php echo mey_icon( 'external' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></a>
				<span class="dolmen__addr"><?php echo esc_html( mey_get( 'dolmen_address' ) ); ?></span>
			</div>
		</div>
	</section>
</div>
