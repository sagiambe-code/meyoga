<?php
/**
 * Saluto finale: le parole con cui Mey chiude la lezione, una per riga.
 *
 * @package Mey
 */

defined( 'ABSPATH' ) || exit;

$lines = mey_lines( mey_get( 'closing_lines' ) );
if ( ! $lines ) {
	return;
}
$sign = mey_get( 'closing_signature' );
?>
<section class="closing" aria-label="Saluto finale" data-rs-saluto>
	<div class="wrap closing__in">
		<p class="closing__lines"><?php foreach ( $lines as $line ) : ?><span class="rs-l"><?php echo esc_html( $line ); ?></span><?php endforeach; ?></p>
		<?php if ( $sign ) : ?>
			<span class="closing__rule" aria-hidden="true" data-rs-coda></span>
			<p class="closing__sign" data-rs-coda>— <?php echo esc_html( $sign ); ?></p>
		<?php endif; ?>
	</div>
</section>
