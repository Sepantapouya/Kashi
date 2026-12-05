/**
 * Kashi for WordPress: loads the web components (lazy CDN build of @kashi-ui/elements, shipped with the plugin),
 * sets JavaScript-only properties from data-kashi-props and follows the visitor's light/dark preference.
 * Works on the front end, in the block editor iframe and in the Elementor preview.
 */
( function () {
	'use strict';

	var config = window.kashiWP || {};
	var dark = window.matchMedia ? window.matchMedia( '(prefers-color-scheme: dark)' ) : null;

	var SELECTOR = '[data-kashi-props],[data-kashi-auto-theme]';

	function each( root, selector, fn ) {
		if ( root.matches && root.matches( selector ) ) {
			fn( root );
		}
		var list = root.querySelectorAll( selector );
		for ( var i = 0; i < list.length; i++ ) {
			fn( list[ i ] );
		}
	}

	function apply( root ) {
		if ( ! root || ! root.querySelectorAll ) {
			return;
		}
		each( root, '[data-kashi-props]', function ( el ) {
			var raw = el.getAttribute( 'data-kashi-props' );
			el.removeAttribute( 'data-kashi-props' );
			try {
				var data = JSON.parse( raw );
				for ( var key in data ) {
					if ( Object.prototype.hasOwnProperty.call( data, key ) ) {
						// Set before the element upgrades: @kashi-ui/elements re-applies early properties on connect.
						el[ key ] = data[ key ];
					}
				}
			} catch ( e ) {
				// eslint-disable-next-line no-console
				console.error( '[kashi] data-kashi-props is not valid JSON', el );
			}
		} );
		each( root, '[data-kashi-auto-theme]', function ( el ) {
			el.setAttribute( 'data-theme', dark && dark.matches ? 'dark' : 'light' );
		} );
	}
	apply( document );

	if ( dark && dark.addEventListener ) {
		dark.addEventListener( 'change', function () {
			apply( document );
		} );
	}

	// Elementor and the block editor add components after load.
	new MutationObserver( function ( records ) {
		for ( var i = 0; i < records.length; i++ ) {
			var added = records[ i ].addedNodes;
			for ( var j = 0; j < added.length; j++ ) {
				var node = added[ j ];
				if ( node.nodeType === 1 && ( ( node.matches && node.matches( SELECTOR ) ) || node.querySelector( SELECTOR ) ) ) {
					apply( node );
				}
			}
		}
	} ).observe( document.documentElement, { childList: true, subtree: true } );

	if ( config.elements ) {
		import( config.elements )
			.then( function ( mod ) {
				if ( config.locale === 'en' && mod.setLocale ) {
					mod.setLocale( 'en' );
				}
				document.documentElement.setAttribute( 'data-kashi-ready', '' );
			} )
			.catch( function ( e ) {
				// eslint-disable-next-line no-console
				console.error( '[kashi] could not load the components', e );
			} );
	}
} )();
