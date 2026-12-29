<?php
/**
 * WooCommerce: national ID, mobile, postal code and city at checkout; Persian dates in the orders admin.
 *
 * Every part is a switch in Settings → Kashi and is off by default.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Classic checkout ([woocommerce_checkout]) gets Kashi fields; the Checkout block gets the national ID as an
 * additional field. Both are checked on the server with the Kashi PHP port.
 */
final class Kashi_WooCommerce {

	/**
	 * WooCommerce's Iranian state codes → province names as Kashi spells them.
	 */
	const STATES = array(
		'EAZ' => 'آذربایجان شرقی',
		'WAZ' => 'آذربایجان غربی',
		'ADL' => 'اردبیل',
		'ESF' => 'اصفهان',
		'ABZ' => 'البرز',
		'ILM' => 'ایلام',
		'BHR' => 'بوشهر',
		'THR' => 'تهران',
		'CHB' => 'چهارمحال و بختیاری',
		'SKH' => 'خراسان جنوبی',
		'RKH' => 'خراسان رضوی',
		'NKH' => 'خراسان شمالی',
		'KHZ' => 'خوزستان',
		'ZJN' => 'زنجان',
		'SMN' => 'سمنان',
		'SBN' => 'سیستان و بلوچستان',
		'FRS' => 'فارس',
		'GZN' => 'قزوین',
		'QHM' => 'قم',
		'KRD' => 'کردستان',
		'KRN' => 'کرمان',
		'KRH' => 'کرمانشاه',
		'KBD' => 'کهگیلویه و بویراحمد',
		'GLS' => 'گلستان',
		'GIL' => 'گیلان',
		'LRS' => 'لرستان',
		'MZN' => 'مازندران',
		'MKZ' => 'مرکزی',
		'HRZ' => 'هرمزگان',
		'HDN' => 'همدان',
		'YZD' => 'یزد',
	);

	const BLOCK_FIELD = 'kashi/national-id';

	/**
	 * Hooks.
	 */
	public static function init() {
		$s = Kashi_Settings::all();

		if ( 'off' !== $s['woo_national_id'] || $s['woo_mobile'] || $s['woo_postcode'] || $s['woo_city'] ) {
			add_filter( 'woocommerce_billing_fields', array( __CLASS__, 'billing_fields' ), 20 );
			add_filter( 'woocommerce_shipping_fields', array( __CLASS__, 'shipping_fields' ), 20 );
			foreach ( array_keys( Kashi_Fields::kinds() ) as $kind ) {
				add_filter( 'woocommerce_form_field_kashi_' . $kind, array( __CLASS__, 'form_field' ), 10, 4 );
			}
			add_action( 'woocommerce_after_checkout_validation', array( __CLASS__, 'validate_classic' ), 10, 2 );
			add_action( 'woocommerce_blocks_validate_location_address_fields', array( __CLASS__, 'validate_block_address' ), 10, 3 );
		}
		if ( 'off' !== $s['woo_national_id'] ) {
			add_filter( 'woocommerce_admin_billing_fields', array( __CLASS__, 'admin_billing_fields' ) );
			add_action( 'woocommerce_init', array( __CLASS__, 'block_field' ) );
		}
		if ( $s['woo_city'] ) {
			add_action( 'wp_footer', array( __CLASS__, 'city_script' ) );
		}
		if ( $s['woo_jalali'] ) {
			add_action( 'current_screen', array( __CLASS__, 'jalali_screen' ) );
		}
	}

	/**
	 * Billing fields.
	 *
	 * @param array $fields Checkout fields.
	 * @return array
	 */
	public static function billing_fields( $fields ) {
		return self::address_fields( $fields, 'billing' );
	}

	/**
	 * Shipping fields.
	 *
	 * @param array $fields Checkout fields.
	 * @return array
	 */
	public static function shipping_fields( $fields ) {
		return self::address_fields( $fields, 'shipping' );
	}

	/**
	 * Swaps WooCommerce inputs for Kashi fields.
	 *
	 * @param array  $fields Fields of one address.
	 * @param string $group  billing or shipping.
	 * @return array
	 */
	private static function address_fields( $fields, $group ) {
		$s = Kashi_Settings::all();
		if ( 'billing' === $group && 'off' !== $s['woo_national_id'] ) {
			$fields['billing_national_id'] = array(
				'type'     => 'kashi_national_id',
				'label'    => __( 'National ID', 'kashi' ),
				'required' => 'required' === $s['woo_national_id'],
				'class'    => array( 'form-row-wide' ),
				'priority' => 25,
			);
		}
		$swap = array(
			'phone'    => $s['woo_mobile'] ? 'kashi_mobile' : '',
			'postcode' => $s['woo_postcode'] ? 'kashi_postal_code' : '',
			'city'     => $s['woo_city'] ? 'kashi_city' : '',
		);
		foreach ( $swap as $key => $type ) {
			if ( $type && isset( $fields[ $group . '_' . $key ] ) ) {
				$fields[ $group . '_' . $key ]['type'] = $type;
			}
		}
		return $fields;
	}

	/**
	 * HTML of a Kashi field inside WooCommerce's usual form row.
	 *
	 * @param string $field Default HTML (empty for unknown types).
	 * @param string $key   Field name.
	 * @param array  $args  Field arguments.
	 * @param string $value Current value.
	 * @return string
	 */
	public static function form_field( $field, $key, $args, $value ) {
		$kind    = substr( (string) $args['type'], strlen( 'kashi_' ) );
		$classes = array_merge( array( 'form-row' ), (array) $args['class'], array( 'kashi-woo-field' ) );
		if ( ! empty( $args['required'] ) ) {
			$classes[] = 'validate-required';
		}
		$values = array(
			'label'    => isset( $args['label'] ) ? wp_strip_all_tags( (string) $args['label'] ) : '',
			'value'    => (string) $value,
			'required' => ! empty( $args['required'] ),
			'id'       => $key,
		);
		if ( 'city' === $kind ) {
			$values['allow-custom'] = true;
			$group                  = 0 === strpos( $key, 'shipping_' ) ? 'shipping' : 'billing';
			$state                  = WC()->checkout() ? (string) WC()->checkout()->get_value( $group . '_state' ) : '';
			if ( isset( self::STATES[ $state ] ) ) {
				$values['province'] = self::STATES[ $state ];
			}
		}
		$html = sprintf(
			'<p class="%1$s" id="%2$s_field" data-priority="%3$s">%4$s</p>',
			esc_attr( implode( ' ', array_filter( $classes ) ) ),
			esc_attr( $key ),
			esc_attr( isset( $args['priority'] ) ? (string) $args['priority'] : '' ),
			Kashi_Fields::render( $kind, $key, $values )
		);
		return $html;
	}

	/**
	 * Kind of a WooCommerce field key, when Kashi checks it.
	 *
	 * @param string $key Field key without group prefix (phone, postcode, national_id).
	 * @return string
	 */
	private static function kind_of( $key ) {
		$s = Kashi_Settings::all();
		if ( 'national_id' === $key && 'off' !== $s['woo_national_id'] ) {
			return 'national_id';
		}
		if ( 'phone' === $key && $s['woo_mobile'] ) {
			return 'mobile';
		}
		if ( 'postcode' === $key && $s['woo_postcode'] ) {
			return 'postal_code';
		}
		return '';
	}

	/**
	 * Classic checkout validation.
	 *
	 * @param array    $data   Posted data.
	 * @param WP_Error $errors Errors.
	 */
	public static function validate_classic( $data, $errors ) {
		foreach ( array( 'billing', 'shipping' ) as $group ) {
			// Without a separate address WooCommerce copies billing to shipping: one mistake, one message.
			if ( 'shipping' === $group && isset( $data['ship_to_different_address'] ) && ! $data['ship_to_different_address'] ) {
				continue;
			}
			$country = isset( $data[ $group . '_country' ] ) ? $data[ $group . '_country' ] : '';
			foreach ( array( 'national_id', 'phone', 'postcode' ) as $key ) {
				$name = $group . '_' . $key;
				$kind = self::kind_of( $key );
				if ( ! $kind || empty( $data[ $name ] ) ) {
					continue;
				}
				// National ID is Iranian whatever the address; phone and postal code only for Iranian addresses.
				if ( 'national_id' !== $key && 'IR' !== $country ) {
					continue;
				}
				$check = Kashi_Fields::check_raw( $kind, $data[ $name ] );
				if ( true !== $check ) {
					$errors->add( $name . '_validation', $check, array( 'id' => $name ) );
				}
			}
		}
	}

	/**
	 * Checkout block: phone and postal code of an Iranian address.
	 *
	 * @param WP_Error $errors Errors.
	 * @param array    $fields Address fields.
	 * @param string   $group  billing or shipping.
	 */
	public static function validate_block_address( $errors, $fields, $group ) {
		if ( empty( $fields['country'] ) || 'IR' !== $fields['country'] ) {
			return;
		}
		foreach ( array( 'phone', 'postcode' ) as $key ) {
			$kind = self::kind_of( $key );
			if ( ! $kind || empty( $fields[ $key ] ) ) {
				continue;
			}
			$check = Kashi_Fields::check_raw( $kind, $fields[ $key ] );
			if ( true !== $check ) {
				$errors->add( 'kashi_invalid_' . $group . '_' . $key, $check );
			}
		}
	}

	/**
	 * Checkout block: national ID as an additional contact field.
	 */
	public static function block_field() {
		if ( ! function_exists( 'woocommerce_register_additional_checkout_field' ) ) {
			return;
		}
		woocommerce_register_additional_checkout_field(
			array(
				'id'                => self::BLOCK_FIELD,
				'label'             => __( 'National ID', 'kashi' ),
				'optionalLabel'     => __( 'National ID (optional)', 'kashi' ),
				'location'          => 'contact',
				'type'              => 'text',
				'required'          => 'required' === Kashi_Settings::get( 'woo_national_id' ),
				'attributes'        => array(
					'autocomplete' => 'off',
					'inputmode'    => 'numeric',
					'maxLength'    => 10,
				),
				'sanitize_callback' => static function ( $value ) {
					return Kashi_Fields::normalize( 'national_id', $value );
				},
				'validate_callback' => static function ( $value ) {
					$check = Kashi_Fields::check( 'national_id', $value );
					return true === $check ? true : new WP_Error( 'kashi_invalid_national_id', $check );
				},
			)
		);
	}

	/**
	 * National ID in the order screen's billing address.
	 *
	 * @param array $fields Admin billing fields.
	 * @return array
	 */
	public static function admin_billing_fields( $fields ) {
		$fields['national_id'] = array(
			'label' => __( 'National ID', 'kashi' ),
			'show'  => true,
		);
		return $fields;
	}

	/**
	 * Keeps the city list on the selected province (classic checkout).
	 */
	public static function city_script() {
		if ( ! function_exists( 'is_checkout' ) || ! is_checkout() ) {
			return;
		}
		$script = 'jQuery(function($){var m=' . wp_json_encode( self::STATES ) . ';'
			. '$(document.body).on("change","#billing_state,#shipping_state",function(){var g=this.id.split("_")[0],c=document.getElementById(g+"_city");'
			. 'if(c&&c.tagName.toLowerCase()==="kashi-city-select"){var p=m[this.value]||"";if(p){c.setAttribute("province",p);}else{c.removeAttribute("province");}}});});';
		wp_print_inline_script_tag( $script );
	}

	/**
	 * Persian dates on the orders screens only.
	 *
	 * @param WP_Screen $screen Current screen.
	 */
	public static function jalali_screen( $screen ) {
		$ids = array( 'edit-shop_order', 'shop_order', 'woocommerce_page_wc-orders' );
		if ( $screen && in_array( $screen->id, $ids, true ) ) {
			require_once KASHI_DIR . 'includes/class-kashi-jalali.php';
			add_filter( 'wp_date', array( 'Kashi_Jalali', 'filter_wp_date' ), 10, 4 );
		}
	}
}
