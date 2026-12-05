<?php
/**
 * Plugin Name:       Kashi
 * Plugin URI:        https://kashi.sepantapouya.com/docs/wordpress/
 * Description:       Persian design system for WordPress: every Kashi web component as a block, shortcode and Elementor widget, Persian form fields with server-side validation, and WooCommerce checkout fields.
 * Version:           2.26.0
 * Requires at least: 6.5
 * Requires PHP:      8.1
 * Author:            Sepanta Pouya
 * Author URI:        https://sepantapouya.com
 * License:           MIT
 * License URI:       https://opensource.org/licenses/MIT
 * Text Domain:       kashi
 * Domain Path:       /languages
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

define( 'KASHI_FILE', __FILE__ );
define( 'KASHI_DIR', plugin_dir_path( __FILE__ ) );
define( 'KASHI_URL', plugin_dir_url( __FILE__ ) );

require_once KASHI_DIR . 'includes/class-kashi-plugin.php';

Kashi_Plugin::instance();
