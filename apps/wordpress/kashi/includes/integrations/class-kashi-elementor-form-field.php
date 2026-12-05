<?php
/**
 * One Kashi field type in Elementor Pro forms.
 *
 * @package Kashi
 */

defined( 'ABSPATH' ) || exit;

use ElementorPro\Modules\Forms\Fields\Field_Base;

/**
 * Renders the Kashi element and checks the value on the server.
 */
class Kashi_Elementor_Form_Field extends Field_Base {

	/**
	 * Loaded with the form.
	 *
	 * @var string[]
	 */
	public $depended_scripts = array( 'kashi' );

	/**
	 * Loaded with the form.
	 *
	 * @var string[]
	 */
	public $depended_styles = array( 'kashi' );

	/**
	 * Field kind (national_id, mobile…).
	 *
	 * @var string
	 */
	private $kashi_kind;

	/**
	 * Constructor.
	 *
	 * @param string $kind Field kind from Kashi_Fields::kinds().
	 */
	public function __construct( $kind ) {
		$this->kashi_kind = $kind;
		parent::__construct();
	}

	/**
	 * Field type key.
	 *
	 * @return string
	 */
	public function get_type() {
		return 'kashi_' . $this->kashi_kind;
	}

	/**
	 * Name in the field type list.
	 *
	 * @return string
	 */
	public function get_name() {
		$field = Kashi_Fields::get( $this->kashi_kind );
		/* translators: %s: field name such as National ID */
		return sprintf( __( 'Kashi: %s', 'kashi' ), $field ? $field['label'] : $this->kashi_kind );
	}

	/**
	 * Field HTML. Elementor prints the label; the element gets it as aria-label.
	 *
	 * @param array  $item       Field settings.
	 * @param int    $item_index Index.
	 * @param object $form       Form widget.
	 */
	public function render( $item, $item_index, $form ) {
		$id   = isset( $item['custom_id'] ) ? (string) $item['custom_id'] : 'field_' . $item_index;
		$html = Kashi_Fields::render(
			$this->kashi_kind,
			'form_fields[' . $id . ']',
			array(
				'id'          => 'form-field-' . $id,
				'class'       => 'elementor-field kashi-elementor-field',
				'aria-label'  => isset( $item['field_label'] ) ? (string) $item['field_label'] : '',
				'placeholder' => isset( $item['placeholder'] ) ? (string) $item['placeholder'] : '',
				'value'       => isset( $item['field_value'] ) ? (string) $item['field_value'] : '',
				'required'    => ! empty( $item['required'] ),
			)
		);
		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- every attribute is escaped by Kashi_Renderer.
	}

	/**
	 * Server-side check.
	 *
	 * @param array  $field        Submitted field.
	 * @param object $record       Form record.
	 * @param object $ajax_handler Ajax handler.
	 */
	public function validation( $field, $record, $ajax_handler ) {
		$value = Kashi_Fields::normalize( $this->kashi_kind, isset( $field['value'] ) ? $field['value'] : '' );
		if ( '' === $value ) {
			return;
		}
		$check = Kashi_Fields::check( $this->kashi_kind, $value );
		if ( true !== $check ) {
			$ajax_handler->add_error( $field['id'], $check );
		}
	}
}
