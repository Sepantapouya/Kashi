<?php
/**
 * The list of Kashi elements, generated from @kashi-ui/elements/manifest.json.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Reads generated/index.php (a light list, loaded on every page that needs it) and generated/elements/<slug>.php (one
 * full definition at a time). Nothing here names a component: a new element in the manifest becomes a block, a
 * shortcode and an Elementor widget on the next build.
 */
final class Kashi_Registry {

	/**
	 * Light list, keyed by tag.
	 *
	 * @var array<string, array>|null
	 */
	private static $index = null;

	/**
	 * Full definitions read so far, keyed by tag.
	 *
	 * @var array<string, array>
	 */
	private static $elements = array();

	/**
	 * A generated file's array, or an empty one.
	 *
	 * @param string $file File name inside generated/.
	 * @return array
	 */
	private static function load( $file ) {
		$path = KASHI_DIR . 'generated/' . $file;
		return is_readable( $path ) ? (array) require $path : array();
	}

	/**
	 * Slug, title, group, attribute names and CSS files of every element, keyed by tag.
	 *
	 * @return array<string, array>
	 */
	public static function index() {
		if ( null === self::$index ) {
			self::$index = self::load( 'index.php' );
		}
		return self::$index;
	}

	/**
	 * Every full definition, keyed by tag. Only for admin screens that show all of them.
	 *
	 * @return array<string, array>
	 */
	public static function all() {
		$all = array();
		foreach ( array_keys( self::index() ) as $tag ) {
			$all[ $tag ] = self::get( $tag );
		}
		return $all;
	}

	/**
	 * One full definition, or null when the tag is not a Kashi element.
	 *
	 * @param string $tag Tag name such as kashi-mobile.
	 * @return array|null
	 */
	public static function get( $tag ) {
		if ( ! isset( self::$elements[ $tag ] ) ) {
			$index = self::index();
			if ( ! isset( $index[ $tag ] ) ) {
				return null;
			}
			self::$elements[ $tag ] = self::load( 'elements/' . $index[ $tag ]['slug'] . '.php' );
		}
		return self::$elements[ $tag ];
	}

	/**
	 * Element groups (Elementor categories and the switches in the settings): ID => label and help.
	 *
	 * @return array<string, array>
	 */
	public static function groups() {
		static $groups = null;
		if ( null === $groups ) {
			$groups = self::load( 'groups.php' );
		}
		return $groups;
	}

	/**
	 * Colors of the Style tab: ID => label and the CSS variables it sets.
	 *
	 * @return array<string, array>
	 */
	public static function tokens() {
		static $tokens = null;
		if ( null === $tokens ) {
			$tokens = self::load( 'tokens.php' );
		}
		return $tokens;
	}

	/**
	 * Whether the group of an element is on in the settings. A group that is off only leaves the editors' lists:
	 * elements already on a page keep working.
	 *
	 * @param string $tag Tag name.
	 * @return bool
	 */
	public static function enabled( $tag ) {
		$index = self::index();
		return isset( $index[ $tag ] ) && ! in_array( $index[ $tag ]['group'], (array) Kashi_Settings::get( 'groups_off' ), true );
	}

	/**
	 * Names of every file in assets/vendor/css/c/.
	 *
	 * @return string[]
	 */
	public static function css_list() {
		$files = array();
		foreach ( self::index() as $item ) {
			$files += array_flip( explode( ' ', $item['css'] ) );
		}
		return array_keys( $files );
	}

	/**
	 * CSS files (names in assets/vendor/css/c/) an element and the HTML inside it need.
	 *
	 * @param string $tag     Tag name, or '' for only the HTML.
	 * @param string $content Inner HTML.
	 * @return string[]
	 */
	public static function css_files( $tag, $content = '' ) {
		static $classes = null;
		$index          = self::index();
		$files          = isset( $index[ $tag ] ) ? explode( ' ', $index[ $tag ]['css'] ) : array();
		if ( '' !== $content ) {
			if ( null === $classes ) {
				$classes = self::load( 'css.php' );
			}
			preg_match_all( '/(?<![\w-])k-([a-z0-9]+(?:-[a-z0-9]+)*)/', $content, $m );
			foreach ( array_unique( $m[1] ) as $name ) {
				if ( isset( $classes[ $name ] ) ) {
					$files[] = $classes[ $name ];
				}
			}
			preg_match_all( '/<(kashi-[a-z-]+)/', $content, $m );
			foreach ( array_unique( $m[1] ) as $inner ) {
				if ( isset( $index[ $inner ] ) ) {
					$files = array_merge( $files, explode( ' ', $index[ $inner ]['css'] ) );
				}
			}
		}
		return array_values( array_unique( $files ) );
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
			'class'  => true,
			'id'     => true,
			'slot'   => true,
			'style'  => true,
			'hidden' => true,
			'data-*' => true,
		);
		foreach ( self::index() as $tag => $item ) {
			$attrs = $common;
			foreach ( array_filter( explode( ' ', $item['attrs'] ) ) as $name ) {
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
				'data-*'   => true,
			);
		}
		$allowed['button'] = array_merge(
			isset( $allowed['button'] ) ? $allowed['button'] : array(),
			array(
				'type'   => true,
				'value'  => true,
				'name'   => true,
				'data-*' => true,
			)
		);
		return $allowed;
	}
}
