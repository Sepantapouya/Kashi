<?php
/**
 * Elementor: a “Kashi” category with one widget per element.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers the generated widgets (generated/elementor-widgets.php) with Elementor.
 */
final class Kashi_Elementor {

	/**
	 * Hooks.
	 */
	public static function init() {
		add_action( 'elementor/elements/categories_registered', array( __CLASS__, 'category' ) );
		add_action( 'elementor/widgets/register', array( __CLASS__, 'widgets' ) );
		// The editor preview adds widgets without a page load: keep Kashi there all the time.
		add_action( 'elementor/preview/enqueue_scripts', array( 'Kashi_Assets', 'enqueue' ) );
		add_action( 'elementor/preview/enqueue_styles', array( 'Kashi_Assets', 'enqueue' ) );
	}

	/**
	 * Adds the category at the top of the panel.
	 *
	 * @param \Elementor\Elements_Manager $manager Elements manager.
	 */
	public static function category( $manager ) {
		$manager->add_category(
			'kashi',
			array(
				'title' => __( 'Kashi', 'kashi' ),
				'icon'  => 'eicon-apps',
			)
		);
	}

	/**
	 * Registers every widget.
	 *
	 * @param \Elementor\Widgets_Manager $manager Widgets manager.
	 */
	public static function widgets( $manager ) {
		require_once __DIR__ . '/class-kashi-elementor-widget.php';
		$file = KASHI_DIR . 'generated/elementor-widgets.php';
		if ( ! is_readable( $file ) ) {
			return;
		}
		$classes = require_once $file;
		if ( ! is_array( $classes ) ) {
			return;
		}
		foreach ( $classes as $class ) {
			$manager->register( new $class() );
		}
	}
}
