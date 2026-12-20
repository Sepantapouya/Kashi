<?php
/**
 * Base class of every Kashi Elementor widget.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

use Elementor\Controls_Manager;
use Elementor\Group_Control_Box_Shadow;
use Elementor\Repeater;
use Elementor\Utils;
use Elementor\Widget_Base;

/**
 * Builds its controls and its output from the element definition named by the subclass's KASHI_TAG:
 * Content tab: code-free fields (rows, texts, buttons), then settings with readable names, then technical ones and code.
 * Style tab: colors, size and shape, and one section per visible part of the component.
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
			'struct'     => array(),
			'style'      => array(),
			'group'      => '',
			'icon'       => 'apps',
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
	 * Control id of the inner HTML: `kashi_content`, unless the element has an attribute of that name (a tooltip's text).
	 *
	 * @param array $def Element definition.
	 * @return string
	 */
	private static function code_id( $def ) {
		return isset( $def['attributes']['content'] ) ? 'kashi_inner_html' : 'kashi_content';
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
		$def = $this->kashi();
		return 'eicon-' . $def['icon'];
	}

	/**
	 * Panel category.
	 *
	 * @return string[]
	 */
	public function get_categories() {
		$def = $this->kashi();
		return array( 'kashi-' . $def['group'] );
	}

	/**
	 * Search keywords.
	 *
	 * @return string[]
	 */
	public function get_keywords() {
		$def = $this->kashi();
		return array( 'kashi', 'کاشی', $def['slug'], $def['title'] );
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
	 * Elementor enqueues these only on pages that use the widget: the core file and this component's own CSS.
	 *
	 * @return string[]
	 */
	public function get_style_depends() {
		return array_merge( array( Kashi_Assets::HANDLE ), Kashi_Assets::component_handles( Kashi_Registry::css_files( static::KASHI_TAG ) ) );
	}

	/**
	 * Widgets of a group that is off stay out of the panel but keep working on pages that already use them.
	 *
	 * @return bool
	 */
	public function show_in_panel() {
		return Kashi_Registry::enabled( static::KASHI_TAG );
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
	 * Every control.
	 */
	protected function register_controls() {
		$def = $this->kashi();
		foreach ( $def['struct'] as $id => $part ) {
			$this->part_section( $id, $part );
		}
		$this->settings_section( $def );
		$this->technical_section( $def );
		$this->colors_section( $def );
		$this->shape_section( $def );
		foreach ( isset( $def['style']['parts'] ) ? $def['style']['parts'] : array() as $i => $part ) {
			$this->style_section( $i, $part );
		}
	}

	/**
	 * Elementor control arguments of one code-free field.
	 *
	 * @param array $field Field definition.
	 * @return array
	 */
	private static function field_control( $field ) {
		$control = array( 'label' => $field['label'] );
		if ( isset( $field['help'] ) ) {
			$control['description'] = $field['help'];
		}
		if ( isset( $field['default'] ) ) {
			$control['default'] = $field['default'];
		}
		switch ( $field['type'] ) {
			case 'textarea':
				return $control + array(
					'type'    => Controls_Manager::TEXTAREA,
					'rows'    => 4,
					'dynamic' => array( 'active' => true ),
				);
			case 'html':
				return $control + array(
					'type'    => Controls_Manager::WYSIWYG,
					'dynamic' => array( 'active' => true ),
				);
			case 'number':
				return $control + array(
					'type'    => Controls_Manager::TEXT,
					'dynamic' => array( 'active' => true ),
				);
			case 'switch':
				$control['default'] = empty( $field['default'] ) ? '' : 'yes';
				return $control + array(
					'type'         => Controls_Manager::SWITCHER,
					'return_value' => 'yes',
				);
			case 'select':
				return $control + array(
					'type'    => Controls_Manager::SELECT,
					'options' => isset( $field['default'] ) ? $field['options'] : array( '' => __( 'Default', 'kashi' ) ) + $field['options'],
					'default' => '',
				);
			case 'url':
				return $control + array(
					'type'        => Controls_Manager::URL,
					'placeholder' => 'https://',
					'dynamic'     => array( 'active' => true ),
				);
			case 'image':
				return $control + array(
					'type'    => Controls_Manager::MEDIA,
					'dynamic' => array( 'active' => true ),
				);
			case 'color':
				return $control + array( 'type' => Controls_Manager::COLOR );
			case 'date':
			case 'datetime':
				return $control + array(
					'type'        => Controls_Manager::TEXT,
					'placeholder' => 'datetime' === $field['type'] ? '1405/09/10 10:30' : '1405/09/10',
					'description' => __( 'Persian or Gregorian date', 'kashi' ),
					'dynamic'     => array( 'active' => true ),
				);
			default:
				return $control + array(
					'type'        => Controls_Manager::TEXT,
					'label_block' => true,
					'dynamic'     => array( 'active' => true ),
				);
		}
	}

	/**
	 * A default row in the shape Elementor's controls save.
	 *
	 * @param array $row    Plain row.
	 * @param array $fields Field definitions.
	 * @return array
	 */
	private static function default_row( $row, $fields ) {
		foreach ( $row as $key => $value ) {
			$type = isset( $fields[ $key ]['type'] ) ? $fields[ $key ]['type'] : '';
			if ( 'switch' === $type ) {
				$row[ $key ] = $value ? 'yes' : '';
			} elseif ( 'url' === $type ) {
				$row[ $key ] = array( 'url' => $value );
			} elseif ( 'image' === $type ) {
				$row[ $key ] = array( 'url' => '@sample' === $value ? Utils::get_placeholder_image_src() : $value );
			}
		}
		foreach ( $fields as $key => $field ) {
			// A switch that is on for new rows must not turn on in a sample row that leaves it out.
			if ( 'switch' === $field['type'] && ! isset( $row[ $key ] ) ) {
				$row[ $key ] = '';
			}
		}
		return $row;
	}

	/**
	 * Content tab: one section of code-free fields.
	 *
	 * @param string $id   Part ID.
	 * @param array  $part Part definition.
	 */
	private function part_section( $id, $part ) {
		$this->start_controls_section(
			'kashi_sec_' . $id,
			array(
				'label' => $part['label'],
				'tab'   => Controls_Manager::TAB_CONTENT,
			)
		);
		$prefix = 'kashi_f_' . $id;
		if ( 'repeater' === $part['kind'] ) {
			$repeater = new Repeater();
			foreach ( $part['fields'] as $name => $field ) {
				$repeater->add_control( $name, self::field_control( $field ) );
			}
			$rows = array();
			foreach ( $part['rows'] as $row ) {
				$rows[] = self::default_row( $row, $part['fields'] );
			}
			$this->add_control(
				$prefix,
				array(
					'label'         => $part['label'],
					'show_label'    => false,
					'type'          => Controls_Manager::REPEATER,
					'fields'        => $repeater->get_controls(),
					'default'       => $rows,
					'prevent_empty' => false,
					'title_field'   => '{{{ ' . $part['title'] . ' }}}',
				)
			);
		} else {
			foreach ( $part['fields'] as $name => $field ) {
				$this->add_control( $prefix . '_' . $name, self::field_control( $field ) );
			}
		}
		foreach ( isset( $part['extra'] ) ? $part['extra'] : array() as $name => $field ) {
			$this->add_control( $prefix . '_' . $name, self::field_control( $field ) );
		}
		$this->end_controls_section();
	}

	/**
	 * Control of one attribute.
	 *
	 * @param string $name Attribute name.
	 * @param array  $attr Attribute definition.
	 */
	private function attribute_control( $name, $attr ) {
		$control = array(
			'label'       => $attr['label'],
			'description' => Kashi_Registry::help( $attr ),
		);
		switch ( $attr['type'] ) {
			case 'boolean':
			case 'onoff':
				$control['type']         = Controls_Manager::SWITCHER;
				$control['return_value'] = 'yes';
				$control['default']      = $attr['default'] ? 'yes' : '';
				break;
			case 'select':
				$control['type']    = Controls_Manager::SELECT;
				$control['options'] = array( '' => __( 'Default', 'kashi' ) ) + array_filter( $attr['options'], 'strlen' );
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
				$control['default']     = empty( $attr['built'] ) ? (string) $attr['default'] : '';
				$control['dynamic']     = array( 'active' => true );
				$control['label_block'] = true;
		}
		$this->add_control( self::control_id( $name ), $control );
	}

	/**
	 * Content tab: everyday settings of the component.
	 *
	 * @param array $def Element definition.
	 */
	private function settings_section( $def ) {
		$this->start_controls_section(
			'kashi_attributes',
			array(
				'label' => __( 'Settings', 'kashi' ),
				'tab'   => Controls_Manager::TAB_CONTENT,
			)
		);
		$summary = Kashi_Registry::summary( $def );
		if ( $summary ) {
			$this->add_control(
				'kashi_about',
				array(
					'type'            => Controls_Manager::RAW_HTML,
					'raw'             => esc_html( $summary ),
					'content_classes' => 'elementor-descriptor',
				)
			);
		}
		foreach ( $def['attributes'] as $name => $attr ) {
			if ( empty( $attr['technical'] ) && empty( $attr['built'] ) ) {
				$this->attribute_control( $name, $attr );
			}
		}
		$this->end_controls_section();
	}

	/**
	 * Content tab: technical attributes and, for developers, HTML and JSON. Code that is filled in replaces the fields.
	 *
	 * @param array $def Element definition.
	 */
	private function technical_section( $def ) {
		$this->start_controls_section(
			'kashi_advanced',
			array(
				'label' => __( 'Technical settings', 'kashi' ),
				'tab'   => Controls_Manager::TAB_CONTENT,
			)
		);
		foreach ( $def['attributes'] as $name => $attr ) {
			if ( ! empty( $attr['technical'] ) && empty( $attr['built'] ) ) {
				$this->attribute_control( $name, $attr );
			}
		}
		$this->add_control(
			'kashi_code_heading',
			array(
				'label'       => __( 'Code (optional)', 'kashi' ),
				'description' => __( 'Only for developers. What you write here is used instead of the fields above.', 'kashi' ),
				'type'        => Controls_Manager::HEADING,
				'separator'   => 'before',
			)
		);
		foreach ( $def['attributes'] as $name => $attr ) {
			if ( ! empty( $attr['built'] ) ) {
				$this->attribute_control( $name, $attr );
			}
		}
		$this->add_control(
			self::code_id( $def ),
			array(
				'label'       => __( 'Inner HTML', 'kashi' ),
				'description' => __( 'Children of the component, e.g. the sections of tabs or the text of a button.', 'kashi' ),
				'type'        => Controls_Manager::TEXTAREA,
				'default'     => $def['struct'] ? '' : (string) $def['content'],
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
	 * Style tab: brand color and the other colors this component uses.
	 *
	 * @param array $def Element definition.
	 */
	private function colors_section( $def ) {
		$this->start_controls_section(
			'kashi_style_colors',
			array(
				'label' => __( 'Colors', 'kashi' ),
				'tab'   => Controls_Manager::TAB_STYLE,
			)
		);
		$this->add_control(
			'kashi_s_brand',
			array(
				'label'       => __( 'Main color', 'kashi' ),
				'description' => __( 'Only this widget. The color of the whole site is in Settings → Kashi.', 'kashi' ),
				'type'        => Controls_Manager::COLOR,
				'selectors'   => array( '{{WRAPPER}}' => '--kashi-wp-brand: {{VALUE}};' ),
				// render() adds a class that turns the color into the whole brand scale.
				'render_type' => 'template',
			)
		);
		$tokens = Kashi_Registry::tokens();
		foreach ( isset( $def['style']['tokens'] ) ? $def['style']['tokens'] : array() as $id ) {
			$css = '';
			foreach ( $tokens[ $id ]['vars'] as $name ) {
				$css .= $name . ': {{VALUE}};';
			}
			$this->add_control(
				'kashi_s_color_' . $id,
				array(
					'label'     => $tokens[ $id ]['label'],
					'type'      => Controls_Manager::COLOR,
					'selectors' => array( '{{WRAPPER}} [data-theme]' => $css ),
				)
			);
		}
		$this->end_controls_section();
	}

	/**
	 * Style tab: width, alignment, text size, corner radius and density of the whole component.
	 *
	 * @param array $def Element definition.
	 */
	private function shape_section( $def ) {
		$scale = isset( $def['style']['scale'] ) ? $def['style']['scale'] : array();
		$tag   = '{{WRAPPER}} ' . static::KASHI_TAG;
		$this->start_controls_section(
			'kashi_style_shape',
			array(
				'label' => __( 'Size and shape', 'kashi' ),
				'tab'   => Controls_Manager::TAB_STYLE,
			)
		);
		$this->add_responsive_control(
			'kashi_s_width',
			array(
				'label'      => __( 'Width', 'kashi' ),
				'type'       => Controls_Manager::SLIDER,
				'size_units' => array( 'px', '%', 'rem', 'vw' ),
				'range'      => array(
					'px' => array(
						'min' => 40,
						'max' => 1400,
					),
				),
				'selectors'  => array( $tag => 'display: block; width: {{SIZE}}{{UNIT}}; max-width: 100%;' ),
			)
		);
		$this->add_control(
			'kashi_s_align',
			array(
				'label'     => __( 'Alignment', 'kashi' ),
				'type'      => Controls_Manager::SELECT,
				'options'   => array(
					''       => __( 'Default', 'kashi' ),
					'start'  => __( 'Start', 'kashi' ),
					'center' => __( 'Center', 'kashi' ),
					'end'    => __( 'End', 'kashi' ),
				),
				'default'   => '',
				'selectors' => array( '{{WRAPPER}} .kashi-widget' => 'display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: {{VALUE}};' ),
			)
		);
		$this->add_control(
			'kashi_s_font',
			array(
				'label'     => __( 'Font', 'kashi' ),
				'type'      => Controls_Manager::FONT,
				'default'   => '',
				'selectors' => array( '{{WRAPPER}}:not(#_#_#_) ' . static::KASHI_TAG . ' :is([class^="k-"], [class*=" k-"]):not(pre, code, pre *)' => 'font-family: "{{VALUE}}", "Kashi", Tahoma, sans-serif;' ),
			)
		);
		$factors = array(
			'text'    => array( __( 'Text size', 'kashi' ), '--k-text-scale', 0.7, 2 ),
			'radius'  => array( __( 'Corner radius', 'kashi' ), '--k-radius-factor', 0, 3 ),
			'density' => array( __( 'Height and spacing', 'kashi' ), '--k-density', 0.6, 2 ),
		);
		foreach ( $factors as $id => $factor ) {
			if ( ! in_array( $id, $scale, true ) ) {
				continue;
			}
			$this->add_control(
				'kashi_s_scale_' . $id,
				array(
					'label'       => $factor[0],
					'description' => __( '1 is the normal size.', 'kashi' ),
					'type'        => Controls_Manager::SLIDER,
					'size_units'  => array( 'x' ),
					'default'     => array(
						'unit' => 'x',
						'size' => '',
					),
					'range'       => array(
						'x' => array(
							'min'  => $factor[2],
							'max'  => $factor[3],
							'step' => 0.05,
						),
					),
					'selectors'   => array( $tag => $factor[1] . ': {{SIZE}};' ),
					'render_type' => 'template',
				)
			);
		}
		$this->end_controls_section();
	}

	/**
	 * Selector of the Style tab. Kashi's own CSS is strong enough to beat themes (see strong() in scripts/build.mjs);
	 * what the user picks must be stronger still.
	 *
	 * @param string $selector Selector after {{WRAPPER}}, maybe a list.
	 * @return string
	 */
	private static function strong( $selector ) {
		return '{{WRAPPER}}:not(#_#_#_) ' . str_replace( '{{WRAPPER}}', '{{WRAPPER}}:not(#_#_#_)', $selector );
	}

	/**
	 * Style tab: one visible part of the component (tabs, items, field box…).
	 *
	 * @param int   $i    Number of the part.
	 * @param array $part Label, selector and abilities (see the list in scripts/schema.mjs).
	 */
	private function style_section( $i, $part ) {
		$id  = 'kashi_p' . $i . '_';
		$sel = self::strong( $part['selector'] );
		$can = static function ( $cap ) use ( $part ) {
			return false !== strpos( $part['caps'], $cap );
		};
		$this->start_controls_section(
			$id . 'section',
			array(
				'label' => $part['label'],
				'tab'   => Controls_Manager::TAB_STYLE,
			)
		);

		$states = array( 'normal' => array( __( 'Normal', 'kashi' ), $sel ) );
		if ( $can( 'h' ) ) {
			$hover = array();
			foreach ( explode( ', {{WRAPPER}}', $sel ) as $n => $one ) {
				$one     = ( $n ? '{{WRAPPER}}' : '' ) . $one;
				$hover[] = $one . ':hover';
				$hover[] = $one . ':focus-visible';
			}
			$states['hover'] = array( __( 'Hover', 'kashi' ), implode( ', ', $hover ) );
		}
		if ( isset( $part['active'] ) ) {
			$states['active'] = array( __( 'Active', 'kashi' ), self::strong( $part['active'] ) );
		}
		$tabs = count( $states ) > 1;
		if ( $tabs ) {
			$this->start_controls_tabs( $id . 'states' );
		}
		foreach ( $states as $state => $info ) {
			if ( $tabs ) {
				$this->start_controls_tab( $id . $state, array( 'label' => $info[0] ) );
			}
			$colors = array(
				'c' => array( 'color', __( 'Text color', 'kashi' ), 'color: {{VALUE}};' ),
				'b' => array( 'bg', __( 'Background color', 'kashi' ), 'background: {{VALUE}};' ),
				'f' => array( 'fill', __( 'Color', 'kashi' ), 'fill: {{VALUE}};' ),
			);
			if ( $can( 'o' ) ) {
				$colors['o'] = array( 'border_color', __( 'Border color', 'kashi' ), 'border-color: {{VALUE}};' );
			}
			foreach ( $colors as $cap => $color ) {
				if ( $can( $cap ) ) {
					$this->add_control(
						$id . $color[0] . ( 'normal' === $state ? '' : '_' . $state ),
						array(
							'label'     => $color[1],
							'type'      => Controls_Manager::COLOR,
							'selectors' => array( $info[1] => $color[2] ),
						)
					);
				}
			}
			if ( $tabs ) {
				$this->end_controls_tab();
			}
		}
		if ( $tabs ) {
			$this->end_controls_tabs();
		}

		if ( $can( 't' ) ) {
			// Two controls instead of Elementor's typography group: that group is 20 controls per part, 3 MB for the whole panel.
			$this->add_responsive_control(
				$id . 'size',
				array(
					'label'      => __( 'Font size', 'kashi' ),
					'type'       => Controls_Manager::SLIDER,
					'size_units' => array( 'px', 'rem' ),
					'selectors'  => array( $sel => 'font-size: {{SIZE}}{{UNIT}};' ),
				)
			);
			$this->add_control(
				$id . 'weight',
				array(
					'label'     => __( 'Font weight', 'kashi' ),
					'type'      => Controls_Manager::SELECT,
					'options'   => array(
						''    => __( 'Default', 'kashi' ),
						'400' => __( 'Regular', 'kashi' ),
						'500' => __( 'Medium', 'kashi' ),
						'700' => __( 'Bold', 'kashi' ),
						'900' => __( 'Black', 'kashi' ),
					),
					'default'   => '',
					'selectors' => array( $sel => 'font-weight: {{VALUE}};' ),
				)
			);
		}
		$sides = array(
			'p' => array( 'padding', __( 'Padding', 'kashi' ), true ),
			'm' => array( 'margin', __( 'Margin', 'kashi' ), false ),
			'r' => array( 'border-radius', __( 'Corner radius', 'kashi' ), false ),
		);
		foreach ( $sides as $cap => $side ) {
			if ( ! $can( $cap ) ) {
				continue;
			}
			$control = array(
				'label'      => $side[1],
				'type'       => Controls_Manager::DIMENSIONS,
				'size_units' => array( 'px', 'rem', '%' ),
				'selectors'  => array( $sel => $side[0] . ': {{TOP}}{{UNIT}} {{RIGHT}}{{UNIT}} {{BOTTOM}}{{UNIT}} {{LEFT}}{{UNIT}};' . ( 'p' === $cap && $can( 'x' ) ? ' height: auto;' : '' ) ),
			);
			if ( $side[2] ) {
				$this->add_responsive_control( $id . $cap, $control );
			} else {
				$this->add_control( $id . $cap, $control );
			}
		}
		$sizes = array(
			'z' => array(
				'width'  => array( __( 'Width', 'kashi' ), 'min-width: {{SIZE}}{{UNIT}}; width: {{SIZE}}{{UNIT}};', 800 ),
				'height' => array( __( 'Height', 'kashi' ), 'min-height: {{SIZE}}{{UNIT}}; height: {{SIZE}}{{UNIT}};', 400 ),
			),
			'g' => array( 'gap' => array( __( 'Gap', 'kashi' ), 'gap: {{SIZE}}{{UNIT}};', 100 ) ),
		);
		foreach ( $sizes as $cap => $list ) {
			foreach ( $can( $cap ) ? $list : array() as $name => $size ) {
				$this->add_responsive_control(
					$id . $name,
					array(
						'label'      => $size[0],
						'type'       => Controls_Manager::SLIDER,
						'size_units' => array( 'px', 'rem', '%' ),
						'range'      => array(
							'px' => array(
								'min' => 0,
								'max' => $size[2],
							),
						),
						'selectors'  => array( $sel => $size[1] ),
					)
				);
			}
		}
		if ( $can( 'o' ) ) {
			$this->add_control(
				$id . 'border',
				array(
					'label'      => __( 'Border width', 'kashi' ),
					'type'       => Controls_Manager::SLIDER,
					'size_units' => array( 'px' ),
					'range'      => array(
						'px' => array(
							'min' => 0,
							'max' => 12,
						),
					),
					'selectors'  => array( $sel => 'border-style: solid; border-width: {{SIZE}}{{UNIT}};' ),
				)
			);
		}
		if ( $can( 's' ) ) {
			$this->add_group_control(
				Group_Control_Box_Shadow::get_type(),
				array(
					'name'     => $id . 'shadow',
					'selector' => $sel,
				)
			);
		}
		$this->end_controls_section();
	}

	/**
	 * Values of the code-free fields, keyed the way Kashi_Composer reads them.
	 *
	 * @param array $settings Widget settings.
	 * @return array
	 */
	private static function field_values( $settings ) {
		$out = array();
		foreach ( $settings as $key => $value ) {
			if ( 0 === strpos( $key, 'kashi_f_' ) ) {
				$out[ substr( $key, 8 ) ] = $value;
			}
		}
		return $out;
	}

	/**
	 * Classes that switch on the Style tab's main color and scales.
	 *
	 * @param array $settings Widget settings.
	 * @return string
	 */
	private static function style_classes( $settings ) {
		$classes = array();
		$global  = ! empty( $settings['__globals__']['kashi_s_brand'] );
		if ( $global || ! empty( $settings['kashi_s_brand'] ) ) {
			$classes[] = 'kashi-brand';
			if ( ! $global && Kashi_Assets::needs_dark_text( $settings['kashi_s_brand'] ) ) {
				$classes[] = 'kashi-dark-text';
			}
		}
		foreach ( array( 'text', 'radius', 'density' ) as $id ) {
			if ( isset( $settings[ 'kashi_s_scale_' . $id ]['size'] ) && '' !== (string) $settings[ 'kashi_s_scale_' . $id ]['size'] ) {
				$classes[] = 'kashi-scaled';
				break;
			}
		}
		return implode( ' ', $classes );
	}

	/**
	 * Widget output, through the same renderer as blocks and shortcodes.
	 */
	protected function render() {
		$def      = $this->kashi();
		$settings = $this->get_settings_for_display();
		$built    = Kashi_Composer::compose( $def, self::field_values( $settings ), 'kashi-' . $this->get_id() );
		$values   = $built['attrs'];
		foreach ( $def['attributes'] as $name => $attr ) {
			$id = self::control_id( $name );
			if ( ! isset( $settings[ $id ] ) || ( ! empty( $attr['built'] ) && '' === trim( (string) $settings[ $id ] ) ) ) {
				continue;
			}
			$value = $settings[ $id ];
			if ( 'boolean' === $attr['type'] ) {
				$value = 'yes' === $value;
			} elseif ( 'onoff' === $attr['type'] ) {
				$value = Kashi_Renderer::truthy( $value ) ? '' : 'false';
			}
			$values[ $name ] = $value;
		}

		// Code written by hand (and by widgets saved before the fields existed) wins over the fields.
		$code_id = self::code_id( $def );
		$code    = isset( $settings[ $code_id ] ) ? (string) $settings[ $code_id ] : '';
		$props   = isset( $settings['kashi_props'] ) ? (string) $settings['kashi_props'] : '';
		$raw     = '' !== trim( $code );
		$html    = Kashi_Renderer::render(
			$def['tag'],
			$values,
			$raw ? $code : ( '' === trim( $props ) ? $built['content'] : '' ),
			'' === trim( $props ) ? $built['props'] : $props,
			array(
				'id'    => $built['id'],
				'class' => self::style_classes( $settings ),
			),
			! $raw
		);
		if ( '' !== $built['before'] ) {
			Kashi_Assets::enqueue( Kashi_Registry::css_files( '', $built['before'] ) );
			$html = '<span class="kashi-block ' . esc_attr( self::style_classes( $settings ) ) . '"' . Kashi_Renderer::theme_attrs() . '>' . $built['before'] . '</span>' . $html;
		}
		echo '<div class="kashi-widget">' . $html . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Kashi_Composer and Kashi_Renderer escape every value and run HTML through wp_kses().
	}
}
