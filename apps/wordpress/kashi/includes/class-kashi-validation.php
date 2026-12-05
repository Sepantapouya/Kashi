<?php
/**
 * Server-side checks for Persian form fields.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

use Kashi\Persian\Data;
use Kashi\Persian\Persian;

/**
 * Wraps the Kashi PHP port (ports/php, Composer package kashi-ui/persian), copied into lib/persian at build time,
 * so a value is valid on the server exactly when it is valid in the browser.
 */
final class Kashi_Validation {

	/**
	 * Registers an autoloader for Kashi\Persian unless another plugin already loaded the Composer package.
	 */
	public static function autoload() {
		static $done = false;
		if ( $done ) {
			return;
		}
		$done = true;
		spl_autoload_register(
			static function ( $class_name ) {
				$prefix = 'Kashi\\Persian\\';
				if ( 0 !== strpos( $class_name, $prefix ) ) {
					return;
				}
				$file = KASHI_DIR . 'lib/persian/' . str_replace( '\\', '/', substr( $class_name, strlen( $prefix ) ) ) . '.php';
				if ( is_readable( $file ) ) {
					require_once $file;
				}
			}
		);
	}

	/**
	 * Kinds of value this class checks.
	 *
	 * @return string[]
	 */
	public static function types() {
		return array( 'national_id', 'legal_id', 'economic_code', 'mobile', 'landline', 'card', 'iban', 'postal_code', 'sayad', 'tax_id', 'bill_id', 'date', 'jalali_date', 'province' );
	}

	/**
	 * Raw value as the Kashi field submits it: Latin digits, no spaces or dashes for numbers.
	 *
	 * @param string $type  Kind of value.
	 * @param string $value Submitted value.
	 * @return string
	 */
	public static function normalize( $type, $value ) {
		self::autoload();
		$value = Persian::jsTrim( (string) $value );
		switch ( $type ) {
			case 'mobile':
				return Persian::normalizeMobile( $value );
			case 'landline':
				return Persian::normalizeLandline( $value );
			case 'iban':
				$digits = Persian::ibanDigits( $value );
				return '' === $digits ? '' : 'IR' . $digits;
			case 'tax_id':
				return Persian::normalizeTaxId( $value );
			case 'national_id':
			case 'legal_id':
			case 'economic_code':
			case 'card':
			case 'postal_code':
			case 'sayad':
			case 'bill_id':
				return Persian::onlyDigits( $value );
			default:
				return Persian::toEnDigits( $value );
		}
	}

	/**
	 * Checks a value.
	 *
	 * @param string $type  Kind of value, one of types().
	 * @param string $value Submitted value. Empty values are valid here; “required” is the form's job.
	 * @return true|string True, or the error message in the site language.
	 */
	public static function check( $type, $value ) {
		self::autoload();
		$value = Persian::jsTrim( (string) $value );
		if ( '' === $value ) {
			return true;
		}
		$map = array(
			'national_id'   => array( 'isValidNationalId', 'nationalId' ),
			'legal_id'      => array( 'isValidLegalId', 'legalId' ),
			'economic_code' => array( 'isValidEconomicCode', 'economicCode' ),
			'mobile'        => array( 'isValidMobile', 'mobile' ),
			'landline'      => array( 'isValidLandline', 'landline' ),
			'card'          => array( 'isValidCardNumber', 'card' ),
			'iban'          => array( 'isValidIban', 'iban' ),
			'postal_code'   => array( 'isValidPostalCode', 'postal' ),
			'sayad'         => array( 'isValidSayad', 'sayad' ),
			'tax_id'        => array( 'isValidTaxId', 'taxId' ),
			'bill_id'       => array( 'isValidBillId', 'billId' ),
		);
		if ( isset( $map[ $type ] ) ) {
			$method = $map[ $type ][0];
			return Persian::$method( $value ) ? true : self::message( $map[ $type ][1] );
		}
		if ( 'date' === $type || 'jalali_date' === $type ) {
			return null !== self::parse_date( $value ) ? true : self::message( 'jalaliDate' );
		}
		if ( 'province' === $type ) {
			foreach ( Data::PROVINCES as $province ) {
				if ( $province[0] === $value ) {
					return true;
				}
			}
			return __( 'Choose a province from the list.', 'kashi' );
		}
		return true;
	}

	/**
	 * A date from a Kashi date picker (Gregorian YYYY-MM-DD) or typed in the Persian calendar (1403/05/12).
	 *
	 * @param string $value Date text.
	 * @return DateTimeImmutable|null
	 */
	public static function parse_date( $value ) {
		self::autoload();
		$value = Persian::toEnDigits( Persian::jsTrim( (string) $value ) );
		if ( preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/', $value, $m ) && (int) $m[1] > 1700 ) {
			return checkdate( (int) $m[2], (int) $m[3], (int) $m[1] ) ? new DateTimeImmutable( $value ) : null;
		}
		return Persian::parseJalali( $value );
	}

	/**
	 * Error message from the shared Kashi messages, in Persian on Persian sites and English elsewhere.
	 *
	 * @param string $key Message key in Data::MESSAGES.
	 * @return string
	 */
	public static function message( $key ) {
		$lang = Kashi_Registry::is_persian() ? 'fa' : 'en';
		return isset( Data::MESSAGES[ $lang ][ $key ] ) ? Data::MESSAGES[ $lang ][ $key ] : __( 'This value is not valid.', 'kashi' );
	}
}
