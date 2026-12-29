<?php
/**
 * Persian form fields shared by Contact Form 7, Elementor Pro forms and WooCommerce.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Each field kind is a Kashi element (what the visitor types into) plus a server-side check.
 */
final class Kashi_Fields {

	/**
	 * Field kinds: element tag, label and Kashi_Validation type.
	 *
	 * @return array<string, array{tag: string, label: string, check: string}>
	 */
	public static function kinds() {
		return array(
			'national_id' => array(
				'tag'   => 'kashi-national-id',
				'label' => __( 'National ID', 'kashi' ),
				'check' => 'national_id',
			),
			'legal_id'    => array(
				'tag'   => 'kashi-legal-id',
				'label' => __( 'Company national ID', 'kashi' ),
				'check' => 'legal_id',
			),
			'mobile'      => array(
				'tag'   => 'kashi-mobile',
				'label' => __( 'Mobile', 'kashi' ),
				'check' => 'mobile',
			),
			'landline'    => array(
				'tag'   => 'kashi-landline',
				'label' => __( 'Phone', 'kashi' ),
				'check' => 'landline',
			),
			'card'        => array(
				'tag'   => 'kashi-card-number',
				'label' => __( 'Card number', 'kashi' ),
				'check' => 'card',
			),
			'iban'        => array(
				'tag'   => 'kashi-iban',
				'label' => __( 'IBAN (Sheba)', 'kashi' ),
				'check' => 'iban',
			),
			'postal_code' => array(
				'tag'   => 'kashi-postal-code',
				'label' => __( 'Postal code', 'kashi' ),
				'check' => 'postal_code',
			),
			'date'        => array(
				'tag'   => 'kashi-date-picker',
				'label' => __( 'Date (Persian calendar)', 'kashi' ),
				'check' => 'date',
			),
			'province'    => array(
				'tag'   => 'kashi-province-select',
				'label' => __( 'Province', 'kashi' ),
				'check' => 'province',
			),
			'city'        => array(
				'tag'   => 'kashi-city-select',
				'label' => __( 'City', 'kashi' ),
				'check' => '',
			),
		);
	}

	/**
	 * One kind, or null.
	 *
	 * @param string $kind Field kind.
	 * @return array|null
	 */
	public static function get( $kind ) {
		$kinds = self::kinds();
		return isset( $kinds[ $kind ] ) ? $kinds[ $kind ] : null;
	}

	/**
	 * HTML of a field.
	 *
	 * @param string $kind   Field kind.
	 * @param string $name   Form field name; the element submits its raw value under this name.
	 * @param array  $values Other element attributes (label, value, required, placeholder, error, id…).
	 * @return string
	 */
	public static function render( $kind, $name, array $values = array() ) {
		$field = self::get( $kind );
		if ( ! $field ) {
			return '';
		}
		$extra = array();
		foreach ( array( 'class', 'id' ) as $key ) {
			if ( isset( $values[ $key ] ) ) {
				$extra[ $key ] = $values[ $key ];
				unset( $values[ $key ] );
			}
		}
		$values['name'] = $name;
		return Kashi_Renderer::render( $field['tag'], $values, '', '', $extra );
	}

	/**
	 * Server-side check of a submitted value.
	 *
	 * @param string $kind  Field kind.
	 * @param string $value Submitted value.
	 * @return true|string True or an error message.
	 */
	public static function check( $kind, $value ) {
		$field = self::get( $kind );
		if ( ! $field || '' === $field['check'] ) {
			return true;
		}
		return Kashi_Validation::check( $field['check'], $value );
	}

	/**
	 * Server-side check of a value as it was posted. Letters in a number field are dropped by normalize();
	 * without this, “abc” would count as an empty value and pass.
	 *
	 * @param string $kind Field kind.
	 * @param string $raw  Posted value.
	 * @return true|string True or an error message.
	 */
	public static function check_raw( $kind, $raw ) {
		$value = self::normalize( $kind, $raw );
		return self::check( $kind, '' === $value ? sanitize_text_field( (string) $raw ) : $value );
	}

	/**
	 * Submitted value, normalized to what the Kashi element sends (Latin digits, no separators).
	 *
	 * @param string $kind  Field kind.
	 * @param string $value Raw value.
	 * @return string
	 */
	public static function normalize( $kind, $value ) {
		$field = self::get( $kind );
		$value = sanitize_text_field( (string) $value );
		return $field && '' !== $field['check'] ? Kashi_Validation::normalize( $field['check'], $value ) : $value;
	}
}
