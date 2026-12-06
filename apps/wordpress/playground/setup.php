<?php
/**
 * Demo content for WordPress Playground (manual testing and the e2e test): pages with Kashi blocks, shortcodes,
 * an Elementor page, a Contact Form 7 form with Kashi fields, a WooCommerce product and a classic checkout page.
 *
 * Run by playground/blueprint.json (mounted at /kashi-playground).
 *
 * @package Kashi
 */

// phpcs:disable

require_once '/wordpress/wp-load.php';

// Save the pages as an administrator does from the editor: without a user, kses filters post content and the
// unslashing on that path breaks the JSON attributes of blocks, so WordPress saved them without attributes.
wp_set_current_user( 1 );
kses_remove_filters();

update_option(
	'kashi_settings',
	array(
		'theme'           => 'light',
		'brand_source'    => 'kashi',
		'brand_color'     => '#0b8077',
		'font'            => 'kashi',
		'font_site'       => false,
		'woo_national_id' => 'optional',
		'woo_mobile'      => true,
		'woo_postcode'    => true,
		'woo_city'        => true,
		'woo_jalali'      => true,
	)
);
update_option( 'elementor_onboarded', true );
update_option( 'permalink_structure', '/%postname%/' );

function kashi_demo_page( $slug, $title, $content, $meta = array() ) {
	$existing = get_page_by_path( $slug );
	if ( $existing ) {
		wp_delete_post( $existing->ID, true );
	}
	$id = wp_insert_post(
		array(
			'post_type'    => 'page',
			'post_status'  => 'publish',
			'post_name'    => $slug,
			'post_title'   => $title,
			'post_content' => wp_slash( $content ),
		)
	);
	// Block attributes reach the database byte for byte, without the (un)slashing of wp_insert_post().
	global $wpdb;
	$wpdb->update( $wpdb->posts, array( 'post_content' => $content ), array( 'ID' => $id ) );
	clean_post_cache( $id );
	foreach ( $meta as $key => $value ) {
		update_post_meta( $id, $key, $value );
	}
	return $id;
}

// Blocks: attributes serialized the way the block editor saves them.
kashi_demo_page(
	'kashi-blocks',
	'بلوک‌های کاشی',
	'<!-- wp:kashi/date-picker {"label":"تاریخ تحویل","name":"delivery","holidays":true} /-->' . "\n" .
	'<!-- wp:kashi/national-id {"label":"کد ملی","name":"national_id"} /-->' . "\n" .
	'<!-- wp:kashi/tabs /-->' . "\n" .
	'<!-- wp:kashi/button {"variant":"primary","kashiContent":"ثبت سفارش"} /-->' . "\n" .
	'<!-- wp:kashi/data-table ' . serialize_block_attributes(
		array(
			'caption'    => 'سفارش‌ها',
			'kashiProps' => wp_json_encode(
				array(
					'columns' => array( array( 'key' => 'name', 'label' => 'نام' ), array( 'key' => 'city', 'label' => 'شهر' ) ),
					'rows'    => array( array( 'name' => 'سارا', 'city' => 'تبریز' ), array( 'name' => 'رضا', 'city' => 'شیراز' ) ),
				),
				JSON_UNESCAPED_UNICODE
			),
		)
	) . ' /-->'
);

// For CI diagnostics: the saved content and the attributes WordPress parses from it.
$kashi_blocks_page = get_page_by_path( 'kashi-blocks' );
if ( $kashi_blocks_page && is_writable( __DIR__ ) ) {
	$parsed = array_map(
		static function ( $b ) {
			return $b['blockName'] . ' ' . wp_json_encode( $b['attrs'], JSON_UNESCAPED_UNICODE );
		},
		array_filter( parse_blocks( $kashi_blocks_page->post_content ), static fn( $b ) => null !== $b['blockName'] )
	);
	file_put_contents( __DIR__ . '/blocks-saved.txt', $kashi_blocks_page->post_content . "\n--- parsed:\n" . implode( "\n", $parsed ) . "\n" );
}

// Shortcodes.
kashi_demo_page(
	'kashi-shortcodes',
	'شورت‌کدهای کاشی',
	"[kashi-mobile label=\"موبایل\" name=\"mobile\"]\n\n[kashi-card-number label=\"شمارهٔ کارت\" name=\"card\"]\n\n[kashi-countdown seconds=\"93784\" variant=\"blocks\"]\n\n[kashi-alert tone=\"success\" heading=\"پرداخت موفق\"]سفارش شما ثبت شد.[/kashi-alert]"
);

// A page without Kashi: nothing of Kashi may load here.
kashi_demo_page( 'plain', 'صفحهٔ ساده', '<!-- wp:paragraph --><p>بدون کامپوننت.</p><!-- /wp:paragraph -->' );

// Elementor page with Kashi widgets.
if ( did_action( 'elementor/loaded' ) ) {
	$data = array(
		array(
			'id'       => 'k1sec01',
			'elType'   => 'section',
			'settings' => array(),
			'elements' => array(
				array(
					'id'       => 'k1col01',
					'elType'   => 'column',
					'settings' => array( '_column_size' => 100 ),
					'elements' => array(
						array(
							'id'         => 'k1wid01',
							'elType'     => 'widget',
							'widgetType' => 'kashi-date-picker',
							'settings'   => array(
								'kashi_label'    => 'تاریخ نوبت',
								'kashi_holidays' => 'yes',
							),
							'elements'   => array(),
						),
						array(
							'id'         => 'k1wid02',
							'elType'     => 'widget',
							'widgetType' => 'kashi-stat-card',
							'settings'   => array(
								'kashi_label'  => 'فروش امروز',
								'kashi_value'  => '12500000',
								'kashi_unit'   => 'تومان',
								'kashi_change' => '12',
							),
							'elements'   => array(),
						),
						array(
							'id'         => 'k1wid03',
							'elType'     => 'widget',
							'widgetType' => 'kashi-province-select',
							'settings'   => array( 'kashi_label' => 'استان' ),
							'elements'   => array(),
						),
					),
					'isInner'  => false,
				),
			),
			'isInner'  => false,
		),
	);
	kashi_demo_page(
		'kashi-elementor',
		'کاشی در المنتور',
		'',
		array(
			'_elementor_edit_mode'     => 'builder',
			'_elementor_template_type' => 'wp-page',
			'_elementor_version'       => defined( 'ELEMENTOR_VERSION' ) ? ELEMENTOR_VERSION : '3.0.0',
			'_elementor_data'          => wp_slash( wp_json_encode( $data ) ),
		)
	);
}

// Contact Form 7 with Kashi fields.
if ( class_exists( 'WPCF7_ContactForm' ) ) {
	$form  = WPCF7_ContactForm::get_template( array( 'title' => 'فرم کاشی' ) );
	$props = $form->get_properties();
	$props['form'] = "[kashi_national_id* national-id \"کد ملی\"]\n\n[kashi_mobile* mobile \"موبایل\"]\n\n[kashi_iban iban \"شبا\"]\n\n[kashi_date date \"تاریخ\"]\n\n[kashi_province province \"استان\"]\n\n[submit \"ارسال\"]";
	$props['mail']['body'] = "[national-id] [mobile] [iban] [date] [province]";
	$form->set_properties( $props );
	$form->save();
	kashi_demo_page( 'kashi-cf7', 'فرم تماس کاشی', '[contact-form-7 id="' . $form->id() . '" title="فرم کاشی"]' );
}

// WooCommerce: one product and a classic (shortcode) checkout page.
if ( class_exists( 'WooCommerce' ) ) {
	update_option( 'woocommerce_default_country', 'IR:THR' );
	update_option( 'woocommerce_currency', 'IRT' );
	update_option( 'woocommerce_allowed_countries', 'specific' );
	update_option( 'woocommerce_specific_allowed_countries', array( 'IR' ) );
	update_option( 'woocommerce_onboarding_profile', array( 'skipped' => true ) );
	update_option( 'woocommerce_cod_settings', array( 'enabled' => 'yes', 'title' => 'پرداخت در محل' ) );
	$product = new WC_Product_Simple();
	$product->set_name( 'کاشی فیروزه‌ای' );
	$product->set_regular_price( '250000' );
	$product->set_status( 'publish' );
	$product->save();
	update_option( 'kashi_demo_product', $product->get_id() );
	$checkout = kashi_demo_page( 'classic-checkout', 'تسویه‌حساب', '[woocommerce_checkout]' );
	update_option( 'woocommerce_checkout_page_id', $checkout );
}

flush_rewrite_rules();
