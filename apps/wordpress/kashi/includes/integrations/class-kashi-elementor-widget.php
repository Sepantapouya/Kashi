<?php
/**
 * Base class of every Kashi Elementor widget.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;
use Elementor\Widget_Base;

/**
 * Builds its controls and its output from the element definition named by the subclass's KASHI_TAG.
 * The subclasses are generated, one per element, in generated/elementor-widgets.php.
 */
abstract class Kashi_Elementor_Widget extends Widget_Base {

	const KASHI_TAG = '';

	/**
	 * Element definition.
	 *
	 * @return array
	 */
	protected function kashi() {
		$def = Kashi_Registry::get( static::KASHI_TAG );
		return $def ? $def : array(
			'tag'        => static::KASHI_TAG,
			'slug'       => static::KASHI_TAG,
			'title'      => static::KASHI_TAG,
			'summary'    => '',
			'docs'       => '',
			'attributes' => array(),
			'properties' => array(),
			'content'    => '',
		);
	}

	/**
	 * Control ID of an attribute: invalid-message → kashi_invalid_message (Elementor keys must not clash with its own settings).
	 *
	 * @param string $name Attribute name.
	 * @return string
	 */
	public static function control_id( $name ) {
		return 'kashi_' . str_replace( '-', '_', $name );
	}

	/**
	 * Widget name, the element tag.
	 *
	 * @return string
	 */
	public function get_name() {
		return static::KASHI_TAG;
	}

	/**
	 * Panel title.
	 *
	 * @return string
	 */
	public function get_title() {
		$def = $this->kashi();
		return $def['title'];
	}

	/**
	 * Panel icon.
	 *
	 * @return string
	 */
	public function get_icon() {
		return 'eicon-apps';
	}

	/**
	 * Panel category.
	 *
	 * @return string[]
	 */
	public function get_categories() {
		return array( 'kashi' );
	}

	/**
	 * Search keywords.
	 *
	 * @return string[]
	 */
	public function get_keywords() {
		$def = $this->kashi();
		return array( 'kashi', 'کاشی', $def['slug'] );
	}

	/**
	 * Help link to the docs page.
	 *
	 * @return string
	 */
	public function get_custom_help_url() {
		$def = $this->kashi();
		return $def['docs'];
	}

	/**
	 * Elementor enqueues these only on pages that use the widget.
	 *
	 * @return string[]
	 */
	public function get_script_depends() {
		return array( Kashi_Assets::HANDLE );
	}

	/**
	 * Elementor enqueues these only on pages that use the widget.
	 *
	 * @return string[]
	 */
	public function get_style_depends() {
		return array( Kashi_Assets::HANDLE );
	}

	/**
	 * Output does not change between requests unless settings do.
	 *
	 * @return bool
	 */
	protected function is_dynamic_content(): bool {
		return false;
	}

	/**
	 * One control per attribute, then inner HTML and JSON properties.
	 */
	protected function register_controls() {
		$def = $this->kashi();

		$this->start_controls_section(
			'kashi_attributes',
			array(
				'label' => __( 'Attributes', 'kashi' ),
				'tab'   => Controls_Manager::TAB_CONTENT,
			)
		);
		$summary = Kashi_Registry::summary( $def );
		if ( $summary ) {
			$this->add_control(
				'kashi_summary',
				array(
					'type'            => Controls_Manager::RAW_HTML,
					'raw'             => esc_html( $summary ),
					'content_classes' => 'elementor-descriptor',
				)
			);
		}
		foreach ( $def['attributes'] as $name => $attr ) {
			$control = array(
				'label'       => $name,
				'description' => Kashi_Registry::help( $attr ),
			);
			switch ( $attr['type'] ) {
				case 'boolean':
					$control['type']         = Controls_Manager::SWITCHER;
					$control['return_value'] = 'yes';
					$control['default']      = $attr['default'] ? 'yes' : '';
					break;
				case 'select':
					$control['type']    = Controls_Manager::SELECT;
					$control['options'] = array();
					foreach ( $attr['options'] as $option ) {
						$control['options'][ $option ] = '' === $option ? '—' : $option;
					}
					$control['default'] = (string) $attr['default'];
					break;
				case 'number':
					$control['type']       = Controls_Manager::TEXT;
					$control['default']    = (string) $attr['default'];
					$control['dynamic']    = array( 'active' => true );
					$control['input_type'] = 'number';
					break;
				default:
					$control['type']        = Controls_Manager::TEXT;
					$control['default']     = (string) $attr['default'];
					$control['dynamic']     = array( 'active' => true );
					$control['label_block'] = true;
			}
			$this->add_control( self::control_id( $name ), $control );
		}
		$this->end_controls_section();

		$this->start_controls_section(
			'kashi_advanced',
			array(
				'label' => __( 'Content and data', 'kashi' ),
				'tab'   => Controls_Manager::TAB_CONTENT,
			)
		);
		$this->add_control(
			'kashi_content',
			array(
				'label'       => __( 'Inner HTML', 'kashi' ),
				'description' => __( 'Children of the component, e.g. the sections of tabs or the text of a button.', 'kashi' ),
				'type'        => Controls_Manager::TEXTAREA,
				'default'     => (string) $def['content'],
				'rows'        => 6,
			)
		);
		if ( $def['properties'] ) {
			$this->add_control(
				'kashi_props',
				array(
					'label'       => __( 'JavaScript properties (JSON)', 'kashi' ),
					/* translators: %s: comma-separated property names such as columns, rows */
					'description' => sprintf( __( 'An object with any of: %s', 'kashi' ), implode( ', ', $def['properties'] ) ),
					'type'        => Controls_Manager::TEXTAREA,
					'default'     => '',
					'rows'        => 6,
				)
			);
		}
		$this->end_controls_section();
	}

	/**
	 * Widget output, through the same renderer as blocks and shortcodes.
	 */
	protected function render() {
		$def      = $this->kashi();
		$settings = $this->get_settings_for_display();
		$values   = array();
		foreach ( $def['attributes'] as $name => $attr ) {
			$id = self::control_id( $name );
			if ( isset( $settings[ $id ] ) ) {
				$values[ $name ] = 'boolean' === $attr['type'] ? 'yes' === $settings[ $id ] : $settings[ $id ];
			}
		}
		$html = Kashi_Renderer::render(
			$def['tag'],
			$values,
			isset( $settings['kashi_content'] ) ? (string) $settings['kashi_content'] : '',
			isset( $settings['kashi_props'] ) ? (string) $settings['kashi_props'] : ''
		);
		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Kashi_Renderer escapes every attribute and runs inner HTML through wp_kses().
	}
}
