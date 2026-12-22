/* Sera · v3.63 · "More cases" trail (template-parts/case-trail.php): each name fills its poster,
   and the arrows walk one poster at a time. Swiping, the wheel and the keyboard use the native scroller. */
( function () {
	'use strict';
	var root = document.querySelector( '.case-trail' );
	if ( ! root ) {
		return;
	}
	var list = root.querySelector( '.ct-list' );
	var cards = [].slice.call( list.querySelectorAll( '.ct-card' ) );
	var btns = [].slice.call( root.querySelectorAll( '[data-ct]' ) );
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	// each name bleeds a little past its poster's top and sides, like the home cards (capa.js)
	var BLEED_X = 0.055; // em
	var BLEED_Y = 0.045;
	function fit() {
		var x = document.createElement( 'canvas' ).getContext( '2d' );
		x.font = 'condensed 800 200px "Bricolage Grotesque"';
		var cap = ( x.measureText( 'H' ).actualBoundingBoxAscent || 140 ) / 200;
		cards.forEach( function ( card ) {
			var h3 = card.querySelector( 'h3' );
			var name = h3.firstElementChild;
			var line = card.querySelector( '.ct-line' );
			var W = card.clientWidth;
			var fs = 100;
			// the display face has optical sizes, so width doesn't grow in a straight line with the size: a few passes
			for ( var i = 0; i < 5; i++ ) {
				h3.style.fontSize = fs + 'px';
				fs = Math.min( W * 0.36, fs * W / ( name.offsetWidth - 2 * BLEED_X * fs || 1 ) );
			}
			h3.style.fontSize = fs.toFixed( 2 ) + 'px';
			h3.style.left = ( -BLEED_X * fs ).toFixed( 1 ) + 'px';
			var foot = ( cap - BLEED_Y ) * fs;
			h3.style.top = ( foot - ( h3.querySelector( 'i' ).getBoundingClientRect().bottom - h3.getBoundingClientRect().top ) ).toFixed( 1 ) + 'px';
			card.style.setProperty( '--ct-t', ( foot + 18 ).toFixed( 1 ) + 'px' );
			// the phone starts under the line, however many rows it takes
			card.style.setProperty( '--ct-p', ( foot + 18 + line.offsetHeight + 24 ).toFixed( 1 ) + 'px' );
		} );
	}
	function ends() {
		var max = list.scrollWidth - list.clientWidth;
		root.classList.toggle( 'is-on', max > 4 );
		btns.forEach( function ( b ) {
			var off = '-1' === b.getAttribute( 'data-ct' ) ? list.scrollLeft < 4 : list.scrollLeft > max - 4;
			b.setAttribute( 'aria-disabled', off ? 'true' : 'false' );
		} );
	}
	btns.forEach( function ( b ) {
		b.addEventListener( 'click', function () {
			var step = cards[ 0 ].offsetWidth + ( parseFloat( getComputedStyle( list ).columnGap ) || 0 );
			list.scrollBy( { left: step * Number( b.getAttribute( 'data-ct' ) ), behavior: reduce ? 'auto' : 'smooth' } );
		} );
	} );
	list.addEventListener( 'scroll', ends, { passive: true } );
	function all() {
		fit();
		ends();
	}
	all();
	window.addEventListener( 'resize', all );
	if ( document.fonts && document.fonts.ready ) {
		document.fonts.ready.then( all );
	}
}() );
