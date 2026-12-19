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
		add_action( 'admin_init', array( __CLASS__, 'refresh_cache' ) );
		add_action( 'update_option_' . Kashi_Settings::OPTION, array( __CLASS__, 'clear_cache' ) );
		// The editor preview adds widgets without a page load: keep Kashi there all the time.
		add_action( 'elementor/preview/enqueue_scripts', array( 'Kashi_Assets', 'enqueue_all' ) );
		add_action( 'elementor/preview/enqueue_styles', array( 'Kashi_Assets', 'enqueue_all' ) );
	}

	/**
	 * Elementor keeps the HTML of widgets; after an update of Kashi that HTML is from the old version.
	 */
	public static function refresh_cache() {
		$version = Kashi_Registry::version();
		if ( get_option( 'kashi_elementor_version' ) !== $version ) {
			self::clear_cache();
			update_option( 'kashi_elementor_version', $version, false );
		}
	}

	/**
	 * Drops Elementor's cached HTML and CSS.
	 */
	public static function clear_cache() {
		if ( class_exists( '\\Elementor\\Plugin' ) && ! empty( \Elementor\Plugin::$instance->files_manager ) ) {
			\Elementor\Plugin::$instance->files_manager->clear_cache();
		}
	}

	/**
	 * One panel category per group that is on.
	 *
	 * @param \Elementor\Elements_Manager $manager Elements manager.
	 */
	public static function category( $manager ) {
		$off = (array) Kashi_Settings::get( 'groups_off' );
		foreach ( Kashi_Registry::groups() as $id => $group ) {
			if ( ! in_array( $id, $off, true ) ) {
				$manager->add_category(
					'kashi-' . $id,
					array(
						'title' => $group['label'],
						'icon'  => 'eicon-apps',
					)
				);
			}
		}
	}

	/**
	 * Saved Elementor data of the page open in the editor, or '' outside it.
	 *
	 * @return string
	 */
	private static function edited_data() {
		// phpcs:disable WordPress.Security.NonceVerification.Recommended, WordPress.Security.NonceVerification.Missing -- Only reads which page is open; Elementor checks the nonce.
		$id = 0;
		foreach ( array( 'editor_post_id', 'initial_document_id', 'post', 'elementor-preview' ) as $key ) {
			if ( isset( $_REQUEST[ $key ] ) && is_scalar( $_REQUEST[ $key ] ) ) {
				$id = absint( $_REQUEST[ $key ] );
				break;
			}
		}
		// phpcs:enable
		return $id ? (string) wp_json_encode( get_post_meta( $id, '_elementor_data', true ) ) : '';
	}

	/**
	 * Registers the widgets. Visitors' pages get all of them (they cost nothing until used); the editor downloads the
	 * controls of every registered widget, so there only the groups that are on and widgets already on the page count.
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
		$off  = is_admin() && Kashi_Settings::get( 'groups_off' );
		$data = $off ? self::edited_data() : '';
		foreach ( $classes as $tag => $class ) {
			if ( ! $off || Kashi_Registry::enabled( $tag ) || preg_match( '/\b' . preg_quote( $tag, '/' ) . '(?![\w-])/', $data ) ) {
				$manager->register( new $class() );
			}
		}
	}
}
