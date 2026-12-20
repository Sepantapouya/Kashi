<?php
/**
 * One shortcode per element: [kashi-date-picker label="…" holidays].
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers a shortcode named after each element tag.
 */
final class Kashi_Shortcodes {

	/**
	 * Hooks.
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register' ) );
	}

	/**
	 * Registers every shortcode.
	 */
	public static function register() {
		foreach ( array_keys( Kashi_Registry::index() ) as $tag ) {
			add_shortcode( $tag, array( __CLASS__, 'render' ) );
		}
	}

	/**
	 * Shortcode callback.
	 *
	 * Attributes are the element's own attribute names. A bare word ([kashi-date-picker holidays]) turns a boolean on.
	 * props='{"rows":[…]}' sets JavaScript-only properties.
	 *
	 * @param array|string $atts    Shortcode attributes.
	 * @param string|null  $content Enclosed content.
	 * @param string       $tag     Shortcode name, which is the element tag.
	 * @return string
	 */
	public static function render( $atts, $content, $tag ) {
		$def = Kashi_Registry::get( $tag );
		if ( ! $def ) {
			return '';
		}
		$atts   = is_array( $atts ) ? $atts : array();
		$values = array();
		$extra  = array();
		$props  = '';
		foreach ( $atts as $key => $value ) {
			if ( is_int( $key ) ) {
				// [kashi-switch checked] → positional "checked".
				$key   = strtolower( (string) $value );
				$value = true;
			}
			$key = strtolower( (string) $key );
			if ( 'props' === $key ) {
				$props = (string) $value;
			} elseif ( 'class' === $key || 'id' === $key ) {
				$extra[ $key ] = (string) $value;
			} elseif ( isset( $def['attributes'][ $key ] ) ) {
				$values[ $key ] = $value;
			}
		}
		$inner = null === $content ? '' : do_shortcode( shortcode_unautop( trim( (string) $content ) ) );
		return Kashi_Renderer::render( $tag, $values, $inner, $props, $extra );
	}
}
