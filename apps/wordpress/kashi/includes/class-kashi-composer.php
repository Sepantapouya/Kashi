<?php
/**
 * Turns the code-free fields of a widget (rows, texts, buttons) into the inner HTML, JSON attributes and properties
 * the component reads.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

use Kashi\Persian\Persian;

/**
 * The shape of every field comes from generated/elements/<slug>.php ("struct"), so nothing here names a component.
 *
 * Templates: {{x}} escaped, {{{x}}} HTML that already went through wp_kses(), {{a|b}} the first one that is not
 * empty (a literal when no field has that name), {{#x}}…{{/x}} when x is set, {{^x}}…{{/x}} when it is empty,
 * {{#x=v}}…{{/x=v}} when x equals v.
 */
final class Kashi_Composer {

	/**
	 * Builds everything an element needs from its settings.
	 *
	 * @param array  $def      Element definition.
	 * @param array  $settings Part ID => rows (repeater) or field values keyed by "<part>_<field>".
	 * @param string $uid      Unique ID for markup that needs one.
	 * @return array{content: string, attrs: array, props: array, before: string, id: string}
	 */
	public static function compose( $def, array $settings, $uid = 'kashi' ) {
		$out = array(
			'content' => '',
			'attrs'   => array(),
			'props'   => array(),
			'before'  => '',
			'id'      => '',
		);
		if ( empty( $def['struct'] ) ) {
			return $out;
		}
		Kashi_Validation::autoload();
		$rows = array();
		foreach ( $def['struct'] as $id => $part ) {
			$rows[ $id ] = self::rows( $id, $part, $settings );
		}
		foreach ( $def['struct'] as $id => $part ) {
			$extra = isset( $part['extra'] ) ? self::values( $part['extra'], $settings, $id . '_' ) : array();
			if ( 'opener' === $part['kind'] ) {
				$v = $rows[ $id ][0];
				if ( '' !== $v['opener_text'] ) {
					$out['id']     = $uid;
					$out['before'] = self::fill( '<button type="button" class="k-btn k-btn--{{opener_variant|primary}}" ' . $part['attr'] . '="{{uid}}">{{opener_text}}</button>', $v + array( 'uid' => $uid ) );
				}
				continue;
			}
			if ( 'parent' === $part['to'] ) {
				continue;
			}
			if ( 'html' === $part['to'] ) {
				$out['content'] .= self::html( $def, $part, $rows, $id, $extra, $uid );
				continue;
			}
			$data = self::data( $part, $rows[ $id ] );
			if ( null === $data ) {
				continue;
			}
			if ( ! empty( $part['to']['props'] ) ) {
				$out['props'] = array_merge( $out['props'], $data );
			} elseif ( isset( $part['to']['prop'] ) ) {
				$out['props'][ $part['to']['prop'] ] = $data;
			} else {
				$attr = $part['to']['attr'];
				if ( isset( $part['to']['path'] ) ) {
					$data = array( $part['to']['path'] => $data );
				}
				// Several parts may fill one attribute (an invoice has a head, two parties and its items).
				$out['attrs'][ $attr ] = 'fields' === $part['kind'] || isset( $part['to']['path'] )
					? ( is_array( $data ) && isset( $out['attrs'][ $attr ] ) ? array_merge_recursive( $out['attrs'][ $attr ], $data ) : $data )
					: $data;
			}
		}
		return $out;
	}

	/**
	 * Rows of one part with plain values: repeater rows, or a single row for a group of fields.
	 *
	 * @param string $id       Part ID.
	 * @param array  $part     Part definition.
	 * @param array  $settings Settings.
	 * @return array[]
	 */
	private static function rows( $id, $part, $settings ) {
		if ( 'repeater' !== $part['kind'] ) {
			return array( self::values( $part['fields'], $settings, $id . '_' ) );
		}
		if ( ! empty( $settings[ $id . '_paste' ] ) ) {
			return self::pasted( (string) $settings[ $id . '_paste' ], $part['fields'] );
		}
		$rows = array();
		$list = isset( $settings[ $id ] ) && is_array( $settings[ $id ] ) ? $settings[ $id ] : array();
		foreach ( array_values( $list ) as $i => $row ) {
			$rows[] = array( 'n' => (string) ( $i + 1 ) ) + self::values( $part['fields'], is_array( $row ) ? $row : array(), '' );
		}
		return $rows;
	}

	/**
	 * Tab-separated cells copied from Excel or Google Sheets.
	 *
	 * @param string $text   Pasted text.
	 * @param array  $fields Cell fields, in order.
	 * @return array[]
	 */
	private static function pasted( $text, $fields ) {
		$rows = array();
		foreach ( preg_split( '/\R/u', trim( $text, "\r\n" ) ) as $i => $line ) {
			if ( '' === trim( $line ) ) {
				continue;
			}
			$cells = explode( "\t", $line );
			$row   = array( 'n' => (string) ( $i + 1 ) );
			foreach ( array_keys( $fields ) as $j => $name ) {
				$row[ $name ] = isset( $cells[ $j ] ) ? trim( $cells[ $j ] ) : '';
			}
			$rows[] = $row;
		}
		return $rows;
	}

	/**
	 * Plain values of a set of fields.
	 *
	 * @param array  $fields Field definitions.
	 * @param array  $raw    Raw values (Elementor sends arrays for links and images).
	 * @param string $prefix Key prefix in $raw.
	 * @return array
	 */
	private static function values( $fields, $raw, $prefix ) {
		$out = array();
		foreach ( $fields as $name => $field ) {
			$value = isset( $raw[ $prefix . $name ] ) ? $raw[ $prefix . $name ] : '';
			switch ( $field['type'] ) {
				case 'url':
					$link = is_array( $value ) ? $value : array( 'url' => $value );
					$to   = isset( $link['url'] ) ? trim( (string) $link['url'] ) : '';

					$out[ $name ]            = '' === $to ? '' : esc_url_raw( $to );
					$out[ $name . '_blank' ] = empty( $link['is_external'] ) ? '' : '1';
					break;
				case 'image':
					$src = is_array( $value ) ? ( isset( $value['url'] ) ? $value['url'] : '' ) : $value;
					$alt = is_array( $value ) && ! empty( $value['id'] ) ? get_post_meta( (int) $value['id'], '_wp_attachment_image_alt', true ) : '';

					$out[ $name ]          = '' === (string) $src ? '' : esc_url_raw( (string) $src );
					$out[ $name . '_alt' ] = (string) $alt;
					break;
				case 'switch':
					$out[ $name ] = Kashi_Renderer::truthy( $value ) ? '1' : '';
					break;
				case 'html':
					$out[ $name ] = wp_kses( do_shortcode( shortcode_unautop( (string) $value ) ), Kashi_Registry::allowed_html() );
					break;
				case 'number':
					$out[ $name ] = self::number( $value );
					break;
				case 'date':
				case 'datetime':
					$out[ $name ] = self::date( (string) $value, 'datetime' === $field['type'] );
					break;
				default:
					$out[ $name ] = is_scalar( $value ) ? (string) $value : '';
			}
		}
		return $out;
	}

	/**
	 * A number typed with Persian digits or thousands separators, or '' when it is not a number.
	 *
	 * @param mixed $value Raw value.
	 * @return string
	 */
	private static function number( $value ) {
		$text = is_scalar( $value ) ? Persian::toEnDigits( trim( (string) $value ) ) : '';
		$text = str_replace( array( '٫', '٬', ',', '،', ' ' ), array( '.', '', '', '', '' ), $text );
		return is_numeric( $text ) ? $text : '';
	}

	/**
	 * ISO date from a Persian (1405/09/10) or Gregorian (2026-12-01) one, with an optional time.
	 *
	 * @param string $value     Typed date.
	 * @param bool   $with_time Whether a time is kept.
	 * @return string
	 */
	public static function date( $value, $with_time = false ) {
		Kashi_Validation::autoload();
		$text = Persian::toEnDigits( trim( $value ) );
		if ( ! preg_match( '~^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2}))?~', $text, $m ) ) {
			return '';
		}
		list( , $y, $mo, $d ) = array_map( 'intval', $m );
		if ( $y < 1700 ) {
			if ( ! Persian::isValidJalaliDate( $y, $mo, $d ) ) {
				return '';
			}
			$iso = Persian::toGregorian( $y, $mo, $d )->format( 'Y-m-d' );
		} elseif ( checkdate( $mo, $d, $y ) ) {
			$iso = sprintf( '%04d-%02d-%02d', $y, $mo, $d );
		} else {
			return '';
		}
		if ( $with_time && isset( $m[5] ) ) {
			$iso .= sprintf( 'T%02d:%02d:00', (int) $m[4], (int) $m[5] );
		}
		return $iso;
	}

	/**
	 * Inner HTML of one part.
	 *
	 * @param array  $def   Element definition.
	 * @param array  $part  Part definition.
	 * @param array  $rows  Rows of every part, keyed by part ID.
	 * @param string $id    Part ID.
	 * @param array  $extra Values of the part's own extra fields.
	 * @param string $uid   Unique ID.
	 * @return string
	 */
	private static function html( $def, $part, $rows, $id, $extra, $uid ) {
		$list = $rows[ $id ];
		$html = '';
		if ( isset( $part['tree'] ) ) {
			$html = self::tree_html( self::nest( $list, $part['tree'] ), $part, $uid );
		} else {
			$open = null;
			foreach ( $list as $row ) {
				$row += $extra;
				if ( isset( $part['columnsFrom'] ) ) {
					$row['@cols'] = max( 1, count( $rows[ $part['columnsFrom'] ] ) );
				}
				if ( isset( $part['inside'] ) ) {
					$child         = $def['struct'][ $part['inside'] ];
					$row['inside'] = '';
					foreach ( $rows[ $part['inside'] ] as $inner ) {
						if ( (string) (int) $inner[ $child['by'] ] === $row['n'] ) {
							$row['inside'] .= self::fill( $child['tpl'], $inner );
						}
					}
				}
				if ( isset( $part['group'] ) && $row[ $part['group'] ] !== $open ) {
					$html .= null === $open || '' === $open ? '' : $part['groupWrap'][1];
					$open  = $row[ $part['group'] ];
					$html .= '' === $open ? '' : self::fill( $part['groupWrap'][0], $row );
				}
				$html .= self::fill( $part['tpl'], $row );
			}
			if ( isset( $part['group'] ) && null !== $open && '' !== $open ) {
				$html .= $part['groupWrap'][1];
			}
		}
		if ( ! isset( $part['wrap'] ) || ( '' === $html && 'buttons' === $id ) ) {
			return $html;
		}
		return self::fill( $part['wrap'][0], $extra ) . $html . self::fill( $part['wrap'][1], $extra );
	}

	/**
	 * Flat rows with a level (1, 2, 3…) → nested rows under "@children".
	 *
	 * @param array[] $rows Rows.
	 * @param string  $key  Field that holds the level.
	 * @return array[]
	 */
	private static function nest( $rows, $key ) {
		$root  = array();
		$stack = array( &$root );
		foreach ( $rows as $row ) {
			$row['@children'] = array();

			$level = max( 1, (int) $row[ $key ] );
			// A jump from level 1 to 3 counts as 2; the first row is always level 1.
			$level = min( $level, count( $stack ) );
			$stack = array_slice( $stack, 0, $level );

			$parent   = &$stack[ $level - 1 ];
			$parent[] = $row;
			$last     = count( $parent ) - 1;
			$stack[]  = &$parent[ $last ]['@children'];
			unset( $parent );
		}
		return $root;
	}

	/**
	 * HTML of nested rows.
	 *
	 * @param array[] $rows Nested rows.
	 * @param array   $part Part definition.
	 * @param string  $uid  Unique ID.
	 * @return string
	 */
	private static function tree_html( $rows, $part, $uid ) {
		$html = '';
		foreach ( $rows as $i => $row ) {
			$row['uid']      = $uid . '-' . $i;
			$row['children'] = $row['@children']
				? self::fill( $part['treeWrap'][0], $row ) . self::tree_html( $row['@children'], $part, $row['uid'] ) . $part['treeWrap'][1]
				: '';

			$html .= self::fill( $part['tpl'], $row );
		}
		return $html;
	}

	/**
	 * Data of one part for a JSON attribute or a property. null when there is nothing to set.
	 *
	 * @param array   $part Part definition.
	 * @param array[] $rows Rows.
	 * @return mixed
	 */
	private static function data( $part, $rows ) {
		$shape = isset( $part['shape'] ) ? $part['shape'] : ( 'fields' === $part['kind'] ? 'object' : 'list' );
		if ( ! $rows ) {
			return null;
		}
		switch ( $shape ) {
			case 'text':
				$value = (string) reset( $rows[0] );
				return '' === $value ? null : $value;
			case 'lines':
				$lines = array_values( array_filter( array_map( 'trim', preg_split( '/\R/u', (string) reset( $rows[0] ) ) ), 'strlen' ) );
				return $lines ? $lines : null;
			case 'csv':
				$items = array();
				foreach ( $rows as $row ) {
					$items[] = trim( html_entity_decode( self::fill( $part['tpl'], $row ), ENT_QUOTES, 'UTF-8' ) );
				}
				return implode( ', ', array_filter( $items, 'strlen' ) );
			case 'week':
				return self::week( $rows );
			case 'map':
				$map = array();
				foreach ( $rows as $row ) {
					$item = self::item( $part, $row );
					if ( isset( $item['key'], $item['value'] ) && '' !== $item['key'] ) {
						$map[ $item['key'] ] = is_array( $item['value'] ) && isset( $map[ $item['key'] ] ) ? array_merge( $map[ $item['key'] ], $item['value'] ) : $item['value'];
					}
				}
				return $map ? $map : null;
			case 'pairs':
				$pairs = array();
				foreach ( $rows as $row ) {
					$item    = self::item( $part, $row );
					$pairs[] = array( isset( $item[0] ) ? $item[0] : '', isset( $item[1] ) ? $item[1] : '' );
				}
				return $pairs;
			case 'object':
				$item = self::item( $part, $rows[0] );
				return $item ? $item : null;
			default:
				if ( isset( $part['tree'] ) ) {
					return self::tree_data( self::nest( $rows, $part['tree'] ), $part );
				}
				$list = array();
				foreach ( $rows as $row ) {
					$item = self::item( $part, $row );
					if ( $item ) {
						$list[] = $item;
					}
				}
				return $list ? $list : null;
		}
	}

	/**
	 * Seven days from Saturday, each with its opening hours.
	 *
	 * @param array[] $rows Rows with day, from and to.
	 * @return array[]
	 */
	private static function week( $rows ) {
		$week = array_fill( 0, 7, array( 'open' => false, 'ranges' => array() ) ); // phpcs:ignore WordPress.Arrays.ArrayDeclarationSpacing.AssociativeArrayFound -- One short value.
		foreach ( $rows as $row ) {
			$day  = min( 6, max( 0, (int) $row['day'] ) );
			$from = Persian::toEnDigits( trim( $row['from'] ) );
			$to   = Persian::toEnDigits( trim( $row['to'] ) );
			if ( preg_match( '/^\d{1,2}:\d{2}$/', $from ) && preg_match( '/^\d{1,2}:\d{2}$/', $to ) ) {
				$week[ $day ]['open']     = true;
				$week[ $day ]['ranges'][] = array(
					'from' => str_pad( $from, 5, '0', STR_PAD_LEFT ),
					'to'   => str_pad( $to, 5, '0', STR_PAD_LEFT ),
				);
			}
		}
		return $week;
	}

	/**
	 * Nested data under the part's children key.
	 *
	 * @param array[] $rows Nested rows.
	 * @param array   $part Part definition.
	 * @return array[]
	 */
	private static function tree_data( $rows, $part ) {
		$list = array();
		foreach ( $rows as $row ) {
			$item     = self::item( $part, $row );
			$children = self::tree_data( $row['@children'], $part );
			// A first-level row is always a parent (a menu), even while it is still empty.
			if ( $children || '1' === $row[ $part['tree'] ] ) {
				$item[ $part['children'] ] = $children;
			}
			$list[] = $item;
		}
		return $list;
	}

	/**
	 * One object from a row, following the part's map: target key => "field", "field|fallback" or "field:cast".
	 *
	 * @param array $part Part definition.
	 * @param array $row  Row.
	 * @return array
	 */
	private static function item( $part, $row ) {
		$item = array();
		foreach ( $part['map'] as $key => $source ) {
			list( $names, $cast ) = array_pad( explode( ':', $source, 2 ), 2, '' );

			$name  = '';
			$value = '';
			foreach ( explode( '|', $names ) as $name ) {
				$value = isset( $row[ $name ] ) ? $row[ $name ] : '';
				if ( '' !== $value ) {
					break;
				}
			}
			if ( '' === $value ) {
				continue;
			}
			$type = isset( $part['fields'][ $name ]['type'] ) ? $part['fields'][ $name ]['type'] : '';
			if ( 'number' === $type && '' === $cast ) {
				$value = $value + 0;
			} elseif ( 'switch' === $type ) {
				$value = true;
			} elseif ( '' !== $cast ) {
				$list = array_values( array_filter( array_map( 'trim', preg_split( '/[,،;؛]/u', (string) $value ) ), 'strlen' ) );
				if ( 'numbers' === $cast ) {
					$list = array_map(
						static function ( $x ) {
							$n = self::number( $x );
							return '' === $n ? 0 : $n + 0;
						},
						$list
					);
				} elseif ( 'choices' === $cast ) {
					$list = array_map(
						static function ( $x ) {
							return array(
								'value' => $x,
								'label' => $x,
							);
						},
						$list
					);
				} else {
					$list = array_map( array( Persian::class, 'toEnDigits' ), $list );
				}
				$value = $list;
			}
			$path = explode( '.', (string) $key );
			if ( isset( $path[1] ) ) {
				$item[ $path[0] ][ $path[1] ] = $value;
			} else {
				$item[ $key ] = $value;
			}
		}
		return $item;
	}

	/**
	 * Fills a template.
	 *
	 * @param string $tpl    Template.
	 * @param array  $values Plain values.
	 * @return string
	 */
	public static function fill( $tpl, $values ) {
		$get = static function ( $names ) use ( $values ) {
			$names = explode( '|', $names );
			foreach ( $names as $i => $name ) {
				if ( isset( $values[ $name ] ) && '' !== $values[ $name ] ) {
					return (string) $values[ $name ];
				}
				// The last name may be a literal fallback: {{variant|primary}}.
				if ( $i && ! array_key_exists( $name, $values ) && count( $names ) - 1 === $i ) {
					return $name;
				}
			}
			return '';
		};
		$tpl = preg_replace_callback(
			'/\{\{([#^])([\w@]+)(?:=([\w-]+))?\}\}(.*?)\{\{\/\2(?:=\3)?\}\}/s',
			static function ( $m ) use ( $get, $values ) {
				$value = $get( $m[2] );
				$on    = '' === $m[3] ? '' !== $value : $value === $m[3];
				return ( '#' === $m[1] ) === $on ? self::fill( $m[4], $values ) : '';
			},
			$tpl
		);
		return preg_replace_callback(
			'/\{\{\{([\w@]+)\}\}\}|\{\{@cell (\d+)\}\}|\{\{([^{}#^\/][^{}]*)\}\}/',
			static function ( $m ) use ( $get, $values ) {
				if ( isset( $m[3] ) ) {
					return esc_attr( $get( $m[3] ) );
				}
				if ( isset( $m[2] ) && '' !== $m[2] ) {
					return (int) $m[2] <= $values['@cols'] ? '<td>' . esc_html( $values[ 'c' . $m[2] ] ) . '</td>' : '';
				}
				return $get( $m[1] );
			},
			$tpl
		);
	}
}
