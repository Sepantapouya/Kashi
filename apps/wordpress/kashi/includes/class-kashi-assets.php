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
 * another site): it downloads the code of a component only when its tag is on the page.
 */
final class Kashi_Assets {

	const HANDLE = 'kashi';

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
		wp_register_style( self::HANDLE, KASHI_URL . 'assets/vendor/css/kashi-wp.css', $deps, $ver );
		wp_add_inline_style( self::HANDLE, self::inline_css() );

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
		$source = Kashi_Settings::get( 'brand_source' );
		if ( 'kashi' !== $source ) {
			$hex   = sanitize_hex_color( (string) Kashi_Settings::get( 'brand_color' ) );
			$hex   = $hex ? $hex : '#0b8077';
			$base  = 'elementor' === $source ? 'var(--e-global-color-primary, ' . $hex . ')' : $hex;
			$css[] = '--kashi-wp-brand: ' . $base . ';';
			// The 50…950 scale from one color: lighter steps mix with white, darker ones with black.
			$steps = array(
				'50'  => 'white 90%',
				'100' => 'white 80%',
				'200' => 'white 62%',
				'300' => 'white 42%',
				'400' => 'white 22%',
				'500' => '',
				'600' => 'black 15%',
				'700' => 'black 30%',
				'800' => 'black 45%',
				'900' => 'black 58%',
				'950' => 'black 70%',
			);
			foreach ( $steps as $step => $mix ) {
				$css[] = '--k-brand-' . $step . ': ' . ( $mix ? 'color-mix(in oklab, var(--kashi-wp-brand), ' . $mix . ')' : 'var(--kashi-wp-brand)' ) . ';';
			}
		}
		return $css ? ':root{' . implode( '', $css ) . '}' : '';
	}

	/**
	 * Enqueues Kashi for this page. Called by every renderer; safe to call many times.
	 */
	public static function enqueue() {
		if ( ! did_action( 'init' ) ) {
			return;
		}
		self::register();
		wp_enqueue_style( self::HANDLE );
		wp_enqueue_script( self::HANDLE );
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
		if ( false !== strpos( $content, '<!-- wp:kashi/' ) || false !== strpos( $content, '[kashi-' ) ) {
			self::enqueue();
		}
	}

	/**
	 * Inside the block editor iframe.
	 */
	public static function editor() {
		if ( is_admin() ) {
			self::enqueue();
		}
	}
}
