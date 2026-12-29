<?php
/**
 * Server-side checks of form fields (via the Kashi PHP port).
 *
 * @package Kashi
 */

// phpcs:disable

use Kashi\Persian\Data;
use PHPUnit\Framework\TestCase;

final class ValidationTest extends TestCase {

	protected function setUp(): void {
		$GLOBALS['kashi_test_locale'] = 'fa_IR';
	}

	public function test_valid_values(): void {
		$this->assertTrue( Kashi_Fields::check( 'national_id', '0499370899' ) );
		$this->assertTrue( Kashi_Fields::check( 'mobile', Kashi_Fields::normalize( 'mobile', '+98 912 345 6789' ) ) );
		$this->assertTrue( Kashi_Fields::check( 'card', '5022-2944-2986-5910' ) );
		$this->assertTrue( Kashi_Fields::check( 'postal_code', '۱۳۴۵۶-۷۸۹۱۰' ) );
		$this->assertTrue( Kashi_Fields::check( 'date', '2026-03-21' ) );
		$this->assertTrue( Kashi_Fields::check( 'date', '۱۴۰۵/۰۱/۰۱' ) );
		$this->assertTrue( Kashi_Fields::check( 'province', 'آذربایجان شرقی' ) );
		$this->assertTrue( Kashi_Fields::check( 'city', 'هرچه' ) );
		$this->assertTrue( Kashi_Fields::check( 'national_id', '' ), 'empty is the form’s “required” job' );
	}

	public function test_invalid_values_get_the_shared_kashi_message(): void {
		$this->assertSame( Data::MESSAGES['fa']['nationalId'], Kashi_Fields::check( 'national_id', '1234567890' ) );
		$this->assertSame( Data::MESSAGES['fa']['mobile'], Kashi_Fields::check( 'mobile', '0812345678' ) );
		$this->assertSame( Data::MESSAGES['fa']['card'], Kashi_Fields::check( 'card', '5022294429865911' ) );
		$this->assertSame( Data::MESSAGES['fa']['iban'], Kashi_Fields::check( 'iban', 'IR000000000000000000000000' ) );
		$this->assertSame( Data::MESSAGES['fa']['jalaliDate'], Kashi_Fields::check( 'date', '1403/12/31' ) );
		$this->assertIsString( Kashi_Fields::check( 'province', 'Tehran' ) );

		$GLOBALS['kashi_test_locale'] = 'en_US';
		$this->assertSame( Data::MESSAGES['en']['nationalId'], Kashi_Fields::check( 'national_id', '1234567890' ) );
	}

	public function test_normalize_matches_what_the_element_submits(): void {
		$this->assertSame( '09123456789', Kashi_Fields::normalize( 'mobile', '+۹۸ ۹۱۲ ۳۴۵ ۶۷۸۹' ) );
		$this->assertSame( '1345678910', Kashi_Fields::normalize( 'postal_code', '۱۳۴۵۶-۷۸۹۱۰' ) );
		$this->assertSame( '', Kashi_Fields::normalize( 'national_id', '<b></b>' ) );
		$this->assertNotTrue( Kashi_Fields::check_raw( 'national_id', 'abc' ) );
		$this->assertTrue( Kashi_Fields::check_raw( 'national_id', ' ' ) );
		$this->assertTrue( Kashi_Fields::check_raw( 'mobile', '+98 912 345 6789' ) );
	}

	public function test_woocommerce_states_are_kashi_provinces(): void {
		$names = array_column( Data::PROVINCES, 0 );
		$this->assertCount( count( $names ), Kashi_WooCommerce::STATES );
		foreach ( Kashi_WooCommerce::STATES as $code => $name ) {
			$this->assertContains( $name, $names, "$code" );
		}
	}

	public function test_jalali_format(): void {
		$ts = ( new DateTimeImmutable( '2026-03-21 10:30:00', new DateTimeZone( 'Asia/Tehran' ) ) )->getTimestamp();
		$this->assertSame( '۱ فروردین ۱۴۰۵', Kashi_Jalali::format( 'j F Y', $ts ) );
		$this->assertSame( '1405/01/01 10:30', Kashi_Jalali::format( 'Y/m/d H:i', $ts, null, false ) );
		$this->assertSame( 'شنبه', Kashi_Jalali::format( 'l', $ts ) );
		$this->assertSame( 'Y', Kashi_Jalali::format( '\Y', $ts, null, false ) );
		$this->assertSame( '2026-03-21T10:30:00+03:30', Kashi_Jalali::filter_wp_date( '2026-03-21T10:30:00+03:30', 'c', $ts, null ) );
	}
}
