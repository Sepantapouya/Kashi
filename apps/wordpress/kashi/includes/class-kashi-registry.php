<?php
/**
 * The list of Kashi elements, generated from @kashi-ui/elements/manifest.json.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Reads generated/elements.php. Nothing here names a component: a new element in the
 * manifest becomes a block, a shortcode and an Elementor widget on the next build.
 */
final class Kashi_Registry {

	/**
	 * Cached definitions, keyed by tag.
	 *
	 * @var array<string, array>|null
	 */
	private static $elements = null;

	/**
	 * Every element definition, keyed by tag (kashi-date-picker).
	 *
	 * @return array<string, array>
	 */
	public static function all() {
		if ( null === self::$elements ) {
			$file           = KASHI_DIR . 'generated/elements.php';
			self::$elements = is_readable( $file ) ? (array) require $file : array();
		}
		return self::$elements;
	}

	/**
	 * One element, or null when the tag is not a Kashi element.
	 *
	 * @param string $tag Tag name such as kashi-mobile.
	 * @return array|null
	 */
	public static function get( $tag ) {
		$all = self::all();
		return isset( $all[ $tag ] ) ? $all[ $tag ] : null;
	}

	/**
	 * Version of @kashi-ui/elements the plugin was built from.
	 *
	 * @return string
	 */
	public static function version() {
		$file = KASHI_DIR . 'generated/version.php';
		return is_readable( $file ) ? (string) require $file : '0';
	}

	/**
	 * Persian summary of an element, shown only when the site speaks Persian (the docs it comes from are Persian).
	 *
	 * @param array $def Element definition.
	 * @return string
	 */
	public static function summary( $def ) {
		return self::is_persian() ? (string) $def['summary'] : '';
	}

	/**
	 * Persian help text of an attribute, under the same rule as summary().
	 *
	 * @param array $attr Attribute definition.
	 * @return string
	 */
	public static function help( $attr ) {
		return self::is_persian() ? (string) $attr['help'] : '';
	}

	/**
	 * Whether the current admin/user locale is Persian.
	 *
	 * @return bool
	 */
	public static function is_persian() {
		$locale = function_exists( 'determine_locale' ) ? determine_locale() : get_locale();
		return 0 === strpos( (string) $locale, 'fa' );
	}

	/**
	 * Tags allowed in the inner HTML of an element, for wp_kses(): post HTML plus every Kashi element with its own attributes.
	 *
	 * @return array
	 */
	public static function allowed_html() {
		static $allowed = null;
		if ( null !== $allowed ) {
			return $allowed;
		}
		$allowed = wp_kses_allowed_html( 'post' );
		$common  = array(
			'class'      => true,
			'id'         => true,
			'slot'       => true,
			'style'      => true,
			'hidden'     => true,
			'data-theme' => true,
		);
		foreach ( self::all() as $tag => $def ) {
			$attrs = $common;
			foreach ( array_keys( $def['attributes'] ) as $name ) {
				$attrs[ $name ] = true;
			}
			$allowed[ $tag ] = $attrs;
		}
		foreach ( array( 'option', 'optgroup' ) as $tag ) {
			$allowed[ $tag ] = array(
				'value'    => true,
				'label'    => true,
				'selected' => true,
				'disabled' => true,
			);
		}
		$allowed['button'] = array_merge(
			isset( $allowed['button'] ) ? $allowed['button'] : array(),
			array(
				'type'  => true,
				'value' => true,
				'name'  => true,
			)
		);
		return $allowed;
	}
}
