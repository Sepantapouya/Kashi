<?php
/**
 * Markup and escaping of blocks, shortcodes and widgets.
 *
 * @package Kashi
 */

// phpcs:disable

use PHPUnit\Framework\TestCase;

final class RendererTest extends TestCase {

	protected function setUp(): void {
		$GLOBALS['kashi_test_options'] = array();
	}

	public function test_only_declared_attributes_are_printed_and_values_are_escaped(): void {
		$html = Kashi_Renderer::render(
			'kashi-date-picker',
			array(
				'label'    => '"><script>alert(1)</script>',
				'onclick'  => 'alert(1)',
				'holidays' => true,
				'disabled' => false,
				'digits'   => '',
			)
		);
		$this->assertSame( '<kashi-date-picker label="&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;" holidays data-theme="light"></kashi-date-picker>', $html );
	}

	public function test_unknown_tag_renders_nothing(): void {
		$this->assertSame( '', Kashi_Renderer::render( 'script', array() ) );
	}

	public function test_inner_html_goes_through_kses(): void {
		$html = Kashi_Renderer::render( 'kashi-tabs', array(), '<section data-tab="یک">متن<script>x()</script></section><img src=x onerror=alert(1)>' );
		$this->assertStringContainsString( '<section data-tab="یک">متن', $html );
		$this->assertStringNotContainsString( '<script', $html );
		$this->assertStringNotContainsString( 'onerror', $html );
	}

	public function test_props_are_limited_to_the_elements_own_properties(): void {
		$html = Kashi_Renderer::render( 'kashi-data-table', array(), '', '{"columns":[{"key":"a","label":"<b>"}],"innerHTML":"<img>","rows":[]}' );
		$this->assertStringContainsString( 'data-kashi-props="{&quot;columns&quot;:[{&quot;key&quot;:&quot;a&quot;,&quot;label&quot;:&quot;&lt;b&gt;&quot;}],&quot;rows&quot;:[]}"', $html );
		$this->assertStringNotContainsString( 'innerHTML', $html );
		$this->assertStringNotContainsString( 'data-kashi-props', Kashi_Renderer::render( 'kashi-data-table', array(), '', 'not json' ) );
	}

	public function test_theme_setting(): void {
		$GLOBALS['kashi_test_options']['kashi_settings'] = array( 'theme' => 'dark' );
		$this->assertStringContainsString( 'data-theme="dark"', Kashi_Renderer::render( 'kashi-badge', array() ) );
		$GLOBALS['kashi_test_options']['kashi_settings'] = array( 'theme' => 'auto' );
		$this->assertStringContainsString( 'data-theme="light" data-kashi-auto-theme', Kashi_Renderer::render( 'kashi-badge', array() ) );
	}

	public function test_shortcode_attributes(): void {
		$html = Kashi_Shortcodes::render(
			array( 'label' => 'تاریخ', 0 => 'holidays', 'class' => 'my-field', 'nope' => 'x' ),
			null,
			'kashi-date-picker'
		);
		$this->assertSame( '<kashi-date-picker label="تاریخ" holidays class="my-field" data-theme="light"></kashi-date-picker>', $html );
		$this->assertSame(
			'<kashi-button variant="primary" data-theme="light">ثبت</kashi-button>',
			Kashi_Shortcodes::render( array( 'variant' => 'primary' ), 'ثبت', 'kashi-button' )
		);
	}

	public function test_brand_color_scale(): void {
		$GLOBALS['kashi_test_options']['kashi_settings'] = array( 'brand_source' => 'custom', 'brand_color' => '#7c3aed' );
		$css = Kashi_Assets::inline_css();
		$this->assertStringContainsString( '--kashi-wp-brand: #7c3aed;', $css );
		// Buttons use step 600, so that step is exactly the color the site owner picked.
		$this->assertStringContainsString( '--k-brand-600: var(--kashi-wp-brand);', $css );
		$this->assertStringContainsString( '--k-brand-50: color-mix(in oklab, var(--kashi-wp-brand), white 92%);', $css );

		$GLOBALS['kashi_test_options']['kashi_settings'] = array( 'brand_source' => 'elementor', 'brand_color' => '#7c3aed' );
		$this->assertStringContainsString( '--kashi-wp-brand: var(--e-global-color-primary, #7c3aed);', Kashi_Assets::inline_css() );

		$GLOBALS['kashi_test_options']['kashi_settings'] = array( 'brand_source' => 'custom', 'brand_color' => 'red;}body{display:none' );
		$this->assertStringNotContainsString( 'display:none', Kashi_Assets::inline_css() );
	}

	public function test_settings_are_sanitized(): void {
		$clean = Kashi_Settings::sanitize( array( 'theme' => 'evil', 'brand_color' => 'javascript:x', 'woo_national_id' => 'required', 'woo_mobile' => '1', 'extra' => 'x' ) );
		$this->assertSame( 'light', $clean['theme'] );
		$this->assertSame( '#0b8077', $clean['brand_color'] );
		$this->assertSame( 'required', $clean['woo_national_id'] );
		$this->assertTrue( $clean['woo_mobile'] );
		$this->assertArrayNotHasKey( 'extra', $clean );
	}

	public function test_block_drops_the_untouched_example_once_json_properties_are_set(): void {
		$def     = Kashi_Registry::get( 'kashi-data-table' );
		$example = $def['content'];
		$this->assertNotSame( '', $example );
		$this->assertSame( $example, Kashi_Blocks::content( $def, $example, '' ) );
		$this->assertSame( '', Kashi_Blocks::content( $def, $example, '{"rows":[]}' ) );
		$this->assertSame( '<table></table>', Kashi_Blocks::content( $def, '<table></table>', '{"rows":[]}' ) );
	}
}
