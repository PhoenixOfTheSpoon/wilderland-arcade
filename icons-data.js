// THE BIG ONE P2a · icon art (house style): flat fills, a thick dark ink outline, drawn on a 24×24 grid with SVG path strings (Path2D).
// One name per icon. Each icon = list of layers [path, fill, stroke?, lineWidth?]; stroke defaults to the house ink.
// Add icons here only; icons.js draws, caches and serves them. No emojis anywhere in the game's own text from now on.
(function () { const A = window.Arcade = window.Arcade || {games:{}}, I = '#221E1F';
A.ICON_DATA = {
  snowflake:[['M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10', 'none', '#9fe8ff', 2.6], ['M12 2l-2 2.5M12 2l2 2.5M12 22l-2-2.5M12 22l2-2.5M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0', 'none', '#e6fbff', 1.6]],
  frost:[['M12 2l6 6-6 14-6-14z', '#64CDF5'], ['M6 8h12M12 2l-2 6 2 14 2-14z', 'none', '#e6fbff', 1.2]],
  star:[['M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z', '#F9BF01']],
  heart:[['M12 21s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 7a4.8 4.8 0 0 1 8.5 3c0 5.8-8.5 11-8.5 11z', '#FF4539']],
  ticket:[['M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z', '#D5F367'], ['M15 7v10', 'none', I, 1.2]],
  coin:[['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', '#F9BF01'], ['M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4', 'none', I, 1.4]],
  gloves:[['M6 21v-8l-2-5 2-1 2 3V4h2v6V3h2v7V4h2v7l2-3 2 1-3 7v5z', '#E9B9F7']],
  boots:[['M7 3h6v10l6 3v5H5v-5l2-2z', '#8D5B1D'], ['M5 18h14', 'none', I, 1.4]],
  hat:[['M4 18h16v3H4zM7 18l1.5-12h7L17 18z', '#014987'], ['M8 13h8', 'none', '#F9BF01', 2]],
  scarf:[['M4 6h16v5H4zM14 11h5l-1 10h-4z', '#EA55AB'], ['M4 8.5h16', 'none', '#fff', 1]],
  backpack:[['M6 8a6 6 0 0 1 12 0v13H6z', '#00B451'], ['M8.5 13h7v5h-7z', '#015640']],
  check:[['M4 12.5l5 5L20 6.5', 'none', '#00B451', 3.4]],
  cross:[['M5 5l14 14M19 5L5 19', 'none', '#FF4539', 3.4]],
  lock:[['M5 11h14v10H5z', '#F9BF01'], ['M8 11V7.5a4 4 0 0 1 8 0V11', 'none', I, 2.4]],
  pin:[['M12 22s-7-7.5-7-12.5a7 7 0 0 1 14 0C19 14.5 12 22 12 22z', '#FF4539'], ['M12 6.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6z', '#fff']],
  snowball:[['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', '#F0F2F0'], ['M8 9a2 2 0 0 0 2-2', 'none', '#9fd0e8', 1.6]],
  music:[['M9 18V5l11-2v13', 'none', I, 2.2], ['M5 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0zM16 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0z', '#64CDF5']],
  gift:[['M3 9h18v4H3zM5 13h14v8H5z', '#EA55AB'], ['M12 9v12M8 9c-3-2-1-5 1-4l3 4 3-4c2-1 4 2 1 4', 'none', '#F9BF01', 2]],
  lantern:[['M8 7h8l1 11H7z', '#F9BF01'], ['M10 4h4v3h-4zM9 18h6v2H9z', '#221E1F'], ['M12 10v5', 'none', '#fff6c8', 2]],
  gheart:[['M12 21s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 7a4.8 4.8 0 0 1 8.5 3c0 5.8-8.5 11-8.5 11z', '#F9BF01']],
  moon:[['M15 3a9 9 0 1 0 6 15A8 8 0 0 1 15 3z', '#E9B9F7']],
  fish:[['M3 12c4-6 11-6 15 0c-4 6-11 6-15 0zM18 12l4-4v8z', '#64CDF5'], ['M7 11a1 1 0 1 0 0.1 0', 'none', '#221E1F', 2]],
  target:[['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z', '#FF4539'], ['M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10z', '#fff'], ['M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z', '#FF4539']],
  book:[['M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z', '#00B451']],
  scroll:[['M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 0-2-2z', '#EDE9D8'], ['M9 9h7M9 13h7', 'none', '#8D5B1D', 1.6]],
  trophy:[['M7 3h10v6a5 5 0 0 1-10 0zM10 14h4v4h-4zM7 18h10v3H7z', '#F9BF01'], ['M7 5H4a3 3 0 0 0 3 5M17 5h3a3 3 0 0 1-3 5', 'none', I, 1.8]],
};
})();
