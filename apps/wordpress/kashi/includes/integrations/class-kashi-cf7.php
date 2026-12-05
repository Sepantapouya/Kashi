<?php
/**
 * Contact Form 7: [kashi_mobile* your-mobile "Mobile"] and the other Kashi fields.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Form tags kashi_<kind> (and kashi_<kind>* for required) for every Kashi field kind, checked on the server.
 */
final class Kashi_CF7 {

	/**
	 * Hooks.
	 */
	public static function init() {
		add_action( 'wpcf7_init', array( __CLASS__, 'register' ) );
		foreach ( array_keys( Kashi_Fields::kinds() ) as $kind ) {
			add_filter( 'wpcf7_validate_kashi_' . $kind, array( __CLASS__, 'validate' ), 10, 2 );
			add_filter( 'wpcf7_validate_kashi_' . $kind . '*', array( __CLASS__, 'validate' ), 10, 2 );
		}
	}

	/**
	 * Registers the form tags.
	 */
	public static function register() {
		$types = array();
		foreach ( array_keys( Kashi_Fields::kinds() ) as $kind ) {
			$types[] = 'kashi_' . $kind;
			$types[] = 'kashi_' . $kind . '*';
		}
		wpcf7_add_form_tag( $types, array( __CLASS__, 'render' ), array( 'name-attr' => true ) );
	}

	/**
	 * Field kind of a tag: kashi_postal_code* → postal_code.
	 *
	 * @param WPCF7_FormTag $tag Form tag.
	 * @return string
	 */
	private static function kind( $tag ) {
		return substr( $tag->basetype, strlen( 'kashi_' ) );
	}

	/**
	 * Form tag HTML. The first quoted value is the label: [kashi_national_id* nid "کد ملی"].
	 * kashi_city takes the province as an option, with _ for spaces: [kashi_city city province:آذربایجان_شرقی].
	 *
	 * @param WPCF7_FormTag $tag Form tag.
	 * @return string
	 */
	public static function render( $tag ) {
		if ( empty( $tag->name ) ) {
			return '';
		}
		$error  = wpcf7_get_validation_error( $tag->name );
		$values = array(
			'label'    => (string) reset( $tag->values ),
			'value'    => (string) wpcf7_get_hangover( $tag->name, '' ),
			'required' => $tag->is_required(),
			'class'    => $tag->get_class_option( wpcf7_form_controls_class( $tag->type, 'kashi-cf7' ) ),
			'id'       => $tag->get_id_option(),
		);
		if ( 'city' === self::kind( $tag ) ) {
			$province = $tag->get_option( 'province', '', true );
			if ( $province ) {
				$values['province'] = str_replace( '_', ' ', (string) $province );
			}
		}
		return sprintf(
			'<span class="wpcf7-form-control-wrap" data-name="%1$s">%2$s%3$s</span>',
			esc_attr( $tag->name ),
			Kashi_Fields::render( self::kind( $tag ), $tag->name, $values ),
			$error
		);
	}

	/**
	 * Server-side validation.
	 *
	 * @param WPCF7_Validation $result Validation result.
	 * @param WPCF7_FormTag    $tag    Form tag.
	 * @return WPCF7_Validation
	 */
	public static function validate( $result, $tag ) {
		// CF7 checks its own nonce before validation runs.
		// phpcs:ignore WordPress.Security.NonceVerification.Missing
		$raw   = isset( $_POST[ $tag->name ] ) ? sanitize_text_field( wp_unslash( $_POST[ $tag->name ] ) ) : '';
		$value = Kashi_Fields::normalize( self::kind( $tag ), $raw );
		if ( '' === $value ) {
			if ( $tag->is_required() ) {
				$result->invalidate( $tag, wpcf7_get_message( 'invalid_required' ) );
			}
			return $result;
		}
		$check = Kashi_Fields::check( self::kind( $tag ), $value );
		if ( true !== $check ) {
			$result->invalidate( $tag, $check );
		}
		return $result;
	}
}
