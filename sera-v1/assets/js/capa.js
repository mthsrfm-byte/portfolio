/* Sera · v3.63 · Selected work cards: "Capa colorida" (template-parts/case-card.php, assets/css/capa.css)
   1. Fit: the case name fills the card in one line and bleeds a little past its edges, then the screens are sized and placed from it:
      they touch the foot of the letters and never reach the two lines at the bottom.
   2. Grains: near the cursor the name opens a soft hole and a canvas draws the same letters as the
      cover's round grains, pushed outwards at a random angle. Never over the screens.
   Off under reduced motion. Scrolling is plain and native: nothing here runs per scroll frame. */
( function () {
	'use strict';
	var cards = [].slice.call( document.querySelectorAll( '.cases > .case-capa' ) );
	if ( ! cards.length ) {
		return;
	}
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var finePointer = window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches;
	var PHONE = 760;
	var PW = 417; // a phone mockup at --s:1 (mockups.css)
	var PH = 876;
	var BW = 1280; // a browser mockup at --bs:1
	var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();

	function isPhone() {
		return window.innerWidth <= PHONE;
	}

	/* ---------- 1. fit ---------- */
	// how tall the capitals are, in em: measured once from the font itself
	var CAP = 0;
	function capHeight() {
		if ( ! CAP ) {
			var x = document.createElement( 'canvas' ).getContext( '2d' );
			x.font = 'condensed 800 200px "Bricolage Grotesque"';
			CAP = ( x.measureText( 'H' ).actualBoundingBoxAscent || 140 ) / 200;
		}
		return CAP;
	}
	// the name bleeds: it runs a little past the card's top and sides, like a masthead trimmed on the page.
	// Short names stop at a maximum height and only bleed at the top and on the left.
	var BLEED_X = 0.055; // em
	var BLEED_Y = 0.045;
	function fitName( card, phone ) {
		var mast = card.querySelector( '.cc-mast' );
		var name = card.querySelector( '.cc-mast-t' );
		var W = card.clientWidth;
		var H = card.clientHeight;
		var max = phone ? Math.min( 150, H * 0.2 ) : Math.min( 380, H * 0.44 );
		var fs = 100;
		// the display face has optical sizes, so width doesn't grow in a straight line with the size: a few passes
		for ( var i = 0; i < 5; i++ ) {
			mast.style.fontSize = fs + 'px';
			fs = Math.min( max, fs * W / ( name.offsetWidth - 2 * BLEED_X * fs || 1 ) );
		}
		mast.style.fontSize = fs.toFixed( 2 ) + 'px';
		mast.style.left = mast.style.right = ( -BLEED_X * fs ).toFixed( 1 ) + 'px';
		var base = mast.querySelector( '.bl' ).getBoundingClientRect().bottom - mast.getBoundingClientRect().top;
		var foot = ( capHeight() - BLEED_Y ) * fs;
		mast.style.top = ( foot - base ).toFixed( 1 ) + 'px';
		return foot + Math.max( 6, fs * 0.03 );
	}

	// a word never breaks or leaves its column: the proof steps down instead
	function fitProof( card ) {
		var el = card.querySelector( '.c2 b' );
		if ( ! el ) {
			return;
		}
		el.style.fontSize = '';
		var fs = parseFloat( getComputedStyle( el ).fontSize ) || 0;
		for ( var g = 0; fs && g < 24 && el.scrollWidth > el.clientWidth + 1; g++ ) {
			fs *= 0.94;
			el.style.fontSize = fs.toFixed( 1 ) + 'px';
		}
	}

	// the space the text really takes (not its column), inside the card, with some air around it
	function textBoxes( card ) {
		var c = card.getBoundingClientRect();
		return [].map.call( card.querySelectorAll( '.cl' ), function ( el ) {
			var range = document.createRange();
			range.selectNodeContents( el );
			var boxes = [].filter.call( range.getClientRects(), function ( r ) {
				return r.width > 1 && r.height > 1;
			} );
			var texts = [].map.call( el.querySelectorAll( 'h3, b, p' ), function ( t ) {
				var r = document.createRange();
				r.selectNodeContents( t );
				return r.getBoundingClientRect();
			} ).concat( el.querySelector( '.cc-cta' ) ? [ el.querySelector( '.cc-cta' ).getBoundingClientRect() ] : [] );
			var use = texts.length ? texts : boxes;
			var box = { l: 1e5, t: 1e5, r: -1e5, b: -1e5 };
			use.forEach( function ( r ) {
				box.l = Math.min( box.l, r.left - c.left - 16 );
				box.t = Math.min( box.t, r.top - c.top - 14 );
				box.r = Math.max( box.r, r.right - c.left + 16 );
				box.b = Math.max( box.b, r.bottom - c.top + 14 );
			} );
			return box;
		} );
	}

	function place( it, x, y, w ) {
		it.el.style.setProperty( it.phone ? '--s' : '--bs', ( w / ( it.phone ? PW : BW ) ).toFixed( 4 ) );
		it.el.style.left = Math.round( x ) + 'px';
		it.el.style.top = Math.round( y ) + 'px';
	}

	function layout( card ) {
		var fig = card.querySelector( '.cc-fig' );
		var phone = isPhone();
		var W = card.clientWidth;
		var H = card.clientHeight;
		if ( ! fig || ! W || ! H ) {
			return;
		}
		var top = fitName( card, phone );
		fitProof( card );
		fig.style.setProperty( '--ft', top + 'px' );
		fig.classList.add( 'cv-fit' );
		card.classList.remove( 'is-solo' );
		var browser = fig.querySelector( '.browser' );
		var phones = [].slice.call( fig.querySelectorAll( '.device' ), 0, 2 );
		if ( ! phones.length ) {
			return;
		}

		if ( phone ) {
			card.style.setProperty( '--foot', ( card.querySelector( '.cc-lines' ).offsetHeight + 26 ) + 'px' );
			var pw = Math.min( 330, W * 0.72 );
			var pair = ! browser && phones.length > 1;
			place( { el: phones[ 0 ], phone: true }, pair ? 18 : ( W - pw ) / 2, top, pw );
			if ( pair ) {
				place( { el: phones[ 1 ], phone: true }, 18 + pw + 10, top + 34, pw );
			}
			return;
		}

		// the group at its ideal size: [ element, x, y, width, height ]
		function group( solo ) {
			var g = [];
			if ( browser && ! solo ) {
				browser.style.setProperty( '--bs', '.53125' );
				card.ccBH = browser.offsetHeight || card.ccBH || 440;
				g.push( { el: browser, x: 0, y: 0, w: 680, h: card.ccBH } );
				g.push( { el: phones[ 0 ], phone: true, x: 550, y: 70, w: 212, h: 212 * PH / PW } );
			} else {
				phones.slice( 0, solo ? 1 : 2 ).forEach( function ( p, i ) {
					g.push( { el: p, phone: true, x: i * 288, y: i * 56, w: 262, h: 262 * PH / PW } );
				} );
			}
			return g;
		}
		var texts = textBoxes( card );
		function fits( g, k ) {
			var last = g[ g.length - 1 ];
			var total = ( last.x + last.w ) * k;
			var x0 = ( W - total ) / 2;
			if ( x0 < 20 ) {
				return false;
			}
			return g.every( function ( it ) {
				var l = x0 + it.x * k;
				var t = top + it.y * k;
				var r = l + it.w * k;
				var b = t + it.h * k;
				// whole, or cut well above the rounded corners
				var cut = b - H;
				if ( cut > -10 && cut < it.w * k * 0.27 ) {
					return false;
				}
				return texts.every( function ( x ) {
					return r <= x.l || l >= x.r || b <= x.t || t >= x.b;
				} );
			} );
		}
		function best( g, from, to ) {
			for ( var k = from; k >= to; k -= 0.02 ) {
				if ( fits( g, k ) ) {
					return k;
				}
			}
			return 0;
		}
		var g = group( false );
		var k = best( g, W > 1100 ? 1.04 : 1, 0.66 );
		if ( ! k ) {
			card.classList.add( 'is-solo' );
			g = group( true );
			k = best( g, 1.16, 0.5 ) || 0.7;
		}
		var last = g[ g.length - 1 ];
		var x0 = ( W - ( last.x + last.w ) * k ) / 2;
		g.forEach( function ( it ) {
			place( it, x0 + it.x * k, top + it.y * k, it.w * k );
		} );
	}

	/* ---------- 2. grains ---------- */
	var dust = null; // one fixed canvas shared by every card: the name's box plus MARGIN, kept inside the viewport
	function dustLayer() {
		if ( dust ) {
			return dust;
		}
		var cv = document.createElement( 'canvas' );
		cv.className = 'cc-dust';
		cv.setAttribute( 'aria-hidden', 'true' );
		document.body.appendChild( cv );
		dust = { cv: cv, ctx: cv.getContext( '2d' ), dpr: 1, w: 0, h: 0, x: 0, y: 0 };
		return dust;
	}
	function placeDust( mr ) {
		var d = dustLayer();
		var dpr = Math.min( 1.5, window.devicePixelRatio || 1 );
		var vw = document.documentElement.clientWidth;
		var vh = window.innerHeight;
		var w = Math.min( vw, Math.ceil( mr.width + 2 * MARGIN ) );
		var h = Math.min( vh, Math.ceil( mr.height + 2 * MARGIN ) );
		if ( w !== d.w || h !== d.h || dpr !== d.dpr ) {
			d.w = w;
			d.h = h;
			d.dpr = dpr;
			d.cv.width = Math.round( w * dpr );
			d.cv.height = Math.round( h * dpr );
			d.cv.style.width = w + 'px';
			d.cv.style.height = h + 'px';
		}
		var x = Math.round( Math.max( 0, Math.min( vw - w, mr.left - MARGIN ) ) );
		var y = Math.round( Math.max( 0, Math.min( vh - h, mr.top - MARGIN ) ) );
		if ( x !== d.x || y !== d.y ) {
			d.x = x;
			d.y = y;
			d.cv.style.transform = 'translate(' + x + 'px,' + y + 'px)';
		}
		return d;
	}

	var REACH = 140; // the hole opens with the cursor up to this far from the letters
	var MARGIN = 220; // how far past the name a grain may travel
	var LEVELS = 8; // grains are batched by alpha into this many fills per frame

	function smooth( a, b, v ) {
		var t = Math.max( 0, Math.min( 1, ( v - a ) / ( b - a ) ) );
		return t * t * ( 3 - 2 * t );
	}

	function grains( card ) {
		var mast = card.querySelector( '.cc-mast' );
		var name = card.querySelector( '.cc-mast-t' );
		var frames = [].slice.call( card.querySelectorAll( '.cc-fig .browser, .cc-fig .device, .cc-fig > img' ) );
		var color = getComputedStyle( mast ).color;
		var pts = [];
		var W = 0;
		var H = 0;
		var mx = -1e4;
		var my = -1e4;
		var R = 0;
		var RT = 0;
		var raf = 0;
		var stale = true;

		function build() {
			stale = false;
			W = mast.offsetWidth;
			H = mast.offsetHeight;
			pts = [];
			if ( ! W || ! H ) {
				return;
			}
			// where the browser actually set the type: the text box and its baseline
			var mr = mast.getBoundingClientRect();
			var range = document.createRange();
			range.selectNodeContents( name );
			var tr = range.getBoundingClientRect();
			var baseline = mast.querySelector( '.bl' ).getBoundingClientRect().top - mr.top;
			var fs = parseFloat( getComputedStyle( mast ).fontSize );
			var txt = name.textContent.toUpperCase();
			var off = document.createElement( 'canvas' );
			off.width = Math.ceil( W );
			off.height = Math.ceil( H );
			var x = off.getContext( '2d' );
			x.font = 'condensed 800 ' + fs + 'px "Bricolage Grotesque"';
			try {
				x.fontStretch = 'condensed';
			} catch ( e ) {}
			try {
				x.letterSpacing = ( -0.012 * fs ) + 'px';
			} catch ( e ) {}
			var cw = x.measureText( txt ).width || 1;
			x.setTransform( tr.width / cw, 0, 0, 1, tr.left - mr.left, 0 );
			x.fillStyle = '#000';
			x.textBaseline = 'alphabetic';
			x.fillText( txt, 0, baseline );
			// the cover's dust grains: round dots of 1.75px on a jittered grid, each with its own seed
			var data = x.getImageData( 0, 0, off.width, off.height ).data;
			var step = 2.6;
			for ( var cy = 0; cy < off.height; cy += step ) {
				for ( var cx = 0; cx < off.width; cx += step ) {
					var hx = cx + Math.random() * step;
					var hy = cy + Math.random() * step;
					var xi = Math.min( off.width - 1, hx | 0 );
					var yi = Math.min( off.height - 1, hy | 0 );
					var inside = hx > -mast.offsetLeft && hx < card.clientWidth - mast.offsetLeft && hy > -mast.offsetTop; // not the trimmed part
					if ( inside && data[ ( yi * off.width + xi ) * 4 + 3 ] > 120 ) {
						pts.push( { hx: hx, hy: hy, r: Math.random(), ox: 0, oy: 0 } );
					}
				}
			}
		}

		function frame() {
			raf = 0;
			var mr = mast.getBoundingClientRect();
			var d = placeDust( mr );
			var ctx = d.ctx;
			R += ( RT - R ) * 0.14;
			mast.classList.add( 'is-hole' );
			mast.style.setProperty( '--mr', Math.max( 1, R ).toFixed( 1 ) + 'px' );
			mast.style.setProperty( '--mx', mx.toFixed( 1 ) + 'px' );
			mast.style.setProperty( '--my', my.toFixed( 1 ) + 'px' );
			ctx.setTransform( 1, 0, 0, 1, 0, 0 );
			ctx.clearRect( 0, 0, d.cv.width, d.cv.height );
			ctx.setTransform( d.dpr, 0, 0, d.dpr, ( mr.left - d.x ) * d.dpr, ( mr.top - d.y ) * d.dpr );
			// never draw over the screens: clip each one out
			ctx.save();
			frames.forEach( function ( f ) {
				var fr = f.getBoundingClientRect();
				if ( ! fr.width ) {
					return;
				}
				ctx.beginPath();
				ctx.rect( -MARGIN, -MARGIN, W + 2 * MARGIN, H + 2 * MARGIN );
				if ( ctx.roundRect ) {
					ctx.roundRect( fr.left - mr.left, fr.top - mr.top, fr.width, fr.height, f.classList.contains( 'device' ) ? fr.width * 0.16 : 10 );
				} else {
					ctx.rect( fr.left - mr.left, fr.top - mr.top, fr.width, fr.height );
				}
				ctx.clip( 'evenodd' );
			} );
			var inner = R * 0.66;
			var reach = R * 1.1 + 1;
			var busy = RT > 0 || R > 0.6;
			var t = performance.now() / 1000;
			var paths = [];
			for ( var l = 0; l < LEVELS; l++ ) {
				paths.push( new Path2D() );
			}
			for ( var i = 0; i < pts.length; i++ ) {
				var p = pts[ i ];
				var dx = p.hx - mx;
				var dy = p.hy - my;
				// far from the cursor and already home: nothing to move or draw (most of the name, every frame)
				if ( p.ox === 0 && p.oy === 0 && ( dx > reach || dx < -reach || dy > reach || dy < -reach ) ) {
					continue;
				}
				// the cover dust's push: outward from the pointer, turned by a random angle, scaled by the seed
				var dd = Math.sqrt( dx * dx + dy * dy ) || 1;
				var k = R > 1 ? smooth( R * 1.1, 0, dd ) : 0;
				k *= k;
				var tx = 0;
				var ty = 0;
				if ( k > 0 ) {
					var ang = ( p.r - 0.5 ) * 1.4;
					var ux = dx / dd;
					var uy = dy / dd;
					var ca = Math.cos( ang );
					var sa = Math.sin( ang );
					var push = k * R * ( 0.12 + p.r * 0.5 );
					tx = ( ux * ca - uy * sa ) * push + Math.sin( t * 1.3 + p.r * 40 ) * 0.6 * k;
					ty = ( ux * sa + uy * ca ) * push + Math.cos( t * 1.1 + p.r * 31 ) * 0.6 * k;
				}
				p.ox += ( tx - p.ox ) * 0.18;
				p.oy += ( ty - p.oy ) * 0.18;
				var disp = Math.abs( p.ox ) + Math.abs( p.oy );
				if ( 0 === k && disp < 0.05 ) {
					p.ox = 0;
					p.oy = 0;
				}
				if ( disp > 0.3 ) {
					busy = true;
				}
				var a = R < 1 ? 0 : 1 - smooth( inner, R, dd );
				if ( disp > 1.2 ) {
					a = Math.max( a, Math.min( 1, disp / 6 ) );
				}
				if ( a < 0.02 ) {
					continue;
				}
				var rad = ( 1.75 + k * 2.4 * p.r ) / 2;
				var path = paths[ Math.min( LEVELS - 1, Math.floor( a * LEVELS ) ) ];
				var px = p.hx + p.ox;
				var py = p.hy + p.oy;
				path.moveTo( px + rad, py );
				path.arc( px, py, rad, 0, 6.2832 );
			}
			ctx.fillStyle = color;
			for ( var b = 0; b < LEVELS; b++ ) {
				ctx.globalAlpha = ( b + 0.5 ) / LEVELS;
				ctx.fill( paths[ b ] );
			}
			ctx.globalAlpha = 1;
			ctx.restore();
			if ( busy ) {
				raf = window.requestAnimationFrame( frame );
			} else {
				ctx.setTransform( 1, 0, 0, 1, 0, 0 );
				ctx.clearRect( 0, 0, d.cv.width, d.cv.height );
				mast.classList.remove( 'is-hole' );
			}
		}
		function kick() {
			if ( ! raf ) {
				raf = window.requestAnimationFrame( frame );
			}
		}
		function release() {
			if ( RT !== 0 ) {
				RT = 0;
				kick();
			}
		}
		card.addEventListener( 'pointermove', function ( e ) {
			if ( stale ) {
				build();
			}
			var r = mast.getBoundingClientRect();
			mx = e.clientX - r.left;
			my = e.clientY - r.top;
			var gx = Math.max( r.left - e.clientX, 0, e.clientX - r.right );
			var gy = Math.max( r.top - e.clientY, 0, e.clientY - r.bottom );
			var rmax = Math.max( 90, Math.min( 180, H * 0.75 ) );
			RT = rmax * Math.max( 0, Math.min( 1, 1 - Math.sqrt( gx * gx + gy * gy ) / REACH ) );
			kick();
		} );
		card.addEventListener( 'pointerleave', release );
		return {
			invalidate: function () {
				stale = true;
			},
			release: release,
		};
	}

	/* ---------- wiring ---------- */
	fontsReady.then( function () {
		cards.forEach( function ( card ) {
			layout( card );
			if ( ! reduce && finePointer ) {
				card.ccGrains = grains( card );
			}
		} );
		if ( 'ResizeObserver' in window ) {
			// refit only when the width changes (and the height, where the layout isn't stacked)
			var seen = new WeakMap();
			var ro = new ResizeObserver( function ( entries ) {
				entries.forEach( function ( e ) {
					var card = e.target;
					var w = card.clientWidth;
					var h = isPhone() ? 0 : card.clientHeight;
					var last = seen.get( card );
					if ( last && last.w === w && last.h === h ) {
						return;
					}
					seen.set( card, { w: w, h: h } );
					layout( card );
					if ( card.ccGrains ) {
						card.ccGrains.invalidate();
					}
				} );
			} );
			cards.forEach( function ( c ) {
				ro.observe( c );
			} );
		}
		// scrolling moves the name away from a still cursor: close the hole instead of leaving it open
		if ( ! reduce && finePointer ) {
			window.addEventListener( 'scroll', function () {
				cards.forEach( function ( card ) {
					if ( card.ccGrains ) {
						card.ccGrains.release();
					}
				} );
			}, { passive: true } );
		}
		// 3.44.3 · the stack: every card stays stuck under the header, so all nine are "on screen" at once,
		// each with its looping mockup and blurred floor. A card that is already covered stops: its animations
		// pause, and from two below the top of the stack it isn't drawn at all (the one right under the top
		// stays drawn, so scrolling back up never uncovers an empty spot). Cards far below the fold pause too.
		var stackState = cards.map( function () {
			return '';
		} );
		var stackTick = false;
		function stack() {
			stackTick = false;
			var stick = parseFloat( getComputedStyle( cards[ 0 ] ).top ) || 0;
			var vh = window.innerHeight;
			var tops = cards.map( function ( c ) {
				return c.getBoundingClientRect().top;
			} );
			var k = -1; // the top of the stack: the last card resting at its sticky line
			tops.forEach( function ( t, i ) {
				if ( t <= stick + 1 ) {
					k = i;
				}
			} );
			cards.forEach( function ( card, i ) {
				var s = '';
				if ( i < k - 1 ) {
					s = 'is-buried';
				} else if ( i < k || tops[ i ] > vh * 2 ) {
					s = 'is-still';
				}
				// 3.45.1 · buried or well below the fold: the mockup becomes a plain skeleton block, so its
				// screens, layers and images stop costing memory; it comes back before it reaches the screen
				card.classList.toggle( 'is-skel', i < k - 1 || tops[ i ] > vh * 1.5 );
				if ( s !== stackState[ i ] ) {
					card.classList.remove( 'is-buried', 'is-still' );
					if ( s ) {
						card.classList.add( s );
					}
					stackState[ i ] = s;
				}
			} );
		}
		function queueStack() {
			if ( ! stackTick ) {
				stackTick = true;
				window.requestAnimationFrame( stack );
			}
		}
		if ( cards.length > 1 ) {
			window.addEventListener( 'scroll', queueStack, { passive: true } );
			window.addEventListener( 'resize', queueStack );
			stack();
		}
		// the thin cover-line face can arrive after fonts.ready (it is only requested once used): refit then
		function refitAll() {
			cards.forEach( function ( card ) {
				layout( card );
				if ( card.ccGrains ) {
					card.ccGrains.invalidate();
				}
			} );
		}
		if ( document.fonts && document.fonts.addEventListener ) {
			document.fonts.addEventListener( 'loadingdone', refitAll );
		}
		window.addEventListener( 'load', refitAll );
	} );
} )();
