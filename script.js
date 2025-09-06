(function(){
	"use strict";

	var ROOT = document.documentElement;
	var BODY = document.body;
	var PREFERS_REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var DURATION_MS = 1100; // Fast, can be adjusted
	var FADE_MS = 500;      // Matches CSS transition
	var RAF_ID = null;
	var startedAt = null;

	function easeOutCubic(t){ return 1 - Math.pow(1 - t, 3); }
	function clamp01(v){ return Math.max(0, Math.min(1, v)); }

	function setFill(progress){
		var pct = (progress * 100).toFixed(2) + '%';
		ROOT.style.setProperty('--fill', pct);
	}

	function finish(){
		BODY.classList.add('loaded');
		// Remove preloader from DOM after fade to keep DOM clean
		window.setTimeout(function(){
			var el = document.getElementById('preloader');
			if(el && el.parentNode){ el.parentNode.removeChild(el); }
			var app = document.getElementById('app');
			if(app){ app.focus({preventScroll:true}); }
		}, FADE_MS + 50);
	}

	function animate(){
		var now = performance.now();
		if(startedAt === null){ startedAt = now; }
		var elapsed = now - startedAt;
		var t = clamp01(elapsed / DURATION_MS);
		var p = easeOutCubic(t);
		setFill(p);
		if(t < 1){
			RAF_ID = requestAnimationFrame(animate);
		}else{
			cancelAnimationFrame(RAF_ID);
			finish();
		}
	}

	function start(){
		if(PREFERS_REDUCED){
			setFill(1);
			finish();
			return;
		}
		setFill(0);
		RAF_ID = requestAnimationFrame(animate);
		// Safety: ensure we finish even if RAF stalls
		window.setTimeout(function(){
			try{ setFill(1); finish(); }catch(e){}
		}, DURATION_MS + 800);
	}

	if(document.readyState === 'loading'){
		document.addEventListener('DOMContentLoaded', start, { once:true });
	}else{
		start();
	}

	// Also finish on full load quickly if not already
	window.addEventListener('load', function(){
		setFill(1);
		finish();
	}, { once:true });
})();