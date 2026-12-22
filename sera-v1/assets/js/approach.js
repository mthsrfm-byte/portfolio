/**
 * 3.63 · Home #approach "Quatro desenhos" (front-page.php): one drawing in square dots per principle.
 *   1 the P&L in bars, and the line where the problem sits growing;
 *   2 loose signals that gather into one specific problem;
 *   3 what shipped against its control group;
 *   4 the tool that assembles itself: the site's own logo.
 * Canvas 2D. Each one runs only while it is on screen; reduced motion draws the end state, still.
 */
( function () {
	'use strict';
	var sec = document.getElementById( 'approach' );
	if ( ! sec || ! window.ResizeObserver || ! window.IntersectionObserver || ! window.matchMedia ) {
		return; // the principles stand on their own as text
	}
	sec.classList.add( 'ap-ready' );
	var calm = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var AQUA = '#9ED8D6', GREY = 'rgba(239,238,232,.62)';
	var S = 7, G = 10; // a dot and the grid it sits on

	// the logo is drawn on a 34 x 11 grid, so each module becomes one whole dot and the strokes stay full
	var LOGO = [];
	[
		'####################.#############',
		'#....................#.....#.....#',
		'#.#############.####.#.....#.....#',
		'#.#...........#.#..#.####..#..#..#',
		'#.#...........#.#..#.#.....#..#..#',
		'#.####.###.####.#..#.#.....#..#..#',
		'#....#......#...#..#.#..#..#..#..#',
		'#....#.......#..#..#.#..#..#..#..#',
		'#.####.###....#.#..#.#..#..#..#..#',
		'#................................#',
		'##################################'
	].forEach( function ( row, j ) {
		for ( var i = 0; i < row.length; i++ ) {
			if ( '#' === row[ i ] ) { LOGO.push( [ i, j ] ); }
		}
	} );

	function rnd( i ) { var v = Math.sin( i * 127.1 ) * 43758.5; return v - Math.floor( v ); }
	function ease( v ) { v = Math.max( 0, Math.min( 1, v ) ); return v * v * ( 3 - 2 * v ); }
	function dot( x, cx, cy, s, c ) { x.fillStyle = c; x.fillRect( cx - s / 2, cy - s / 2, s, s ); }

	var DRAW = {
		1: function ( x, W, H, t ) {
			var n = 7, g = W / n;
			for ( var i = 0; i < n; i++ ) {
				var hi = 4 === i;
				var h = ( hi ? 0.34 + 0.5 * ease( ( t * 0.35 ) % 2 ) : 0.3 + 0.42 * rnd( i + 3 ) + 0.04 * Math.sin( t + i ) ) * H;
				for ( var y = H - 6; y > H - h; y -= G ) {
					for ( var q = -1; q < 2; q++ ) { dot( x, g * i + g / 2 + q * G, y, S, hi ? AQUA : GREY ); }
				}
			}
		},
		2: function ( x, W, H, t ) {
			var k = ease( ( Math.sin( t * 0.6 ) + 0.55 ) * 1.1 );
			for ( var i = 0; i < 169; i++ ) {
				var a = S + rnd( i ) * ( W - 2 * S ), b = S + rnd( i + 400 ) * ( H - 2 * S );
				var X = W / 2 + ( i % 13 - 6 ) * G, Y = H / 2 + ( Math.floor( i / 13 ) - 6 ) * G;
				dot( x, a + ( X - a ) * k, b + ( Y - b ) * k, S, k > 0.8 || rnd( i + 9 ) > 0.86 ? AQUA : GREY );
			}
		},
		3: function ( x, W, H, t ) {
			var n = Math.floor( W / G ), x0 = ( W - n * G ) / 2 + G / 2;
			var p = calm ? n : Math.floor( ( 0.3 + 0.7 * ease( ( ( t * 0.16 + 0.25 ) % 1.6 ) * 1.15 ) ) * n );
			for ( var i = 0; i < p; i++ ) {
				var u = i / n;
				var c = H * 0.72 - u * H * 0.06 + Math.sin( i * 0.7 ) * 5;
				var v = H * 0.72 - Math.pow( u, 1.6 ) * H * 0.56 + Math.sin( i * 0.5 ) * 4;
				for ( var q = 0; q < 3; q++ ) {
					dot( x, x0 + i * G, c + q * G, S, 'rgba(239,238,232,' + ( 0.62 - 0.17 * q ) + ')' );
					dot( x, x0 + i * G, v + q * G, S, q ? 'rgba(158,216,214,' + ( 1 - 0.3 * q ) + ')' : AQUA );
				}
			}
		},
		4: function ( x, W, H, t ) {
			var g = Math.min( W / 34, 12 );
			var X = ( W - g * 34 ) / 2 + g / 2, Y = ( H - g * 11 ) / 2 + g / 2;
			var c = ( t * 0.16 ) % 1.25, k = calm ? 1 : c < 1 ? ease( c * 2.6 ) : 1 - ease( ( c - 1 ) * 4.2 );
			LOGO.forEach( function ( m, n ) {
				var e = ease( k * 1.7 - rnd( n ) * 0.7 );
				var a = ( rnd( n + 50 ) * 0.96 + 0.02 ) * W, b = ( rnd( n + 90 ) * 0.9 + 0.05 ) * H;
				dot( x, a + ( X + m[ 0 ] * g - a ) * e, b + ( Y + m[ 1 ] * g - b ) * e, S + ( g * 0.94 - S ) * e, e > 0.97 ? AQUA : GREY );
			} );
		}
	};

	[].forEach.call( sec.querySelectorAll( 'canvas[data-ap]' ), function ( cv ) {
		var draw = DRAW[ cv.getAttribute( 'data-ap' ) ], x = cv.getContext( '2d' ), W = 0, H = 0, on = false, raf = 0;
		if ( ! draw || ! x ) { return; }
		function paint( t ) { x.clearRect( 0, 0, W, H ); draw( x, W, H, t + 1 ); }
		function step( now ) {
			raf = 0;
			paint( now / 1000 );
			if ( on ) { raf = requestAnimationFrame( step ); }
		}
		new ResizeObserver( function () {
			var d = Math.min( 2, window.devicePixelRatio || 1 );
			W = cv.clientWidth;
			H = cv.clientHeight;
			cv.width = Math.round( W * d );
			cv.height = Math.round( H * d );
			x.setTransform( d, 0, 0, d, 0, 0 );
			paint( calm ? 1.2 : performance.now() / 1000 );
		} ).observe( cv );
		if ( calm ) { return; }
		new IntersectionObserver( function ( es ) {
			on = es[ es.length - 1 ].isIntersecting;
			if ( on && ! raf ) { raf = requestAnimationFrame( step ); }
		} ).observe( cv );
	} );
}() );

/* 3.56.3 · the paper → ink fade rises with the scroll (--ap-s = where the dark starts, 72% → 0%). */
( function () {
	var f = document.querySelector( '.ap-fade' );
	if ( ! f ) { return; }
	if ( window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) { f.style.setProperty( '--ap-s', '0%' ); return; }
	var ticking = false;
	function upd() {
		ticking = false;
		var r = f.getBoundingClientRect(), vh = window.innerHeight || 1;
		var p = Math.min( 1, Math.max( 0, ( vh - r.top ) / ( vh * 0.85 ) ) );
		p = 1 - Math.pow( 1 - p, 2 ); // ease out
		f.style.setProperty( '--ap-s', ( ( 1 - p ) * 72 ).toFixed( 2 ) + '%' );
	}
	function q() { if ( ! ticking ) { ticking = true; requestAnimationFrame( upd ); } }
	window.addEventListener( 'scroll', q, { passive: true } );
	window.addEventListener( 'resize', q );
	upd();
}() );
