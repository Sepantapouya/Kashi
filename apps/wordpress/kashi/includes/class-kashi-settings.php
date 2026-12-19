<?php
/**
 * Settings → Kashi.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

/**
 * Theme, brand color, font and integration switches, stored in one option.
 */
final class Kashi_Settings {

	const OPTION = 'kashi_settings';
	const PAGE   = 'kashi';

	/**
	 * Default values.
	 *
	 * @return array
	 */
	public static function defaults() {
		return array(
			'theme'           => 'light',
			'brand_source'    => 'kashi',
			'brand_color'     => '#0b8077',
			'font'            => 'kashi',
			'font_site'       => false,
			'groups_off'      => array(),
			'woo_national_id' => 'off',
			'woo_mobile'      => false,
			'woo_postcode'    => false,
			'woo_city'        => false,
			'woo_jalali'      => false,
		);
	}

	/**
	 * One setting.
	 *
	 * @param string $key Setting name.
	 * @return mixed
	 */
	public static function get( $key ) {
		$all = self::all();
		return isset( $all[ $key ] ) ? $all[ $key ] : null;
	}

	/**
	 * All settings merged over the defaults.
	 *
	 * @return array
	 */
	public static function all() {
		$saved = get_option( self::OPTION, array() );
		return array_merge( self::defaults(), is_array( $saved ) ? $saved : array() );
	}

	/**
	 * Hooks.
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'register' ) );
		add_filter( 'plugin_action_links_' . plugin_basename( KASHI_FILE ), array( __CLASS__, 'action_links' ) );
	}

	/**
	 * Settings link on the Plugins screen.
	 *
	 * @param array $links Existing links.
	 * @return array
	 */
	public static function action_links( $links ) {
		array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=' . self::PAGE ) ) . '">' . esc_html__( 'Settings', 'kashi' ) . '</a>' );
		return $links;
	}

	/**
	 * Adds the page under Settings.
	 */
	public static function menu() {
		add_options_page( __( 'Kashi', 'kashi' ), __( 'Kashi', 'kashi' ), 'manage_options', self::PAGE, array( __CLASS__, 'page' ) );
	}

	/**
	 * Registers the option with its sanitizer.
	 */
	public static function register() {
		register_setting(
			self::PAGE,
			self::OPTION,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( __CLASS__, 'sanitize' ),
				'default'           => self::defaults(),
			)
		);
	}

	/**
	 * Keeps only known keys and allowed values.
	 *
	 * @param mixed $input Submitted values.
	 * @return array
	 */
	public static function sanitize( $input ) {
		$input = is_array( $input ) ? $input : array();
		$d     = self::defaults();
		$pick  = static function ( $key, $allowed ) use ( $input, $d ) {
			$value = isset( $input[ $key ] ) ? sanitize_key( $input[ $key ] ) : $d[ $key ];
			return in_array( $value, $allowed, true ) ? $value : $d[ $key ];
		};
		$color = isset( $input['brand_color'] ) ? sanitize_hex_color( $input['brand_color'] ) : null;
		return array(
			'theme'           => $pick( 'theme', array( 'light', 'dark', 'auto' ) ),
			'brand_source'    => $pick( 'brand_source', array( 'kashi', 'custom', 'elementor' ) ),
			'brand_color'     => $color ? $color : $d['brand_color'],
			'font'            => $pick( 'font', array( 'kashi', 'vazirmatn', 'inherit' ) ),
			'font_site'       => ! empty( $input['font_site'] ),
			'groups_off'      => self::groups_off( $input, array_keys( Kashi_Registry::groups() ) ),
			'woo_national_id' => $pick( 'woo_national_id', array( 'off', 'optional', 'required' ) ),
			'woo_mobile'      => ! empty( $input['woo_mobile'] ),
			'woo_postcode'    => ! empty( $input['woo_postcode'] ),
			'woo_city'        => ! empty( $input['woo_city'] ),
			'woo_jalali'      => ! empty( $input['woo_jalali'] ),
		);
	}

	/**
	 * Groups that are off. The form sends the ones that are on (groups_on), so a group added by an update starts on.
	 *
	 * @param array    $input  Submitted values.
	 * @param string[] $groups Every group ID.
	 * @return string[]
	 */
	private static function groups_off( $input, $groups ) {
		if ( isset( $input['groups_on'] ) && is_array( $input['groups_on'] ) ) {
			return array_values( array_diff( $groups, array_map( 'sanitize_key', $input['groups_on'] ) ) );
		}
		$off = isset( $input['groups_off'] ) && is_array( $input['groups_off'] ) ? array_map( 'sanitize_key', $input['groups_off'] ) : array();
		return array_values( array_intersect( $groups, $off ) );
	}

	/**
	 * A radio group row.
	 *
	 * @param string $key     Setting name.
	 * @param string $label   Row label.
	 * @param array  $choices value => label.
	 * @param string $help    Description under the row.
	 */
	private static function radios( $key, $label, $choices, $help = '' ) {
		$value = self::get( $key );
		echo '<tr><th scope="row">' . esc_html( $label ) . '</th><td><fieldset><legend class="screen-reader-text">' . esc_html( $label ) . '</legend>';
		foreach ( $choices as $v => $text ) {
			printf(
				'<label style="margin-inline-end:1.25em"><input type="radio" name="%1$s[%2$s]" value="%3$s" %4$s> %5$s</label>',
				esc_attr( self::OPTION ),
				esc_attr( $key ),
				esc_attr( $v ),
				checked( $value, $v, false ),
				esc_html( $text )
			);
		}
		if ( $help ) {
			echo '<p class="description">' . esc_html( $help ) . '</p>';
		}
		echo '</fieldset></td></tr>';
	}

	/**
	 * A checkbox row.
	 *
	 * @param string $key   Setting name.
	 * @param string $label Row label.
	 * @param string $text  Checkbox text.
	 */
	private static function checkbox( $key, $label, $text ) {
		printf(
			'<tr><th scope="row">%1$s</th><td><label><input type="checkbox" name="%2$s[%3$s]" value="1" %4$s> %5$s</label></td></tr>',
			esc_html( $label ),
			esc_attr( self::OPTION ),
			esc_attr( $key ),
			checked( (bool) self::get( $key ), true, false ),
			esc_html( $text )
		);
	}

	/**
	 * The settings page.
	 */
	public static function page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$elements = Kashi_Registry::all();
		?>
		<div class="wrap kashi-settings">
			<h1><?php esc_html_e( 'Kashi', 'kashi' ); ?></h1>
			<p>
				<?php
				printf(
					/* translators: 1: number of components, 2: version of @kashi-ui/elements */
					esc_html__( '%1$s Kashi components, from @kashi-ui/elements %2$s. Each one is a block in the editor, a shortcode and an Elementor widget.', 'kashi' ),
					esc_html( number_format_i18n( count( $elements ) ) ),
					esc_html( Kashi_Registry::version() )
				);
				?>
			</p>
			<form method="post" action="options.php">
				<?php settings_fields( self::PAGE ); ?>
				<h2><?php esc_html_e( 'Appearance', 'kashi' ); ?></h2>
				<table class="form-table" role="presentation">
					<?php
					self::radios(
						'theme',
						__( 'Theme', 'kashi' ),
						array(
							'light' => __( 'Light', 'kashi' ),
							'dark'  => __( 'Dark', 'kashi' ),
							'auto'  => __( 'Follow the visitor’s device', 'kashi' ),
						)
					);
					self::radios(
						'brand_source',
						__( 'Brand color', 'kashi' ),
						array(
							'kashi'     => __( 'Kashi turquoise', 'kashi' ),
							'custom'    => __( 'My color', 'kashi' ),
							'elementor' => __( 'Elementor primary global color', 'kashi' ),
						),
						__( 'Buttons, focus rings, selected days and charts use the brand color.', 'kashi' )
					);
					?>
					<tr>
						<th scope="row"><label for="kashi-brand-color"><?php esc_html_e( 'My color', 'kashi' ); ?></label></th>
						<td><input type="color" id="kashi-brand-color" name="<?php echo esc_attr( self::OPTION ); ?>[brand_color]" value="<?php echo esc_attr( self::get( 'brand_color' ) ); ?>"></td>
					</tr>
					<?php
					self::radios(
						'font',
						__( 'Font', 'kashi' ),
						array(
							'kashi'     => __( 'Kashi', 'kashi' ),
							'vazirmatn' => __( 'Vazirmatn', 'kashi' ),
							'inherit'   => __( 'The theme’s font', 'kashi' ),
						)
					);
					self::checkbox( 'font_site', __( 'Whole site', 'kashi' ), __( 'Use the Kashi font for the whole site, not only the components', 'kashi' ) );
					?>
				</table>

				<h2><?php esc_html_e( 'Component groups', 'kashi' ); ?></h2>
				<p><?php esc_html_e( 'Turn off the groups you do not need: the Elementor panel and the block list get shorter and the editor opens faster. Components already on your pages keep working.', 'kashi' ); ?></p>
				<table class="form-table" role="presentation">
					<?php
					// An empty value, so turning every group off is also saved.
					printf( '<input type="hidden" name="%s[groups_on][]" value="">', esc_attr( self::OPTION ) );
					$counts = array_count_values( array_column( Kashi_Registry::index(), 'group' ) );
					foreach ( Kashi_Registry::groups() as $id => $group ) {
						printf(
							'<tr><th scope="row">%1$s</th><td><label><input type="checkbox" name="%2$s[groups_on][]" value="%3$s" %4$s> %5$s</label><p class="description">%6$s</p></td></tr>',
							esc_html( $group['label'] ),
							esc_attr( self::OPTION ),
							esc_attr( $id ),
							checked( in_array( $id, (array) self::get( 'groups_off' ), true ), false, false ),
							/* translators: %s: number of components */
							esc_html( sprintf( __( '%s components', 'kashi' ), number_format_i18n( isset( $counts[ $id ] ) ? $counts[ $id ] : 0 ) ) ),
							esc_html( $group['help'] )
						);
					}
					?>
				</table>

				<h2><?php esc_html_e( 'WooCommerce', 'kashi' ); ?></h2>
				<?php if ( ! class_exists( 'WooCommerce' ) ) : ?>
					<p class="description"><?php esc_html_e( 'These take effect when WooCommerce is active.', 'kashi' ); ?></p>
				<?php endif; ?>
				<table class="form-table" role="presentation">
					<?php
					self::radios(
						'woo_national_id',
						__( 'National ID at checkout', 'kashi' ),
						array(
							'off'      => __( 'Off', 'kashi' ),
							'optional' => __( 'Optional', 'kashi' ),
							'required' => __( 'Required', 'kashi' ),
						)
					);
					self::checkbox( 'woo_mobile', __( 'Mobile', 'kashi' ), __( 'Kashi mobile field for the billing phone, checked on the server', 'kashi' ) );
					self::checkbox( 'woo_postcode', __( 'Postal code', 'kashi' ), __( 'Kashi postal code field, checked on the server', 'kashi' ) );
					self::checkbox( 'woo_city', __( 'City', 'kashi' ), __( 'Searchable list of cities for the selected province', 'kashi' ) );
					self::checkbox( 'woo_jalali', __( 'Jalali dates', 'kashi' ), __( 'Show order dates in the Persian calendar in the admin', 'kashi' ) );
					?>
				</table>
				<?php submit_button(); ?>
			</form>

			<h2><?php esc_html_e( 'Components', 'kashi' ); ?></h2>
			<p><?php esc_html_e( 'Add them from the block inserter or the Elementor panel (the “Kashi” categories), or paste a shortcode anywhere.', 'kashi' ); ?></p>
			<table class="widefat striped">
				<thead><tr><th><?php esc_html_e( 'Component', 'kashi' ); ?></th><th><?php esc_html_e( 'Shortcode', 'kashi' ); ?></th><th><?php esc_html_e( 'Docs', 'kashi' ); ?></th></tr></thead>
				<tbody>
				<?php foreach ( $elements as $tag => $def ) : ?>
					<tr>
						<td><strong><?php echo esc_html( $def['title'] ); ?></strong><br><span class="description"><?php echo esc_html( Kashi_Registry::summary( $def ) ); ?></span></td>
						<td><code dir="ltr"><?php echo esc_html( '[' . $tag . ']' ); ?></code></td>
						<td><a href="<?php echo esc_url( $def['docs'] ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'Docs', 'kashi' ); ?></a></td>
					</tr>
				<?php endforeach; ?>
				</tbody>
			</table>
		</div>
		<?php
	}
}
