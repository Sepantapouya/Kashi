<?php
/**
 * Persian (Jalali) calendar for PHP date formats.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

use Kashi\Persian\Data;
use Kashi\Persian\Persian;

/**
 * Formats a timestamp in the Persian calendar with a PHP date() format, using the Kashi PHP port for the conversion.
 */
final class Kashi_Jalali {

	/**
	 * Like wp_date(), in the Persian calendar. Time parts (H, i, s, a…) stay as WordPress formats them.
	 *
	 * @param string            $format    PHP date format.
	 * @param int               $timestamp Unix timestamp.
	 * @param DateTimeZone|null $timezone  Time zone; the site's by default.
	 * @param bool              $fa_digits Persian digits.
	 * @return string
	 */
	public static function format( $format, $timestamp, $timezone = null, $fa_digits = true ) {
		Kashi_Validation::autoload();
		$timezone = $timezone ? $timezone : wp_timezone();
		$date     = ( new DateTimeImmutable( '@' . (int) $timestamp ) )->setTimezone( $timezone );
		$j        = Persian::toJalali( $date );
		$month    = Data::JALALI_MONTHS[ $j->month - 1 ];
		$weekday  = Data::WEEKDAYS[ Persian::jalaliWeekday( $date ) ];
		$out      = '';
		$length   = strlen( $format );
		for ( $i = 0; $i < $length; $i++ ) {
			$c = $format[ $i ];
			if ( '\\' === $c && $i + 1 < $length ) {
				$out .= $format[ ++$i ];
				continue;
			}
			switch ( $c ) {
				case 'Y':
				case 'o':
					$out .= $j->year;
					break;
				case 'y':
					$out .= sprintf( '%02d', $j->year % 100 );
					break;
				case 'm':
					$out .= sprintf( '%02d', $j->month );
					break;
				case 'n':
					$out .= $j->month;
					break;
				case 'd':
					$out .= sprintf( '%02d', $j->day );
					break;
				case 'j':
					$out .= $j->day;
					break;
				case 'F':
				case 'M':
					$out .= $month;
					break;
				case 'l':
				case 'D':
					$out .= $weekday;
					break;
				case 'S':
					break;
				case 't':
					$out .= Persian::jalaliMonthLength( $j->year, $j->month );
					break;
				case 'L':
					$out .= Persian::isLeapJalaliYear( $j->year ) ? '1' : '0';
					break;
				case 'a':
				case 'A':
					$out .= (int) $date->format( 'G' ) < 12 ? 'ق.ظ' : 'ب.ظ';
					break;
				default:
					$out .= ctype_alpha( $c ) ? $date->format( $c ) : $c;
			}
		}
		return $fa_digits ? Persian::toFaDigits( $out ) : $out;
	}

	/**
	 * Filter for wp_date: same format, Persian calendar.
	 *
	 * @param string            $date      Formatted date.
	 * @param string            $format    Format.
	 * @param int               $timestamp Timestamp.
	 * @param DateTimeZone|null $timezone  Time zone.
	 * @return string
	 */
	public static function filter_wp_date( $date, $format, $timestamp, $timezone ) {
		// Machine formats (ISO 8601, RFC 2822, Unix) stay Gregorian.
		if ( in_array( $format, array( 'c', 'r', 'U', DATE_ATOM, DATE_RFC3339, 'Y-m-d', 'Y-m-d H:i:s' ), true ) ) {
			return $date;
		}
		return self::format( $format, $timestamp, $timezone );
	}
}
