<?php
/**
 * Just enough of Elementor to load and inspect the generated widgets.
 *
 * @package Kashi
 */

// phpcs:disable

namespace Elementor;

class Controls_Manager {
	const TAB_CONTENT = 'content';
	const TAB_STYLE   = 'style';
	const TEXT        = 'text';
	const TEXTAREA    = 'textarea';
	const SELECT      = 'select';
	const SWITCHER    = 'switcher';
	const NUMBER      = 'number';
	const RAW_HTML    = 'raw_html';
	const COLOR       = 'color';
	const DIMENSIONS  = 'dimensions';
	const HEADING     = 'heading';
	const MEDIA       = 'media';
	const REPEATER    = 'repeater';
	const SLIDER      = 'slider';
	const CHOOSE      = 'choose';
	const URL         = 'url';
	const WYSIWYG     = 'wysiwyg';
	const CODE        = 'code';
	const FONT        = 'font';
}

class Utils {
	public static function get_placeholder_image_src() {
		return 'https://example.test/placeholder.png';
	}
}

class Group_Control_Typography {
	public static function get_type() { return 'typography'; }
}
class Group_Control_Border {
	public static function get_type() { return 'border'; }
}
class Group_Control_Box_Shadow {
	public static function get_type() { return 'box-shadow'; }
}

trait Test_Controls {
	/** @var array<string, array> */
	public $controls = array();
	public function add_control( $id, $args ) {
		if ( isset( $this->controls[ $id ] ) ) {
			throw new \LogicException( "control $id is added twice; Elementor would drop the second one" );
		}
		$this->controls[ $id ] = $args;
	}
	public function add_responsive_control( $id, $args ) {
		$this->add_control( $id, $args );
	}
	public function get_controls() {
		return $this->controls;
	}
}

class Repeater {
	use Test_Controls;
}

abstract class Widget_Base {
	use Test_Controls;

	/** @var array */
	public $test_settings = array();
	/** @var array<string, string> Section id => tab. */
	public $sections = array();

	public function start_controls_section( $id, $args ) {
		$this->add_control( $id, $args ); // A section is a control too: its id must be free.
		$this->sections[ $id ] = $args['tab'] ?? Controls_Manager::TAB_CONTENT;
	}
	public function end_controls_section() {}
	public function start_controls_tabs( $id ) {}
	public function end_controls_tabs() {}
	public function start_controls_tab( $id, $args ) {}
	public function end_controls_tab() {}
	public function add_group_control( $type, $args ) {
		$this->add_control( $args['name'] . '_' . $type, $args );
	}
	public function get_id() {
		return 'test';
	}
	public function get_settings_for_display() {
		return $this->test_settings;
	}
	/** Runs the protected methods the way Elementor does. */
	public function test_register() {
		$this->register_controls();
		return $this->controls;
	}
	/** Saved settings over the defaults, as Elementor hands them to render(). */
	public function test_render( array $settings ) {
		$defaults = array();
		foreach ( $this->controls ? $this->controls : $this->test_register() as $id => $control ) {
			$defaults[ $id ] = $control['default'] ?? '';
		}
		$this->test_settings = $settings + $defaults;
		ob_start();
		$this->render();
		return ob_get_clean();
	}
}
