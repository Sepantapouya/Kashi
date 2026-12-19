<?php
/**
 * PHPUnit bootstrap: the plugin's classes with the few WordPress functions they call, stubbed.
 * Behaviour inside a real WordPress (blocks, Elementor, forms) is covered by the Playwright test in e2e/.
 *
 * @package Kashi
 */

// phpcs:disable

define( 'ABSPATH', __DIR__ . '/' );
define( 'KASHI_DIR', dirname( __DIR__, 2 ) . '/kashi/' );
define( 'KASHI_URL', 'https://example.test/wp-content/plugins/kashi/' );
define( 'KASHI_FILE', KASHI_DIR . 'kashi.php' );

if ( ! is_readable( KASHI_DIR . 'generated/index.php' ) ) {
	fwrite( STDERR, "Run `node apps/wordpress/scripts/build.mjs` first (after npm run build).\n" );
	exit( 1 );
}

$GLOBALS['kashi_test_options'] = array();
$GLOBALS['kashi_test_locale']  = 'fa_IR';

function __( $text, $domain = 'default' ) { return $text; }
function esc_attr( $text ) { return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8' ); }
function esc_html( $text ) { return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8' ); }
function esc_url( $url ) { return (string) $url; }
function esc_url_raw( $url ) { return (string) $url; }
function wp_json_encode( $data ) { return json_encode( $data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ); }
function get_option( $name, $default = false ) { return $GLOBALS['kashi_test_options'][ $name ] ?? $default; }
function determine_locale() { return $GLOBALS['kashi_test_locale']; }
function get_locale() { return $GLOBALS['kashi_test_locale']; }
function did_action( $hook ) { return 0; }
function sanitize_key( $key ) { return preg_replace( '/[^a-z0-9_\-]/', '', strtolower( (string) $key ) ); }
function sanitize_text_field( $text ) { return trim( preg_replace( '/[\r\n\t ]+/', ' ', strip_tags( (string) $text ) ) ); }
function sanitize_hex_color( $color ) { return preg_match( '/^#([A-Fa-f0-9]{3}){1,2}$/', (string) $color ) ? $color : null; }
function wp_timezone() { return new DateTimeZone( 'Asia/Tehran' ); }
function wp_kses_allowed_html( $context ) {
	return array(
		'p'       => array(),
		'strong'  => array(),
		'section' => array( 'data-tab' => true ),
	);
}
/** Minimal kses: drops tags and attributes that are not allowed, like the real one. */
function wp_kses( $html, $allowed ) {
	return preg_replace_callback(
		'#<(/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>#',
		static function ( $m ) use ( $allowed ) {
			$tag = strtolower( $m[2] );
			if ( ! isset( $allowed[ $tag ] ) ) {
				return '';
			}
			if ( '/' === $m[1] ) {
				return '</' . $tag . '>';
			}
			$out = '<' . $tag;
			preg_match_all( '#([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*"([^"]*)")?#', $m[3], $attrs, PREG_SET_ORDER );
			foreach ( $attrs as $a ) {
				$name = strtolower( $a[1] );
				if ( isset( $allowed[ $tag ][ $name ] ) || 0 === strpos( $name, 'data-' ) ) {
					$out .= isset( $a[2] ) ? ' ' . $name . '="' . $a[2] . '"' : ' ' . $name;
				}
			}
			return $out . '>';
		},
		$html
	);
}
function shortcode_unautop( $text ) { return $text; }
function do_shortcode( $text ) { return $text; }

// Elementor stand-ins, enough to load the generated widget classes.
require __DIR__ . '/stubs-elementor.php';

require KASHI_DIR . 'includes/class-kashi-registry.php';
require KASHI_DIR . 'includes/class-kashi-settings.php';
require KASHI_DIR . 'includes/class-kashi-assets.php';
require KASHI_DIR . 'includes/class-kashi-composer.php';
require KASHI_DIR . 'includes/class-kashi-renderer.php';
require KASHI_DIR . 'includes/class-kashi-validation.php';
require KASHI_DIR . 'includes/class-kashi-fields.php';
require KASHI_DIR . 'includes/class-kashi-shortcodes.php';
require KASHI_DIR . 'includes/class-kashi-blocks.php';
require KASHI_DIR . 'includes/class-kashi-jalali.php';
require KASHI_DIR . 'includes/integrations/class-kashi-elementor-widget.php';
require KASHI_DIR . 'includes/integrations/class-kashi-woocommerce.php';
