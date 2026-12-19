<?php
/**
 * CSS, fonts and the web components script.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Loads Kashi only on pages that show a Kashi component.
 *
 * The script is the lazy CDN build of @kashi-ui/elements, shipped inside the plugin (nothing is loaded from
 * another site): it downloads the code of a component only when its tag is on the page. CSS works the same way: a small
 * core file (tokens and base) plus one file per component that is really on the page. Editors, where any component can
 * be dropped at any moment, get everything in one file.
 */
final class Kashi_Assets {

	const HANDLE = 'kashi';
	const ALL    = 'kashi-all';

	/**
	 * Hooks.
	 */
	public static function init() {
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'register' ), 5 );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'register' ), 5 );
		add_action( 'enqueue_block_assets', array( __CLASS__, 'register' ), 5 );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'early' ), 20 );
		// Block editor: inside the editor iframe, so blocks preview with the real components.
		add_action( 'enqueue_block_assets', array( __CLASS__, 'editor' ) );
	}

	/**
	 * Registers the handles (Elementor widgets and blocks list them as dependencies).
	 */
	public static function register() {
		if ( wp_style_is( self::HANDLE, 'registered' ) ) {
			return;
		}
		$ver  = Kashi_Registry::version();
		$deps = array();
		if ( 'inherit' !== Kashi_Settings::get( 'font' ) ) {
			wp_register_style( 'kashi-font', KASHI_URL . 'assets/vendor/css/font.css', array(), $ver );
			$deps[] = 'kashi-font';
		}
		wp_register_style( self::HANDLE, KASHI_URL . 'assets/vendor/css/kashi-core.css', $deps, $ver );
		wp_add_inline_style( self::HANDLE, self::inline_css() );
		wp_register_style( self::ALL, KASHI_URL . 'assets/vendor/css/kashi-wp.css', array( self::HANDLE ), $ver );

		// Every component's file is registered up front: Elementor enqueues cached widgets by handle, without asking them.
		foreach ( Kashi_Registry::css_list() as $file ) {
			wp_register_style( 'kashi-c-' . $file, KASHI_URL . 'assets/vendor/css/c/' . $file . '.css', array( self::HANDLE ), $ver );
		}

		wp_register_script( self::HANDLE, KASHI_URL . 'assets/js/kashi.js', array(), $ver, array( 'in_footer' => true ) );
		wp_add_inline_script(
			self::HANDLE,
			'window.kashiWP = ' . wp_json_encode(
				array(
					'elements' => KASHI_URL . 'assets/vendor/elements/kashi-elements.js?ver=' . rawurlencode( $ver ),
					'locale'   => Kashi_Registry::is_persian() ? 'fa' : 'en',
				)
			) . ';',
			'before'
		);

		if ( Kashi_Settings::get( 'font_site' ) && 'inherit' !== Kashi_Settings::get( 'font' ) ) {
			wp_enqueue_style( 'kashi-font' );
			wp_add_inline_style( 'kashi-font', 'body{font-family:' . self::font_stack() . ';}' );
		}
	}

	/**
	 * Font stack from the settings.
	 *
	 * @return string
	 */
	private static function font_stack() {
		return 'vazirmatn' === Kashi_Settings::get( 'font' ) ? '"Vazirmatn", Tahoma, system-ui, sans-serif' : '"Kashi", Tahoma, system-ui, sans-serif';
	}

	/**
	 * Brand color from the settings, or null for Kashi's own.
	 *
	 * @return array{value: string, hex: string}|null CSS value and its hex (for contrast).
	 */
	public static function brand() {
		$source = Kashi_Settings::get( 'brand_source' );
		if ( 'kashi' === $source ) {
			return null;
		}
		$hex = sanitize_hex_color( (string) Kashi_Settings::get( 'brand_color' ) );
		$hex = $hex ? $hex : '#0b8077';
		if ( 'elementor' !== $source ) {
			return array(
				'value' => $hex,
				'hex'   => $hex,
			);
		}
		return array(
			'value' => 'var(--e-global-color-primary, ' . $hex . ')',
			'hex'   => self::elementor_primary( $hex ),
		);
	}

	/**
	 * Hex of Elementor's primary global color.
	 *
	 * @param string $fallback Hex when Elementor or the color is missing.
	 * @return string
	 */
	private static function elementor_primary( $fallback ) {
		if ( ! class_exists( '\\Elementor\\Plugin' ) || empty( \Elementor\Plugin::$instance->kits_manager ) ) {
			return $fallback;
		}
		$colors = \Elementor\Plugin::$instance->kits_manager->get_current_settings( 'system_colors' );
		foreach ( is_array( $colors ) ? $colors : array() as $color ) {
			if ( isset( $color['_id'], $color['color'] ) && 'primary' === $color['_id'] ) {
				return (string) $color['color'];
			}
		}
		return $fallback;
	}

	/**
	 * Whether dark text reads better than white on a color (WCAG relative luminance).
	 *
	 * @param string $hex Color such as #ffd400.
	 * @return bool
	 */
	public static function needs_dark_text( $hex ) {
		$hex = ltrim( (string) $hex, '#' );
		if ( 3 === strlen( $hex ) ) {
			$hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
		}
		if ( ! preg_match( '/^[0-9a-f]{6}/i', $hex ) ) {
			return false;
		}
		$light = 0;
		foreach ( array( 0.2126, 0.7152, 0.0722 ) as $i => $weight ) {
			$c      = hexdec( substr( $hex, 2 * $i, 2 ) ) / 255;
			$light += $weight * ( $c <= 0.04045 ? $c / 12.92 : pow( ( $c + 0.055 ) / 1.055, 2.4 ) );
		}
		// White keeps at least 3:1 up to 0.3; above it dark text is clearly better.
		return $light > 0.3;
	}

	/**
	 * Brand color and font as token overrides.
	 *
	 * @return string
	 */
	public static function inline_css() {
		$css  = array();
		$font = Kashi_Settings::get( 'font' );
		if ( 'inherit' === $font ) {
			$css[] = '--k-font-sans: inherit;';
		} elseif ( 'vazirmatn' === $font ) {
			$css[] = '--k-font-sans: ' . self::font_stack() . ';';
		}
		$brand = self::brand();
		if ( $brand ) {
			$css[] = '--kashi-wp-brand: ' . $brand['value'] . ';';
			// The same scale as .kashi-brand in kashi-core.css: 600 is the chosen color itself, since buttons use it.
			$steps = array(
				'50'  => 'white 92%',
				'100' => 'white 84%',
				'200' => 'white 68%',
				'300' => 'white 48%',
				'400' => 'white 28%',
				'500' => 'white 12%',
				'600' => '',
				'700' => 'black 14%',
				'800' => 'black 30%',
				'900' => 'black 45%',
				'950' => 'black 62%',
			);
			foreach ( $steps as $step => $mix ) {
				$css[] = '--k-brand-' . $step . ': ' . ( $mix ? 'color-mix(in oklab, var(--kashi-wp-brand), ' . $mix . ')' : 'var(--kashi-wp-brand)' ) . ';';
			}
			// Tokens that light and dark themes set again on every Kashi root.
			$root = '--k-chart-1: var(--k-brand-600);' . ( self::needs_dark_text( $brand['hex'] ) ? '--k-text-on-brand: #0b0d12;' : '' );
			return ':root{' . implode( '', $css ) . '}:root,[data-theme]{' . $root . '}';
		}
		return $css ? ':root{' . implode( '', $css ) . '}' : '';
	}

	/**
	 * Enqueues Kashi for this page. Called by every renderer; safe to call many times.
	 *
	 * @param string[] $files Component CSS files this page needs (names in assets/vendor/css/c/).
	 */
	public static function enqueue( $files = array() ) {
		if ( ! did_action( 'init' ) ) {
			return;
		}
		self::register();
		wp_enqueue_style( self::HANDLE );
		wp_enqueue_script( self::HANDLE );
		if ( wp_style_is( self::ALL, 'enqueued' ) ) {
			return;
		}
		foreach ( self::component_handles( $files ) as $handle ) {
			wp_enqueue_style( $handle );
		}
	}

	/**
	 * Style handles of component CSS files.
	 *
	 * @param string[] $files File names without .css.
	 * @return string[]
	 */
	public static function component_handles( $files ) {
		return array_map(
			static function ( $file ) {
				return 'kashi-c-' . $file;
			},
			array_values( $files )
		);
	}

	/**
	 * Every component's CSS in one file, for editors.
	 */
	public static function enqueue_all() {
		self::enqueue();
		wp_enqueue_style( self::ALL );
	}

	/**
	 * Enqueues in <head> when the main post already shows a Kashi block or shortcode, so CSS is not printed late.
	 */
	public static function early() {
		if ( ! is_singular() ) {
			return;
		}
		$post = get_post();
		if ( ! $post ) {
			return;
		}
		$content = (string) $post->post_content;
		if ( ! preg_match_all( '~<!-- wp:kashi/([a-z0-9-]+)|\[kashi-([a-z0-9-]+)~', $content, $m ) ) {
			return;
		}
		$files = Kashi_Registry::css_files( '', $content );
		foreach ( array_unique( array_filter( array_merge( $m[1], $m[2] ) ) ) as $slug ) {
			$files = array_merge( $files, Kashi_Registry::css_files( 'kashi-' . $slug ) );
		}
		self::enqueue( array_unique( $files ) );
	}

	/**
	 * Inside the block editor iframe.
	 */
	public static function editor() {
		if ( is_admin() ) {
			self::enqueue_all();
		}
	}
}
