<?php
/**
 * Turns an element definition plus values into HTML.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * One renderer for blocks, shortcodes and Elementor widgets, so all three print the same markup.
 */
final class Kashi_Renderer {

	/**
	 * HTML of one Kashi element.
	 *
	 * Only attributes the element declares are printed; values are escaped, inner HTML goes through
	 * wp_kses() with the Kashi tags allowed, and JSON properties are limited to the element's own properties.
	 *
	 * @param string $tag     Element tag, e.g. kashi-date-picker.
	 * @param array  $values  Attribute values keyed by attribute name. true prints a boolean attribute.
	 * @param string $content Inner HTML.
	 * @param string $props   JSON object of JavaScript-only properties (columns, rows, options…).
	 * @param array  $extra   Extra attributes for the element itself (class, id).
	 * @param bool   $built   Whether $content comes from Kashi_Composer, which has already escaped it.
	 * @return string
	 */
	public static function render( $tag, array $values, $content = '', $props = '', array $extra = array(), $built = false ) {
		$def = Kashi_Registry::get( $tag );
		if ( ! $def ) {
			return '';
		}
		$html = '<' . $tag;
		foreach ( $def['attributes'] as $name => $attr ) {
			if ( ! array_key_exists( $name, $values ) ) {
				continue;
			}
			$value = $values[ $name ];
			if ( 'boolean' === $attr['type'] ) {
				if ( self::truthy( $value ) ) {
					$html .= ' ' . $name;
				}
				continue;
			}
			if ( 'onoff' === $attr['type'] ) {
				// On by itself; only attr="false" turns it off.
				if ( '' !== $value && ! self::truthy( $value ) ) {
					$html .= ' ' . $name . '="false"';
				}
				continue;
			}
			if ( is_bool( $value ) ) {
				$value = $value ? '' : null;
			}
			if ( null === $value || ( '' === $value && 'select' === $attr['type'] ) ) {
				continue;
			}
			if ( is_array( $value ) ) {
				$value = wp_json_encode( $value );
			}
			$value = (string) $value;
			if ( '' === $value && '' === (string) $attr['default'] ) {
				continue;
			}
			$html .= ' ' . $name . '="' . esc_attr( $value ) . '"';
		}
		foreach ( array( 'class', 'id' ) as $name ) {
			if ( ! empty( $extra[ $name ] ) ) {
				$html .= ' ' . $name . '="' . esc_attr( $extra[ $name ] ) . '"';
			}
		}
		$html .= self::theme_attrs();
		$json  = self::props( $def, $props );
		if ( '' !== $json ) {
			$html .= ' data-kashi-props="' . esc_attr( $json ) . '"';
		}
		$html .= '>';
		if ( '' !== (string) $content ) {
			$html .= $built ? (string) $content : wp_kses( (string) $content, Kashi_Registry::allowed_html() );
		}
		$html .= '</' . $tag . '>';

		Kashi_Assets::enqueue( Kashi_Registry::css_files( $tag, (string) $content ) );
		return $html;
	}

	/**
	 * Theme attributes of every Kashi root.
	 *
	 * @return string
	 */
	public static function theme_attrs() {
		$theme = Kashi_Settings::get( 'theme' );
		return ' data-theme="' . esc_attr( 'dark' === $theme ? 'dark' : 'light' ) . '"' . ( 'auto' === $theme ? ' data-kashi-auto-theme' : '' );
	}

	/**
	 * Whether a stored value means "on" (true, 'yes' from Elementor, 'true', '1' or the attribute name from a shortcode).
	 *
	 * @param mixed $value Raw value.
	 * @return bool
	 */
	public static function truthy( $value ) {
		if ( is_bool( $value ) ) {
			return $value;
		}
		$value = strtolower( trim( (string) $value ) );
		return ! in_array( $value, array( '', '0', 'false', 'no', 'off' ), true );
	}

	/**
	 * Validated JSON of the element's JavaScript-only properties.
	 *
	 * @param array        $def   Element definition.
	 * @param string|array $props JSON text or decoded array.
	 * @return string JSON, or '' when empty or invalid.
	 */
	public static function props( $def, $props ) {
		if ( empty( $props ) || empty( $def['properties'] ) ) {
			return '';
		}
		$data = is_array( $props ) ? $props : json_decode( (string) $props, true );
		if ( ! is_array( $data ) ) {
			return '';
		}
		$data = array_intersect_key( $data, array_flip( $def['properties'] ) );
		return $data ? (string) wp_json_encode( $data ) : '';
	}
}
