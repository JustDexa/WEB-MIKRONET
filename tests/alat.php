<?php
require __DIR__.'/../app/Models/AlatJaringan.php';
function periksaAlat(bool $ok): void {
    if (!$ok) throw new RuntimeException('Hasil alat tidak sesuai.');
}
[$rows,$sisa]=AlatJaringan::vlsm('192.168.1.0/24',"TU 5\nLab 50\nGuru 25\nPerpus 12");
periksaAlat($sisa===136 && $rows[3][2]==='192.168.1.112/29');
foreach (['192.168.1.1/24','192.168.1.0/30','abc'] as $blok) {
    try { AlatJaringan::vlsm($blok,'Lab 50'); periksaAlat(false); }
    catch (InvalidArgumentException $e) {}
}
periksaAlat(AlatJaringan::konversi('C0',16)['Biner']==='11000000');
periksaAlat(array_values(AlatJaringan::bandwidth(100,40,20,100))[3]==400);
periksaAlat(abs(array_values(AlatJaringan::radio(2,2.4,20,12,12,2))[0]-106.075)<0.01);
echo "OK\n";
