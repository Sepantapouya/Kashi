<?php
/**
 * One dynamic block per element: kashi/date-picker.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers a server-rendered block for each element. The editor script (assets/js/blocks.js) builds the
 * sidebar controls and the live preview from the same definitions, so it never names a component either.
 */
final class Kashi_Blocks {

	/**
	 * Hooks.
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register' ) );
		add_filter( 'block_categories_all', array( __CLASS__, 'category' ) );
	}

	/**
	 * Block name of a tag: kashi-date-picker → kashi/date-picker.
	 *
	 * @param array $def Element definition.
	 * @return string
	 */
	public static function name( $def ) {
		return 'kashi/' . $def['slug'];
	}

	/**
	 * Block attribute types for an element: the element's attributes plus inner HTML and JSON properties.
	 *
	 * @param array $def Element definition.
	 * @return array
	 */
	public static function attributes( $def ) {
		$attrs = array();
		foreach ( $def['attributes'] as $name => $attr ) {
			$attrs[ $name ] = array(
				'type'    => 'boolean' === $attr['type'] ? 'boolean' : 'string',
				'default' => 'boolean' === $attr['type'] ? (bool) $attr['default'] : (string) $attr['default'],
			);
		}
		$attrs['kashiContent'] = array(
			'type'    => 'string',
			'default' => (string) $def['content'],
		);
		$attrs['kashiProps']   = array(
			'type'    => 'string',
			'default' => '',
		);
		return $attrs;
	}

	/**
	 * Registers the editor script and every block.
	 */
	public static function register() {
		$elements = Kashi_Registry::all();
		if ( ! $elements ) {
			return;
		}
		wp_register_script(
			'kashi-blocks',
			KASHI_URL . 'assets/js/blocks.js',
			array( 'wp-blocks', 'wp-block-editor', 'wp-components', 'wp-element' ),
			Kashi_Registry::version(),
			array( 'in_footer' => true )
		);
		$data = array();
		foreach ( $elements as $tag => $def ) {
			$attributes = array();
			foreach ( $def['attributes'] as $name => $attr ) {
				$attributes[ $name ] = array(
					'type'    => $attr['type'],
					'options' => isset( $attr['options'] ) ? $attr['options'] : array(),
					'help'    => Kashi_Registry::help( $attr ),
				);
			}
			$data[] = array(
				'name'       => self::name( $def ),
				'tag'        => $tag,
				'title'      => $def['title'],
				'summary'    => Kashi_Registry::summary( $def ),
				'docs'       => $def['docs'],
				'attributes' => $attributes,
				'properties' => $def['properties'],
				'example'    => (string) $def['content'],
			);
		}
		wp_add_inline_script(
			'kashi-blocks',
			'window.kashiBlocks = ' . wp_json_encode(
				array(
					'blocks'  => $data,
					'theme'   => Kashi_Settings::get( 'theme' ),
					'strings' => array(
						'attributes'  => __( 'Attributes', 'kashi' ),
						'advanced'    => __( 'Content and data', 'kashi' ),
						'content'     => __( 'Inner HTML', 'kashi' ),
						'contentHelp' => __( 'Children of the component, e.g. the sections of tabs or the text of a button.', 'kashi' ),
						'props'       => __( 'JavaScript properties (JSON)', 'kashi' ),
						/* translators: %s: comma-separated property names such as columns, rows */
						'propsHelp'   => __( 'An object with any of: %s', 'kashi' ),
						'docs'        => __( 'Docs', 'kashi' ),
					),
				)
			) . ';',
			'before'
		);

		foreach ( $elements as $tag => $def ) {
			register_block_type(
				self::name( $def ),
				array(
					'api_version'     => 3,
					'title'           => $def['title'],
					'description'     => Kashi_Registry::summary( $def ),
					'category'        => 'kashi',
					'keywords'        => array( 'kashi', $def['slug'], $tag ),
					'attributes'      => self::attributes( $def ),
					'supports'        => array(
						'html'      => false,
						'align'     => array( 'wide', 'full' ),
						'className' => true,
					),
					// CSS and the components load from render(), only on pages that show a Kashi block.
					'editor_script'   => 'kashi-blocks',
					'render_callback' => static function ( $attributes ) use ( $tag ) {
						return Kashi_Blocks::render( $tag, $attributes );
					},
				)
			);
		}
	}

	/**
	 * Inner HTML of a block. A new block starts with the docs example as its content; once JSON properties are set
	 * and that example is left untouched, it is dropped, since components such as the data table prefer light-DOM
	 * children over their columns and rows.
	 *
	 * @param array  $def     Element definition.
	 * @param string $content The block's inner HTML.
	 * @param string $props   The block's JSON properties.
	 * @return string
	 */
	public static function content( $def, $content, $props ) {
		if ( '' !== trim( (string) $props ) && trim( (string) $content ) === trim( (string) $def['content'] ) ) {
			return '';
		}
		return (string) $content;
	}

	/**
	 * Front-end HTML of a block.
	 *
	 * @param string $tag        Element tag.
	 * @param array  $attributes Block attributes.
	 * @return string
	 */
	public static function render( $tag, $attributes ) {
		$def = Kashi_Registry::get( $tag );
		if ( ! $def ) {
			return '';
		}
		$values  = array_intersect_key( $attributes, $def['attributes'] );
		$props   = isset( $attributes['kashiProps'] ) ? $attributes['kashiProps'] : '';
		$content = isset( $attributes['kashiContent'] ) ? $attributes['kashiContent'] : '';
		$inner   = Kashi_Renderer::render( $tag, $values, self::content( $def, $content, $props ), $props );
		$wrapper = get_block_wrapper_attributes( array( 'class' => 'kashi-block kashi-block--' . $def['slug'] ) );
		return '<div ' . $wrapper . '>' . $inner . '</div>';
	}

	/**
	 * Adds the “Kashi” category to the inserter.
	 *
	 * @param array $categories Existing categories.
	 * @return array
	 */
	public static function category( $categories ) {
		array_unshift(
			$categories,
			array(
				'slug'  => 'kashi',
				'title' => __( 'Kashi', 'kashi' ),
				'icon'  => null,
			)
		);
		return $categories;
	}
}
