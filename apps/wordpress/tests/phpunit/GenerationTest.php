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
			$this->assertSame( array( 'kashi-' . Kashi_Registry::get( $tag )['group'] ), $widget->get_categories() );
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
		$this->assertSame( array( '', 'fa', 'latin' ), array_map( 'strval', array_keys( $picker['attributes']['digits']['options'] ) ) );
		// Defaults from the live example in the docs, so a new block already looks right.
		$this->assertSame( 'تاریخ تحویل', $picker['attributes']['label']['default'] );
		$this->assertTrue( $picker['attributes']['holidays']['default'] );

		$tabs = Kashi_Registry::get( 'kashi-tabs' );
		$this->assertStringContainsString( 'data-tab=', $tabs['content'] );
		$this->assertSame( array( '', 'line', 'pill', 'segmented', 'enclosed' ), array_map( 'strval', array_keys( $tabs['attributes']['variant']['options'] ) ) );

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
			)
		);
		$this->assertStringContainsString( '<kashi-mobile ', $html );
		$this->assertStringContainsString( 'label="موبایل"', $html );
		$this->assertStringContainsString( ' required', $html );
		$this->assertStringNotContainsString( 'disabled', $html );
	}

	public function test_every_widget_has_a_style_tab_and_renders_its_defaults(): void {
		foreach ( self::widgets() as $tag => $class ) {
			$widget = new $class();
			$html   = $widget->test_render( array() );
			$this->assertContains( 'style', $widget->sections, "$tag has no Style tab" );
			$this->assertArrayHasKey( 'kashi_s_brand', $widget->controls, "$tag: no brand color" );
			$this->assertStringContainsString( "<$tag", $html );
			$this->assertStringNotContainsString( '{{', $html, "$tag: a template placeholder was left in the page" );
		}
	}

	public function test_repeater_rows_need_no_code(): void {
		$classes = self::widgets();
		$widget  = new $classes['kashi-accordion']();
		$html    = $widget->test_render(
			array(
				'kashi_f_items' => array(
					array( 'title' => 'سؤال <script>', 'content' => '<p>جواب</p>', 'open' => 'yes' ),
					array( 'title' => 'دوم', 'content' => 'متن' ),
				),
			)
		);
		$this->assertStringContainsString( 'جواب', $html );
		$this->assertStringContainsString( 'دوم', $html );
		$this->assertStringNotContainsString( '<script>', $html );
	}

	public function test_pages_saved_with_the_old_code_fields_stay_the_same(): void {
		$classes = self::widgets();
		$widget  = new $classes['kashi-accordion']();
		$html    = $widget->test_render( array( 'kashi_content' => '<details open><summary>قدیمی</summary>متن</details>' ) );
		$this->assertStringContainsString( 'قدیمی', $html );
		$this->assertStringNotContainsString( 'ارسال', $html );
	}

	public function test_dates_are_accepted_in_both_calendars(): void {
		$this->assertSame( '2026-12-01', Kashi_Composer::date( '1405/09/10' ) );
		$this->assertSame( '2026-12-01', Kashi_Composer::date( '۱۴۰۵/۰۹/۱۰' ) );
		$this->assertSame( '2026-12-01', Kashi_Composer::date( '2026-12-01' ) );
	}

	public function test_css_is_loaded_per_component(): void {
		foreach ( Kashi_Registry::index() as $tag => $item ) {
			foreach ( Kashi_Registry::css_files( $tag, '' ) as $file ) {
				$this->assertFileExists( KASHI_DIR . "assets/vendor/css/c/$file.css", $tag );
			}
		}
		$this->assertContains( 'button', Kashi_Registry::css_files( 'kashi-card', '<a class="k-btn">x</a>' ) );
	}

	public function test_every_form_field_kind_is_a_kashi_element(): void {
		foreach ( Kashi_Fields::kinds() as $kind => $field ) {
			$this->assertNotNull( Kashi_Registry::get( $field['tag'] ), "$kind uses {$field['tag']}, which is not an element" );
		}
	}
}
