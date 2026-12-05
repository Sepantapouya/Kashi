<?php
/**
 * The plugin covers every element in @kashi-ui/elements/manifest.json.
 *
 * @package Kashi
 */

// phpcs:disable

use PHPUnit\Framework\TestCase;

final class GenerationTest extends TestCase {

	private static function widgets(): array {
		static $classes = null;
		return $classes ??= require KASHI_DIR . 'generated/elementor-widgets.php';
	}

	private static function manifest(): array {
		$path = dirname( __DIR__, 4 ) . '/packages/elements/dist/manifest.json';
		return json_decode( (string) file_get_contents( $path ), true );
	}

	public function test_every_manifest_element_is_in_the_plugin(): void {
		$manifest = self::manifest();
		$all      = Kashi_Registry::all();
		$this->assertCount( count( $manifest['elements'] ), $all );
		$this->assertSame( $manifest['version'], Kashi_Registry::version() );
		foreach ( $manifest['elements'] as $e ) {
			$this->assertArrayHasKey( $e['tag'], $all, "{$e['tag']} is in the manifest but not in the plugin" );
			$this->assertSame( $e['attributes'], array_keys( $all[ $e['tag'] ]['attributes'] ), "{$e['tag']}: attributes" );
			$this->assertNotSame( '', $all[ $e['tag'] ]['title'] );
		}
	}

	public function test_every_element_has_an_elementor_widget_with_a_control_per_attribute(): void {
		$classes = self::widgets();
		$this->assertSame( array_keys( Kashi_Registry::all() ), array_keys( $classes ) );
		foreach ( $classes as $tag => $class ) {
			$widget = new $class();
			$this->assertSame( $tag, $widget->get_name() );
			$this->assertSame( array( 'kashi' ), $widget->get_categories() );
			$controls = $widget->test_register();
			foreach ( array_keys( Kashi_Registry::get( $tag )['attributes'] ) as $name ) {
				$this->assertArrayHasKey( Kashi_Elementor_Widget::control_id( $name ), $controls, "$tag: no control for $name" );
			}
		}
	}

	public function test_control_types_come_from_the_docs(): void {
		$picker = Kashi_Registry::get( 'kashi-date-picker' );
		$this->assertSame( 'boolean', $picker['attributes']['holidays']['type'] );
		$this->assertSame( 'boolean', $picker['attributes']['required']['type'] );
		$this->assertSame( array( '', 'fa', 'latin' ), $picker['attributes']['digits']['options'] );
		// Defaults from the live example in the docs, so a new block already looks right.
		$this->assertSame( 'تاریخ تحویل', $picker['attributes']['label']['default'] );
		$this->assertTrue( $picker['attributes']['holidays']['default'] );

		$tabs = Kashi_Registry::get( 'kashi-tabs' );
		$this->assertStringContainsString( 'data-tab=', $tabs['content'] );
		$this->assertSame( array( '', 'line', 'pill', 'segmented' ), $tabs['attributes']['variant']['options'] );

		$table = Kashi_Registry::get( 'kashi-data-table' );
		$this->assertContains( 'columns', $table['properties'] );
		$this->assertContains( 'rows', $table['properties'] );
	}

	public function test_widget_renders_through_the_shared_renderer(): void {
		$classes = self::widgets();
		$widget  = new $classes['kashi-mobile']();
		$html    = $widget->test_render(
			array(
				'kashi_label'    => 'موبایل',
				'kashi_required' => 'yes',
				'kashi_disabled' => '',
				'kashi_content'  => '',
			)
		);
		$this->assertSame( '<kashi-mobile label="موبایل" required data-theme="light"></kashi-mobile>', $html );
	}

	public function test_every_form_field_kind_is_a_kashi_element(): void {
		foreach ( Kashi_Fields::kinds() as $kind => $field ) {
			$this->assertNotNull( Kashi_Registry::get( $field['tag'] ), "$kind uses {$field['tag']}, which is not an element" );
		}
	}
}
