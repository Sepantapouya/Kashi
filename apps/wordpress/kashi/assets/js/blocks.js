/**
 * Block editor side of every Kashi block. Nothing here names a component: the list comes from
 * window.kashiBlocks, which PHP builds from the generated manifest data.
 *
 * Sidebar: one control per attribute (text, number, toggle or select), inner HTML and JSON properties.
 * Canvas: the real web component, rendered from the same attributes (kashi.js loads the components in the editor iframe).
 */
( function ( wp ) {
	'use strict';

	var data = window.kashiBlocks;
	if ( ! data || ! wp || ! wp.blocks ) {
		return;
	}
	var el = wp.element.createElement;
	var useRef = wp.element.useRef;
	var useEffect = wp.element.useEffect;
	var be = wp.blockEditor;
	var c = wp.components;
	var S = data.strings;

	var ICON = el(
		'svg',
		{ viewBox: '0 0 24 24', xmlns: 'http://www.w3.org/2000/svg' },
		el( 'path', { d: 'M12 2 3 7v10l9 5 9-5V7l-9-5Zm0 2.3 6.8 3.8L12 12 5.2 8.1 12 4.3ZM5 9.8l6 3.4v6.6l-6-3.4V9.8Zm8 10V13.2l6-3.4v6.6l-6 3.4Z' } )
	);

	function escapeAttr( value ) {
		return String( value ).replace( /&/g, '&amp;' ).replace( /"/g, '&quot;' ).replace( /</g, '&lt;' );
	}

	/** Same markup as Kashi_Renderer::render() in PHP. */
	function markup( block, attributes ) {
		var html = '<' + block.tag;
		Object.keys( block.attributes ).forEach( function ( name ) {
			var type = block.attributes[ name ].type;
			var value = attributes[ name ];
			if ( type === 'boolean' ) {
				if ( value ) {
					html += ' ' + name;
				}
				return;
			}
			if ( value === undefined || value === null || value === '' ) {
				return;
			}
			html += ' ' + name + '="' + escapeAttr( value ) + '"';
		} );
		var theme = data.theme === 'dark' ? 'dark' : 'light';
		html += ' data-theme="' + theme + '"' + ( data.theme === 'auto' ? ' data-kashi-auto-theme' : '' );
		if ( attributes.kashiProps ) {
			try {
				JSON.parse( attributes.kashiProps );
				html += ' data-kashi-props="' + escapeAttr( attributes.kashiProps ) + '"';
			} catch ( e ) {}
		}
		// Like Kashi_Blocks::content(): with JSON properties set, the untouched docs example is dropped.
		var content = attributes.kashiContent || '';
		if ( attributes.kashiProps && content.trim() === ( block.example || '' ).trim() ) {
			content = '';
		}
		return html + '>' + content + '</' + block.tag + '>';
	}

	function Preview( props ) {
		var ref = useRef( null );
		var html = markup( props.block, props.attributes );
		useEffect(
			function () {
				// Replace the whole element so the component rebuilds from its new attributes, like on the front end.
				if ( ref.current ) {
					ref.current.innerHTML = html;
				}
			},
			[ html ]
		);
		return el( 'div', { ref: ref, className: 'kashi-block__preview' } );
	}

	function control( block, name, attributes, setAttributes ) {
		var attr = block.attributes[ name ];
		var set = function ( value ) {
			var next = {};
			next[ name ] = value;
			setAttributes( next );
		};
		var common = { key: name, label: attr.label || name, help: attr.help || undefined, __nextHasNoMarginBottom: true };
		if ( attr.type === 'boolean' ) {
			return el( c.ToggleControl, Object.assign( common, { checked: !! attributes[ name ], onChange: set } ) );
		}
		if ( attr.type === 'onoff' ) {
			return el(
				c.ToggleControl,
				Object.assign( common, {
					checked: attributes[ name ] !== 'false',
					onChange: function ( on ) {
						set( on ? '' : 'false' );
					},
				} )
			);
		}
		if ( attr.type === 'select' ) {
			return el(
				c.SelectControl,
				Object.assign( common, {
					value: attributes[ name ] || '',
					options: Object.keys( attr.options ).map( function ( o ) {
						return { value: o, label: o === '' ? S.default : attr.options[ o ] };
					} ),
					onChange: set,
					__next40pxDefaultSize: true,
				} )
			);
		}
		return el(
			c.TextControl,
			Object.assign( common, {
				type: attr.type === 'number' ? 'number' : 'text',
				value: attributes[ name ] || '',
				onChange: set,
				__next40pxDefaultSize: true,
			} )
		);
	}

	data.blocks.forEach( function ( block ) {
		wp.blocks.registerBlockType( block.name, {
			apiVersion: 3,
			title: block.title,
			description: block.summary,
			category: 'kashi',
			icon: ICON,
			edit: function ( props ) {
				var attributes = props.attributes;
				var setAttributes = props.setAttributes;
				var blockProps = be.useBlockProps( { className: 'kashi-block kashi-block--' + block.tag.replace( /^kashi-/, '' ) } );
				var advanced = [
					el( c.TextareaControl, {
						key: 'content',
						label: S.content,
						help: S.contentHelp,
						value: attributes.kashiContent || '',
						onChange: function ( v ) {
							setAttributes( { kashiContent: v } );
						},
						__nextHasNoMarginBottom: true,
					} ),
				];
				if ( block.properties.length ) {
					advanced.push(
						el( c.TextareaControl, {
							key: 'props',
							label: S.props,
							help: S.propsHelp.replace( '%s', block.properties.join( ', ' ) ),
							value: attributes.kashiProps || '',
							onChange: function ( v ) {
								setAttributes( { kashiProps: v } );
							},
							__nextHasNoMarginBottom: true,
						} )
					);
				}
				return el(
					wp.element.Fragment,
					null,
					el(
						be.InspectorControls,
						null,
						el(
							c.PanelBody,
							{ title: S.attributes, initialOpen: true },
							block.summary ? el( 'p', { key: 'summary' }, block.summary ) : null,
							el( c.ExternalLink, { key: 'docs', href: block.docs }, S.docs ),
							el(
								'div',
								{ key: 'controls', style: { display: 'grid', gap: '16px', marginTop: '16px' } },
								Object.keys( block.attributes ).map( function ( name ) {
									return control( block, name, attributes, setAttributes );
								} )
							)
						),
						el( c.PanelBody, { title: S.advanced, initialOpen: false }, advanced )
					),
					el( 'div', blockProps, el( Preview, { block: block, attributes: attributes } ) )
				);
			},
			save: function () {
				return null;
			},
		} );
	} );
} )( window.wp );
