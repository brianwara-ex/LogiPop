/* Gelombang suara di Free Play. L.createWave(canvas) -> fungsi untuk menghentikan. */
(function (L) {
  'use strict';
  L.createWave = function (canvas) {
    var g = canvas.getContext('2d');
    var raf = 0, energy = 0, buf = null;

    function resize() {
      var dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    var ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    function draw() {
      var w = canvas.clientWidth, h = canvas.clientHeight, N = 90;
      g.clearRect(0, 0, w, h);

      var an = L.audio.getAnalyser(), peak = 0;
      if (an) {
        if (!buf || buf.length !== an.fftSize) buf = new Uint8Array(an.fftSize);
        an.getByteTimeDomainData(buf);
        for (var k = 0; k < buf.length; k += 8) peak = Math.max(peak, Math.abs(buf[k] - 128) / 128);
      }
      energy += (Math.min(1, peak * 5) - energy) * 0.15;

      g.lineWidth = 3; g.lineJoin = 'round'; g.lineCap = 'round';
      g.strokeStyle = '#3b82f6';
      g.beginPath();
      for (var i = 0; i <= N; i++) {
        var x = (i / N) * w;
        var idle = h / 2 + (i % 2 ? -1 : 1) * h * 0.14;
        var y = idle;
        if (buf && energy > 0.01) {
          var v = (buf[Math.floor((i / N) * (buf.length - 1))] - 128) / 128;
          var live = h / 2 + v * h * 0.9;
          y = idle * (1 - energy) + live * energy;
        }
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
      raf = requestAnimationFrame(draw);
    }
    draw();
    return function () { cancelAnimationFrame(raf); ro.disconnect(); };
  };
})(window.Logipop = window.Logipop || {});
