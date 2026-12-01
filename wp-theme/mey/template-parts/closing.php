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
<section class="closing" aria-label="Saluto finale">
	<div class="wrap closing__in">
		<p class="closing__lines"><?php echo implode( '<br>', array_map( 'esc_html', $lines ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
		<?php if ( $sign ) : ?>
			<span class="closing__rule" aria-hidden="true"></span>
			<p class="closing__sign">— <?php echo esc_html( $sign ); ?></p>
		<?php endif; ?>
	</div>
</section>
