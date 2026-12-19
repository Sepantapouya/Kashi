<?php
/**
 * Plugin bootstrap.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Loads every part of the plugin and wires the hooks.
 */
final class Kashi_Plugin {

	/**
	 * Singleton.
	 *
	 * @var Kashi_Plugin|null
	 */
	private static $instance = null;

	/**
	 * The one instance.
	 *
	 * @return Kashi_Plugin
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Loads the files and registers hooks.
	 */
	private function __construct() {
		$dir = KASHI_DIR . 'includes/';
		require_once $dir . 'class-kashi-registry.php';
		require_once $dir . 'class-kashi-settings.php';
		require_once $dir . 'class-kashi-assets.php';
		require_once $dir . 'class-kashi-renderer.php';
		require_once $dir . 'class-kashi-validation.php';
		require_once $dir . 'class-kashi-fields.php';
		require_once $dir . 'class-kashi-composer.php';
		require_once $dir . 'class-kashi-shortcodes.php';
		require_once $dir . 'class-kashi-blocks.php';

		add_action( 'init', array( $this, 'load_textdomain' ), 0 );

		Kashi_Settings::init();
		Kashi_Assets::init();
		Kashi_Shortcodes::init();
		Kashi_Blocks::init();

		add_action( 'plugins_loaded', array( $this, 'integrations' ) );
	}

	/**
	 * Loads translations shipped with the plugin (wordpress.org language packs win when present).
	 */
	public function load_textdomain() {
		load_plugin_textdomain( 'kashi', false, dirname( plugin_basename( KASHI_FILE ) ) . '/languages' );
	}

	/**
	 * Integrations with other plugins, loaded only when those plugins are active.
	 */
	public function integrations() {
		$dir = KASHI_DIR . 'includes/integrations/';
		if ( did_action( 'elementor/loaded' ) ) {
			require_once $dir . 'class-kashi-elementor.php';
			Kashi_Elementor::init();
		}
		if ( defined( 'WPCF7_VERSION' ) ) {
			require_once $dir . 'class-kashi-cf7.php';
			Kashi_CF7::init();
		}
		if ( defined( 'ELEMENTOR_PRO_VERSION' ) ) {
			require_once $dir . 'class-kashi-elementor-forms.php';
			Kashi_Elementor_Forms::init();
		}
		if ( class_exists( 'WooCommerce' ) ) {
			require_once $dir . 'class-kashi-woocommerce.php';
			Kashi_WooCommerce::init();
		}
	}
}
