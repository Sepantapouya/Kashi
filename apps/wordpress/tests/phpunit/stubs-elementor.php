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
	const TEXT        = 'text';
	const TEXTAREA    = 'textarea';
	const SELECT      = 'select';
	const SWITCHER    = 'switcher';
	const NUMBER      = 'number';
	const RAW_HTML    = 'raw_html';
}

abstract class Widget_Base {
	/** @var array<string, array> */
	public $controls = array();
	/** @var array */
	public $test_settings = array();

	public function start_controls_section( $id, $args ) {}
	public function end_controls_section() {}
	public function add_control( $id, $args ) {
		$this->controls[ $id ] = $args;
	}
	public function get_settings_for_display() {
		return $this->test_settings;
	}
	/** Runs the protected methods the way Elementor does. */
	public function test_register() {
		$this->register_controls();
		return $this->controls;
	}
	public function test_render( array $settings ) {
		$this->test_settings = $settings;
		ob_start();
		$this->render();
		return ob_get_clean();
	}
}
