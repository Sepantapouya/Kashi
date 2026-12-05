<?php
/**
 * Removes the plugin's settings when it is deleted. Order data (national IDs) stays with the orders.
 *
 * @package Kashi
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

delete_option( 'kashi_settings' );
