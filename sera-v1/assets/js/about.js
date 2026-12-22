/* 3.64 · Home #about "Frase com fotos" (front-page.php, assets/css/about.css).
   1. Reading: when the sentence arrives on screen the ink runs over it word by word and each photo opens in its turn.
   2. A passage and its note are the same thing: hover, tap or focus either one and its large photo opens beside it. */
( function () {
	'use strict';
	var sec = document.getElementById( 'about' );
	var story = sec && sec.querySelector( '[data-ab-story]' );
	if ( ! story ) {
		return;
	}
	var calm = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var each = function ( sel, fn ) {
		[].forEach.call( sec.querySelectorAll( sel ), fn );
	};

	if ( ! calm && window.IntersectionObserver ) {
		sec.classList.add( 'ab-run' );
		new IntersectionObserver( function ( es, io ) {
			if ( ! es[ es.length - 1 ].isIntersecting ) {
				return;
			}
			io.disconnect();
			var t = 150;
			each( '.ab-story .aw, .ab-story .ab-ph', function ( e ) {
				setTimeout( function () {
					e.classList.add( 'on' );
				}, t );
				t += e.classList.contains( 'ab-ph' ) ? 170 : 34;
			} );
			setTimeout( function () {
				sec.classList.remove( 'ab-run' );
			}, t + 900 );
		}, { threshold: 0.25 } ).observe( story );
	}

	var cur = 0;
	function close() {
		if ( ! cur ) {
			return;
		}
		cur = 0;
		sec.classList.remove( 'is-dim' );
		each( '.is-on', function ( e ) {
			e.classList.remove( 'is-on' );
		} );
	}
	function open( n ) {
		if ( n === cur ) {
			return;
		}
		close();
		cur = n;
		sec.classList.add( 'is-dim' );
		each( '[data-ab="' + n + '"], [data-ab-big="' + n + '"]', function ( e ) {
			e.classList.add( 'is-on' );
		} );
		var big = sec.querySelector( '[data-ab-big="' + n + '"]' );
		var spot = story.querySelector( '[data-ab="' + n + '"] .ab-nb' );
		if ( ! big || ! spot ) {
			return;
		}
		// beside the passage, on the side with room for it
		var r = ( spot.querySelector( '.ab-ph' ) || spot ).getBoundingClientRect();
		var w = big.offsetWidth || 320;
		var h = big.offsetHeight || 310;
		var x = Math.max( 16, Math.min( document.documentElement.clientWidth - w - 16, r.left + r.width / 2 - w / 2 ) );
		var y = r.bottom + 22 + h < window.innerHeight - 10 ? r.bottom + 22 : Math.max( 14, r.top - h - 22 );
		big.style.left = Math.round( x ) + 'px';
		big.style.top = Math.round( y ) + 'px';
	}

	each( '[data-ab]', function ( e ) {
		var n = Number( e.getAttribute( 'data-ab' ) );
		e.addEventListener( 'pointerenter', function ( v ) {
			if ( 'mouse' === v.pointerType ) {
				open( n );
			}
		} );
		e.addEventListener( 'pointerleave', function ( v ) {
			if ( 'mouse' === v.pointerType ) {
				close();
			}
		} );
		e.addEventListener( 'click', function ( v ) {
			if ( 'mouse' !== v.pointerType ) {
				if ( cur === n ) {
					close();
				} else {
					open( n );
				}
			}
		} );
		e.addEventListener( 'focus', function () {
			if ( e.matches( ':focus-visible' ) ) {
				open( n );
			}
		} );
		e.addEventListener( 'blur', close );
		e.addEventListener( 'keydown', function ( v ) {
			if ( 'Escape' === v.key ) {
				close();
			} else if ( 'Enter' === v.key || ' ' === v.key ) {
				v.preventDefault();
				if ( cur === n ) {
					close();
				} else {
					open( n );
				}
			}
		} );
	} );
	document.addEventListener( 'click', function ( v ) {
		if ( cur && ! v.target.closest( '#about [data-ab]' ) ) {
			close();
		}
	} );
	window.addEventListener( 'scroll', close, { passive: true } );
} )();
