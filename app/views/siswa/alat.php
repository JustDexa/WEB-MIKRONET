<?php meta('judul', 'Alat bantu'); meta('skrip', ['js/subnet.js']); ?>
<section class="kartu"><header><h2>Kalkulator IP</h2></header>
  <form class="subnet" id="subnet">
    <div class="ip mono"><input id="sn-ip" value="192.168.10.37" aria-label="Alamat IP" inputmode="decimal" autocomplete="off" aria-describedby="sn-galat"><b>/</b><input id="sn-cidr" value="26" aria-label="Prefix" inputmode="numeric" maxlength="2" autocomplete="off" aria-describedby="sn-galat"></div>
    <output class="galat" id="sn-galat"></output>
    <div class="bit" id="sn-bit" aria-hidden="true"></div>
    <dl class="hasil" id="sn-hasil" aria-live="polite"></dl>
  </form></section>
