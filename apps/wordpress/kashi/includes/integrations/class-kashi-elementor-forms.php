<?php
/**
 * Elementor Pro forms: Kashi field types (national ID, mobile, card, IBAN, postal code, date, province, city…).
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers one Elementor Pro form field type per Kashi field kind.
 */
final class Kashi_Elementor_Forms {

	/**
	 * Hooks.
	 */
	public static function init() {
		add_action( 'elementor_pro/forms/fields/register', array( __CLASS__, 'register' ) );
	}

	/**
	 * Registers the field types.
	 *
	 * @param object $registrar Elementor Pro form fields registrar.
	 */
	public static function register( $registrar ) {
		if ( ! class_exists( '\ElementorPro\Modules\Forms\Fields\Field_Base' ) ) {
			return;
		}
		require_once __DIR__ . '/class-kashi-elementor-form-field.php';
		foreach ( array_keys( Kashi_Fields::kinds() ) as $kind ) {
			$registrar->register( new Kashi_Elementor_Form_Field( $kind ) );
		}
	}
}
